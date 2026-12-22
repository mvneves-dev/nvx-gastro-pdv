import { useEffect, useMemo, useState } from 'react';
import { Clock3, Plus, ReceiptText, Search, ShoppingBag, Trash2, Users } from 'lucide-react';
import type { GastroState, MenuCategory, Order, OrderChannel, OrderItem, OrderItemModifier, PaymentMethod } from '../../types/gastro';
import { calculateOrderTotals, formatBRL } from '../../utils/gastroMetrics';
import { Button, EmptyState } from '../shared/Primitives';
import { Modal } from '../shared/Modal';
import { CheckoutSplitModal } from './CheckoutSplitModal';
import { ModifierModal } from './ModifierModal';
import { Receipt80mmModal } from './Receipt80mmModal';

type Props = {
  state: GastroState;
  selectedOrderId: string | null;
  search: string;
  launchChannel: OrderChannel | null;
  onConsumeLaunch: () => void;
  onSelectOrder: (id: string) => void;
  onCreateOrder: (channel: OrderChannel, customerName?: string, delivery?: Order['delivery'], guests?: number) => string;
  onAddItem: (orderId: string, input: { menuItemId: string; quantity: number; modifiers?: OrderItemModifier[]; notes?: string }) => void;
  onCancelItem: (orderId: string, itemId: string) => void;
  onUpdate: (id: string, patch: Partial<Pick<Order, 'serviceFeeEnabled' | 'serviceFeePercent' | 'discountAmount' | 'guestsCount'>>) => void;
  onPay: (id: string, method: PaymentMethod, amount: number, received?: number) => void;
  onCloseOrder: (id: string) => boolean;
};
const categories: Array<'Todos' | MenuCategory> = ['Todos', 'Entradas', 'Burgers & Grill', 'Pratos Principais', 'Massas', 'Bebidas', 'Drinks', 'Sobremesas'];
const statusNames: Record<OrderItem['kdsStatus'], string> = { pendente: 'Pendente', preparando: 'Preparando', pronto: 'Pronto', entregue: 'Entregue', cancelado: 'Cancelado' };
const channelNames: Record<OrderChannel, string> = { mesa: 'Mesa', balcao: 'Balcão', delivery: 'Delivery' };

export function PosView(props: Props) {
  const { state, selectedOrderId, search, launchChannel, onConsumeLaunch, onSelectOrder, onCreateOrder, onAddItem, onCancelItem, onUpdate, onPay, onCloseOrder } = props;
  const [category, setCategory] = useState<'Todos' | MenuCategory>('Todos');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [modifierItemId, setModifierItemId] = useState<string | null>(null);
  const [checkout, setCheckout] = useState(false);
  const [receipt, setReceipt] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState<string | null>(null);
  const [newDelivery, setNewDelivery] = useState(false);
  const [deliveryError, setDeliveryError] = useState('');
  const [deliveryForm, setDeliveryForm] = useState({ name: '', phone: '', address: '', neighborhood: '', fee: String(state.restaurant.defaultDeliveryFee) });
  const openOrders = state.orders.filter((order) => order.status === 'aberto');
  const selected = openOrders.find((order) => order.id === selectedOrderId) ?? openOrders[0] ?? null;
  useEffect(() => {
    if (launchChannel === 'delivery') setNewDelivery(true);
    if (launchChannel === 'balcao') { const id = onCreateOrder('balcao'); onSelectOrder(id); }
    if (launchChannel) onConsumeLaunch();
  }, [launchChannel, onConsumeLaunch, onCreateOrder, onSelectOrder]);
  useEffect(() => { if (selected && selectedOrderId !== selected.id) onSelectOrder(selected.id); }, [selected, selectedOrderId, onSelectOrder]);
  const filteredMenu = useMemo(() => state.menu.filter((item) => (category === 'Todos' || item.category === category) && `${item.name} ${item.code}`.toLowerCase().includes((catalogSearch || search).toLowerCase())), [state.menu, category, catalogSearch, search]);
  const modifierItem = state.menu.find((item) => item.id === modifierItemId) ?? null;
  const totals = selected ? calculateOrderTotals(selected) : null;
  const submitDelivery = (): void => {
    if (!deliveryForm.name.trim() || !deliveryForm.phone.trim() || !deliveryForm.address.trim() || !deliveryForm.neighborhood.trim()) { setDeliveryError('Preencha nome, telefone, endereço e bairro.'); return; }
    const delivery = { customerName: deliveryForm.name.trim(), phone: deliveryForm.phone.trim(), address: deliveryForm.address.trim(), neighborhood: deliveryForm.neighborhood.trim(), deliveryFee: Math.max(0, Number(deliveryForm.fee)), status: 'aguardando' as const };
    const id = onCreateOrder('delivery', delivery.customerName, delivery); onSelectOrder(id); setNewDelivery(false); setDeliveryError('');
  };
  return <div className="pos-workspace">
    <div className="open-order-strip"><div className="open-order-scroll">{openOrders.map((order) => <button type="button" key={order.id} className={`open-order-chip ${selected?.id === order.id ? 'open-order-active' : ''}`} onClick={() => onSelectOrder(order.id)}><span className={`order-channel-dot channel-${order.channel}`} /><strong>{order.code}</strong><span>{order.tableId ? `Mesa ${order.tableId.replace('table-', '')}` : channelNames[order.channel]}</span><small>{order.items.filter((item) => item.kdsStatus !== 'cancelado').length} itens</small></button>)}</div><div className="order-strip-actions"><Button onClick={() => { const id = onCreateOrder('balcao'); onSelectOrder(id); }}><Plus size={15} /> Balcão</Button><Button variant="primary" onClick={() => setNewDelivery(true)}><Plus size={15} /> Delivery</Button></div></div>
    {!selected ? <EmptyState title="Nenhuma comanda aberta" detail="Abra um pedido de balcão ou delivery para começar a lançar itens." action={<Button variant="primary" onClick={() => { const id = onCreateOrder('balcao'); onSelectOrder(id); }}>Abrir pedido balcão</Button>} /> : <div className="pos-columns">
      <section className="catalog-panel"><div className="catalog-heading"><div><p className="eyebrow">LANÇAMENTO RÁPIDO</p><h2>Cardápio</h2></div><label className="catalog-search"><Search size={15} /><input value={catalogSearch} onChange={(event) => setCatalogSearch(event.target.value)} placeholder="Buscar prato ou código" aria-label="Buscar no cardápio" /></label></div>
        <div className="category-tabs">{categories.map((entry) => <button type="button" key={entry} className={category === entry ? 'category-active' : ''} onClick={() => setCategory(entry)}>{entry}</button>)}</div>
        {filteredMenu.length ? <div className="catalog-grid">{filteredMenu.map((item) => <button type="button" className={`menu-product ${item.available ? '' : 'menu-unavailable'}`} key={item.id} disabled={!item.available} onClick={() => setModifierItemId(item.id)}><div className="menu-product-top"><span className="menu-code">{item.code}</span><span className="menu-prep"><Clock3 size={12} />{item.prepMinutes} min</span></div><strong>{item.name}</strong><span className="menu-station">{item.station.replaceAll('_', ' ')}</span><div className="menu-product-bottom"><span className="menu-price tabular-nums">{formatBRL(item.salePrice)}</span>{item.available ? <Plus size={17} /> : <span className="unavailable-tag">Esgotado</span>}</div></button>)}</div> : <EmptyState title="Prato não encontrado" detail="Tente outro nome ou categoria." />}
      </section>
      <section className="active-check-panel"><div className="check-head"><div><p className="eyebrow">COMANDA ATIVA</p><h2>{selected.code}</h2><p>{selected.tableId ? `Mesa ${selected.tableId.replace('table-', '')}` : channelNames[selected.channel]}{selected.customerName ? ` · ${selected.customerName}` : ''}</p></div><Button variant="quiet" onClick={() => setReceipt(true)} aria-label="Ver pré-conta"><ReceiptText size={17} /></Button></div>
        <div className="check-controls"><label><Users size={15} /><span>Pessoas</span><input type="number" min="1" value={selected.guestsCount} onChange={(event) => onUpdate(selected.id, { guestsCount: Math.max(1, Number(event.target.value)) })} /></label>{selected.channel === 'mesa' && <label className="service-toggle"><input type="checkbox" checked={selected.serviceFeeEnabled} onChange={(event) => onUpdate(selected.id, { serviceFeeEnabled: event.target.checked })} /><span>Serviço 10%</span></label>}<label className="discount-field"><span>Desconto</span><input type="number" min="0" step="1" value={selected.discountAmount} onChange={(event) => onUpdate(selected.id, { discountAmount: Number(event.target.value) })} /></label></div>
        <div className="check-items">{selected.items.length ? selected.items.map((item) => <article className={`check-item ${item.kdsStatus === 'cancelado' ? 'check-item-cancelled' : ''}`} key={item.id}><div className="check-item-quantity">{item.quantity}×</div><div className="check-item-main"><div className="check-item-title"><strong>{item.name}</strong><span className={`item-status item-${item.kdsStatus}`}>{statusNames[item.kdsStatus]}</span></div>{item.modifiers.map((modifier) => <small key={modifier.modifierId}>+ {modifier.name}</small>)}{item.notes && <small className="item-note">Obs: {item.notes}</small>}</div><strong className="check-item-price tabular-nums">{formatBRL((item.unitPrice + item.modifiers.reduce((sum, modifier) => sum + modifier.priceDelta, 0)) * item.quantity)}</strong>{item.kdsStatus !== 'cancelado' && (cancelConfirm === item.id ? <div className="cancel-inline"><span>Cancelar item?</span><button type="button" onClick={() => setCancelConfirm(null)}>Voltar</button><button type="button" onClick={() => { onCancelItem(selected.id, item.id); setCancelConfirm(null); }}>Confirmar</button></div> : <button type="button" className="cancel-item-button" aria-label={`Cancelar ${item.name}`} onClick={() => setCancelConfirm(item.id)}><Trash2 size={14} /></button>)}</article>) : <EmptyState title="Comanda vazia" detail="Selecione um prato no cardápio para enviar à cozinha." />}</div>
        <div className="check-summary"><div><span>Subtotal</span><strong>{formatBRL(totals?.itemsSubtotal ?? 0)}</strong></div>{(totals?.serviceFeeAmount ?? 0) > 0 && <div><span>Serviço</span><strong>{formatBRL(totals?.serviceFeeAmount ?? 0)}</strong></div>}{(totals?.deliveryFee ?? 0) > 0 && <div><span>Entrega</span><strong>{formatBRL(totals?.deliveryFee ?? 0)}</strong></div>}{(totals?.discountAmount ?? 0) > 0 && <div><span>Desconto</span><strong>−{formatBRL(totals?.discountAmount ?? 0)}</strong></div>}<div className="check-grand-total"><span>Total <small>· {formatBRL(totals?.perGuestAmount ?? 0)} / pessoa</small></span><strong>{formatBRL(totals?.grandTotal ?? 0)}</strong></div>{(totals?.totalPaid ?? 0) > 0 && <div><span>Já pago / restante</span><strong>{formatBRL(totals?.totalPaid ?? 0)} / {formatBRL(totals?.remainingAmount ?? 0)}</strong></div>}<div className="check-footer-actions"><Button onClick={() => setReceipt(true)}><ReceiptText size={16} /> Cupom 80mm</Button><Button variant="primary" disabled={!selected.items.some((item) => item.kdsStatus !== 'cancelado')} onClick={() => setCheckout(true)}>Fechar conta / pagamento <span>→</span></Button></div></div>
      </section>
    </div>}
    {modifierItem && <ModifierModal item={modifierItem} onClose={() => setModifierItemId(null)} onAdd={(quantity, modifiers, notes) => { if (selected) onAddItem(selected.id, { menuItemId: modifierItem.id, quantity, modifiers, notes }); setModifierItemId(null); }} />}
    {checkout && selected && <CheckoutSplitModal order={selected} onClose={() => setCheckout(false)} onPay={(method, amount, received) => onPay(selected.id, method, amount, received)} onCloseOrder={() => onCloseOrder(selected.id)} onReceipt={() => setReceipt(true)} />}
    {receipt && selected && <Receipt80mmModal order={selected} restaurant={state.restaurant} onClose={() => setReceipt(false)} />}
    {newDelivery && <Modal title="Novo pedido delivery" onClose={() => { setNewDelivery(false); setDeliveryError(''); }}><div className="form-stack"><label className="field-label">Nome do cliente<input value={deliveryForm.name} onChange={(event) => setDeliveryForm({ ...deliveryForm, name: event.target.value })} /></label><label className="field-label">Telefone<input value={deliveryForm.phone} onChange={(event) => setDeliveryForm({ ...deliveryForm, phone: event.target.value })} /></label><label className="field-label">Endereço<input value={deliveryForm.address} onChange={(event) => setDeliveryForm({ ...deliveryForm, address: event.target.value })} /></label><label className="field-label">Bairro<input value={deliveryForm.neighborhood} onChange={(event) => setDeliveryForm({ ...deliveryForm, neighborhood: event.target.value })} /></label><label className="field-label">Taxa de entrega<input type="number" min="0" step="0.5" value={deliveryForm.fee} onChange={(event) => setDeliveryForm({ ...deliveryForm, fee: event.target.value })} /></label>{deliveryError && <p className="form-error">{deliveryError}</p>}<div className="modal-actions"><Button onClick={() => setNewDelivery(false)}>Cancelar</Button><Button variant="primary" onClick={submitDelivery}><ShoppingBag size={15} /> Abrir delivery</Button></div></div></Modal>}
  </div>;
}
