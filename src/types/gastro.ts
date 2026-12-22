export type UserRole = 'admin' | 'cashier' | 'kitchen';
export type KitchenStation = 'cozinha_quente' | 'chapa_grill' | 'bar_bebidas' | 'sobremesas';
export type MenuCategory = 'Entradas' | 'Burgers & Grill' | 'Pratos Principais' | 'Massas' | 'Bebidas' | 'Drinks' | 'Sobremesas';
export type OrderChannel = 'mesa' | 'balcao' | 'delivery';
export type TableArea = 'Salão Principal' | 'Varanda' | 'Balcão';
export type TableStatus = 'livre' | 'ocupada' | 'fechando_conta' | 'reservada' | 'suja';
export interface DiningTable { id: string; number: number; label: string; area: TableArea; capacity: number; status: TableStatus; activeOrderId?: string; reservedFor?: string }
export type IngredientUnit = 'g' | 'kg' | 'ml' | 'L' | 'un';
export interface Ingredient { id: string; sku: string; name: string; category: 'Proteínas' | 'Hortifruti' | 'Laticínios' | 'Secos & Molhos' | 'Bebidas' | 'Embalagens'; unit: IngredientUnit; quantity: number; minQuantity: number; unitCost: number; supplier: string }
export interface StockMovement { id: string; ingredientId: string; type: 'entrada' | 'saida' | 'perda'; quantity: number; dateISO: string; reason: string; orderId?: string }
export interface RecipeComponent { ingredientId: string; quantity: number }
export interface ModifierOption { id: string; name: string; priceDelta: number }
export interface MenuItem { id: string; code: string; name: string; description: string; category: MenuCategory; station: KitchenStation; salePrice: number; prepMinutes: number; available: boolean; modifiers: ModifierOption[]; recipe: RecipeComponent[] }
export type KdsItemStatus = 'pendente' | 'preparando' | 'pronto' | 'entregue' | 'cancelado';
export interface OrderItemModifier { modifierId: string; name: string; priceDelta: number }
export interface OrderItem { id: string; menuItemId: string; name: string; station: KitchenStation; quantity: number; unitPrice: number; unitCmv: number; modifiers: OrderItemModifier[]; notes?: string; kdsStatus: KdsItemStatus; sentAt: string; startedAt?: string; readyAt?: string }
export type PaymentMethod = 'pix' | 'credito' | 'debito' | 'dinheiro' | 'vale_refeicao';
export interface OrderPayment { id: string; method: PaymentMethod; amount: number; receivedAmount?: number; changeAmount?: number; paidAt: string }
export type DeliveryStatus = 'aguardando' | 'em_preparo' | 'pronto_envio' | 'saiu_entrega' | 'entregue';
export interface DeliveryInfo { customerName: string; phone: string; address: string; neighborhood: string; reference?: string; courierName?: string; deliveryFee: number; status: DeliveryStatus; dispatchedAt?: string }
export type OrderStatus = 'aberto' | 'fechado' | 'cancelado';
export interface Order { id: string; code: string; channel: OrderChannel; tableId?: string; customerName?: string; guestsCount: number; status: OrderStatus; items: OrderItem[]; serviceFeeEnabled: boolean; serviceFeePercent: number; discountAmount: number; payments: OrderPayment[]; delivery?: DeliveryInfo; openedAt: string; closedAt?: string; openedBy: string; stockDeducted: boolean; notes?: string }
export interface CashMovement { id: string; type: 'suprimento' | 'sangria'; amount: number; reason: string; createdAt: string; operator: string }
export interface CashRegisterSession { id: string; status: 'open' | 'closed'; openedAt: string; closedAt?: string; openedBy: string; openingFloat: number; movements: CashMovement[]; countedClosingAmount?: number; notes?: string }
export interface GastroState { restaurant: { name: string; cnpj: string; phone: string; address: string; defaultServiceFeePercent: number; defaultDeliveryFee: number; kdsWarningMinutes: number; kdsDangerMinutes: number; dailyRevenueGoal: number }; activeRole: UserRole; activeStationFilter: KitchenStation | 'todas'; tables: DiningTable[]; ingredients: Ingredient[]; stockMovements: StockMovement[]; menu: MenuItem[]; orders: Order[]; cashSessions: CashRegisterSession[] }
