import type { CashRegisterSession, Ingredient, MenuItem, Order, OrderItem, PaymentMethod } from '../types/gastro';
export const formatBRL = (value: number): string => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
export const formatDateTimeBR = (iso: string): string => new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso));
export const formatTimeBR = (iso: string): string => new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short' }).format(new Date(iso));
export const formatPercent = (value: number): string => `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(value)}%`;
export const generateId = (prefix: string): string => `${prefix}-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`}`;
export function calculateItemCmv(item: MenuItem, ingredients: Ingredient[]): { cmv: number; marginValue: number; marginPercent: number } {
  const cmv = item.recipe.reduce((sum, part) => sum + (ingredients.find((ingredient) => ingredient.id === part.ingredientId)?.unitCost ?? 0) * part.quantity, 0);
  const marginValue = item.salePrice - cmv;
  return { cmv, marginValue, marginPercent: item.salePrice > 0 ? marginValue / item.salePrice * 100 : 0 };
}
export function calculateOrderTotals(order: Order): { itemsSubtotal: number; serviceFeeAmount: number; deliveryFee: number; discountAmount: number; grandTotal: number; totalPaid: number; remainingAmount: number; totalCmv: number; grossProfit: number; cmvPercent: number; perGuestAmount: number } {
  const itemsSubtotal = order.items.filter((item) => item.kdsStatus !== 'cancelado').reduce((sum, item) => sum + (item.unitPrice + item.modifiers.reduce((m, modifier) => m + modifier.priceDelta, 0)) * item.quantity, 0);
  const serviceFeeAmount = order.serviceFeeEnabled ? itemsSubtotal * order.serviceFeePercent / 100 : 0;
  const deliveryFee = order.delivery?.deliveryFee ?? 0;
  const discountAmount = Math.min(Math.max(0, order.discountAmount), itemsSubtotal + serviceFeeAmount + deliveryFee);
  const grandTotal = Math.max(0, itemsSubtotal + serviceFeeAmount + deliveryFee - discountAmount);
  const totalPaid = order.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const totalCmv = order.items.filter((item) => item.kdsStatus !== 'cancelado').reduce((sum, item) => sum + item.unitCmv * item.quantity, 0);
  return { itemsSubtotal, serviceFeeAmount, deliveryFee, discountAmount, grandTotal, totalPaid, remainingAmount: Math.max(0, grandTotal - totalPaid), totalCmv, grossProfit: itemsSubtotal - totalCmv, cmvPercent: itemsSubtotal > 0 ? totalCmv / itemsSubtotal * 100 : 0, perGuestAmount: order.guestsCount > 0 ? grandTotal / order.guestsCount : grandTotal };
}
export function getKdsItemTiming(item: OrderItem, warningMin: number, dangerMin: number, now = new Date()): { elapsedMinutes: number; urgency: 'ok' | 'atencao' | 'atrasado' } {
  const elapsedMinutes = Math.max(0, (now.getTime() - new Date(item.sentAt).getTime()) / 60_000);
  return { elapsedMinutes, urgency: elapsedMinutes >= dangerMin ? 'atrasado' : elapsedMinutes >= warningMin ? 'atencao' : 'ok' };
}
export function calculateCashSessionSummary(session: CashRegisterSession, orders: Order[]): { salesByMethod: Record<PaymentMethod, number>; totalSales: number; supplies: number; withdrawals: number; expectedCash: number; difference: number | null } {
  const salesByMethod: Record<PaymentMethod, number> = { pix: 0, credito: 0, debito: 0, dinheiro: 0, vale_refeicao: 0 };
  for (const order of orders) if (order.status === 'fechado' && order.closedAt && order.closedAt >= session.openedAt && (!session.closedAt || order.closedAt <= session.closedAt)) for (const payment of order.payments) salesByMethod[payment.method] += payment.amount;
  const supplies = session.movements.filter((move) => move.type === 'suprimento').reduce((sum, move) => sum + move.amount, 0);
  const withdrawals = session.movements.filter((move) => move.type === 'sangria').reduce((sum, move) => sum + move.amount, 0);
  const expectedCash = session.openingFloat + salesByMethod.dinheiro + supplies - withdrawals;
  return { salesByMethod, totalSales: Object.values(salesByMethod).reduce((sum, value) => sum + value, 0), supplies, withdrawals, expectedCash, difference: session.status === 'closed' && session.countedClosingAmount !== undefined ? session.countedClosingAmount - expectedCash : null };
}
