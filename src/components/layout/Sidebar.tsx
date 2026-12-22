import { ChefHat, CircleDollarSign, ClipboardList, Coffee, LayoutDashboard, Settings2, ShoppingBag, Store, Utensils, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { GastroState, UserRole } from '../../types/gastro';
import { getKdsItemTiming } from '../../utils/gastroMetrics';
import { Button } from '../shared/Primitives';

export type AppView = 'dashboard' | 'tables' | 'pos' | 'kds' | 'delivery' | 'inventory' | 'cash' | 'settings';
type Props = { state: GastroState; activeView: AppView; onNavigate: (view: AppView) => void; onRoleChange: (role: UserRole) => void; mobileOpen: boolean; onCloseMobile: () => void };
type NavEntry = { id: AppView; label: string; icon: LucideIcon; badge: number; alert?: boolean; roles?: UserRole[] };
export function Sidebar({ state, activeView, onNavigate, onRoleChange, mobileOpen, onCloseMobile }: Props) {
  const activeOrders = state.orders.filter((order) => order.status === 'aberto');
  const kdsItems = activeOrders.flatMap((order) => order.items.filter((item) => ['pendente', 'preparando'].includes(item.kdsStatus)));
  const late = kdsItems.some((item) => getKdsItemTiming(item, state.restaurant.kdsWarningMinutes, state.restaurant.kdsDangerMinutes).urgency === 'atrasado');
  const nav: NavEntry[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: 0, roles: ['admin', 'cashier'] },
    { id: 'tables', label: 'Mesas', icon: Utensils, badge: state.tables.filter((table) => ['ocupada', 'fechando_conta'].includes(table.status)).length, roles: ['admin', 'cashier'] },
    { id: 'pos', label: 'PDV / Comandas', icon: ClipboardList, badge: activeOrders.length, roles: ['admin', 'cashier'] },
    { id: 'kds', label: 'KDS Cozinha', icon: ChefHat, badge: kdsItems.length, alert: late },
    { id: 'delivery', label: 'Delivery', icon: ShoppingBag, badge: activeOrders.filter((order) => order.channel === 'delivery').length, roles: ['admin', 'cashier'] },
    { id: 'inventory', label: 'Cardápio & Estoque', icon: Coffee, badge: state.ingredients.filter((ingredient) => ingredient.quantity < ingredient.minQuantity).length, alert: state.ingredients.some((ingredient) => ingredient.quantity < ingredient.minQuantity), roles: ['admin', 'cashier'] },
    { id: 'cash', label: 'Caixa & CMV', icon: CircleDollarSign, badge: 0, roles: ['admin', 'cashier'] },
    { id: 'settings', label: 'Configurações', icon: Settings2, badge: 0, roles: ['admin', 'cashier'] },
  ];
  const cashOpen = state.cashSessions.some((session) => session.status === 'open');
  return <><div className={`sidebar-scrim ${mobileOpen ? 'is-visible' : ''}`} onClick={onCloseMobile} aria-hidden="true" /><aside className={`app-sidebar ${mobileOpen ? 'sidebar-open' : ''}`}><div className="brand-lockup"><div className="brand-symbol"><Store size={20} strokeWidth={2.2} /></div><div><strong>NVX Gastro <span>PDV</span></strong><small>{state.restaurant.name}</small></div><button type="button" className="sidebar-close icon-button" onClick={onCloseMobile} aria-label="Fechar menu"><X size={18} /></button></div>
    <div className="role-control"><label htmlFor="role-select">PERFIL OPERACIONAL</label><select id="role-select" value={state.activeRole} onChange={(event) => onRoleChange(event.target.value as UserRole)}><option value="admin">Admin</option><option value="cashier">Caixa / Salão</option><option value="kitchen">Cozinha KDS</option></select></div>
    {state.activeRole !== 'kitchen' && <div className={`cash-indicator ${cashOpen ? 'cash-open' : 'cash-closed'}`}><span className="status-bullet" />Caixa {cashOpen ? 'Aberto' : 'Fechado'}<span className="cash-shift">{cashOpen ? 'Turno atual' : 'Sem turno ativo'}</span></div>}
    <nav className="sidebar-nav" aria-label="Navegação principal"><span className="nav-caption">OPERAÇÃO</span>{nav.filter((entry) => !entry.roles || entry.roles.includes(state.activeRole)).map((entry) => { const Icon = entry.icon; return <button type="button" key={entry.id} className={`nav-item ${activeView === entry.id ? 'nav-active' : ''}`} onClick={() => { onNavigate(entry.id); onCloseMobile(); }}><Icon size={18} strokeWidth={activeView === entry.id ? 2 : 1.8} /><span>{entry.label}</span>{entry.badge > 0 && <span className={`nav-badge tabular-nums ${entry.alert ? 'badge-alert' : ''}`}>{entry.badge}</span>}</button>; })}</nav>
    <div className="sidebar-bottom"><div className="service-mark"><span className="service-indicator" /><div><strong>Serviço operacional</strong><small>Armazenamento local ativo</small></div></div><Button variant="quiet" className="sidebar-help" onClick={() => onNavigate('settings')}>NVX Gastro · v1.0</Button></div>
  </aside></>;
}
