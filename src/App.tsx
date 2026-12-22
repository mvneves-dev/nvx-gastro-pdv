import { useEffect, useState } from 'react';
import { DashboardView } from './components/dashboard/DashboardView';
import { DeliveryView } from './components/delivery/DeliveryView';
import { MenuInventoryView } from './components/catalog/MenuInventoryView';
import { CashAndCmvView } from './components/cashier/CashAndCmvView';
import { SettingsView } from './components/settings/SettingsView';
import { Sidebar, type AppView } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { KdsView } from './components/kds/KdsView';
import { PosView } from './components/pos/PosView';
import { TablesView } from './components/tables/TablesView';
import { useGastroStore } from './hooks/useGastroStore';
import { generateId } from './utils/gastroMetrics';
import type { DiningTable, Order, OrderChannel, TableArea, UserRole } from './types/gastro';
import './index.css';

const roleCanView = (view: AppView, role: UserRole): boolean => role !== 'kitchen' || view === 'kds';
export default function App() {
  const store = useGastroStore();
  const [activeView, setActiveView] = useState<AppView>(store.state.activeRole === 'kitchen' ? 'kds' : 'dashboard');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [launchChannel, setLaunchChannel] = useState<OrderChannel | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => { if (store.state.activeRole === 'kitchen') setActiveView('kds'); }, [store.state.activeRole]);
  const navigate = (view: AppView): void => { if (roleCanView(view, store.state.activeRole)) setActiveView(view); };
  const createOrder = (channel: OrderChannel, customerName?: string, delivery?: Order['delivery'], guests = 1): string => store.createOrder({ channel, ...(customerName ? { customerName } : {}), ...(delivery ? { delivery } : {}), guestsCount: guests });
  const openTableOrder = (table: DiningTable, guests: number, customerName: string): void => { const id = store.createOrder({ channel: 'mesa', tableId: table.id, guestsCount: guests, ...(customerName.trim() ? { customerName: customerName.trim() } : {}) }); setSelectedOrderId(id); setActiveView('pos'); };
  const onSearch = (value: string): void => {
    setSearch(value);
    const query = value.trim().toLowerCase();
    if (!query) return;
    const match = store.state.orders.find((order) => order.status === 'aberto' && [order.code, order.customerName ?? '', order.tableId ?? '', order.items.map((item) => item.name).join(' ')].some((entry) => entry.toLowerCase().includes(query)));
    if (match) { setSelectedOrderId(match.id); setActiveView('pos'); }
    else if (store.state.tables.some((table) => table.label.toLowerCase().includes(query) || String(table.number).includes(query))) setActiveView('tables');
    else if (store.state.menu.some((item) => `${item.name} ${item.code}`.toLowerCase().includes(query))) setActiveView('pos');
  };
  const createTable = (): void => {
    const number = Math.max(0, ...store.state.tables.map((table) => table.number)) + 1;
    const area: TableArea = number > 10 ? 'Balcão' : 'Salão Principal';
    store.updateTable({ id: generateId('table'), number, label: number > 10 ? `B${number - 10}` : `Mesa ${String(number).padStart(2, '0')}`, area, capacity: 4, status: 'livre' });
  };
  return <div className="app-shell"><Sidebar state={store.state} activeView={activeView} onNavigate={navigate} onRoleChange={(role) => { store.setActiveRole(role); if (role === 'kitchen') setActiveView('kds'); else if (activeView === 'kds') setActiveView('dashboard'); }} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} /><main className="app-main"><TopHeader state={store.state} activeView={activeView} search={search} onSearch={onSearch} onCreateOrder={(channel) => { if (channel === 'delivery') { setLaunchChannel(channel); setActiveView('pos'); } else { const id = createOrder(channel); setSelectedOrderId(id); navigate('pos'); } }} onOpenMobile={() => setMobileOpen(true)} /><div className={`view-content ${activeView === 'kds' ? 'view-kds' : ''}`}>
      {activeView === 'dashboard' && <DashboardView state={store.state} onNavigate={(view) => navigate(view as AppView)} onToggleAvailability={store.toggleMenuItemAvailability} />}
      {activeView === 'tables' && <TablesView state={store.state} onOpenOrder={openTableOrder} onOpenExisting={(id) => { setSelectedOrderId(id); setActiveView('pos'); }} onSetStatus={store.setTableStatus} onCreateTable={createTable} onReserve={store.reserveTable} onClean={store.releaseDirtyTable} onTransfer={store.transferTableOrder} />}
      {activeView === 'pos' && <PosView state={store.state} selectedOrderId={selectedOrderId} search={search} launchChannel={launchChannel} onConsumeLaunch={() => setLaunchChannel(null)} onSelectOrder={setSelectedOrderId} onCreateOrder={createOrder} onAddItem={store.addOrderItem} onCancelItem={store.cancelOrderItem} onUpdate={store.updateOrder} onPay={store.registerPayment} onCloseOrder={store.closeOrder} />}
      {activeView === 'kds' && <KdsView state={store.state} onSetStation={store.setActiveStationFilter} onAdvance={store.advanceKdsItem} onBump={store.bumpStation} onToggleAvailability={store.toggleMenuItemAvailability} />}
      {activeView === 'delivery' && <DeliveryView state={store.state} search={search} onCreate={(customer, delivery) => store.createOrder({ channel: 'delivery', customerName: customer, delivery })} onUpdate={store.updateDeliveryStatus} onOpenPos={(id) => { setSelectedOrderId(id); setActiveView('pos'); }} />}
      {activeView === 'inventory' && <MenuInventoryView state={store.state} onToggle={store.toggleMenuItemAvailability} onSaveMenu={store.saveMenuItem} onDeleteMenu={store.deleteMenuItem} onSaveIngredient={store.saveIngredient} onDeleteIngredient={store.deleteIngredient} onMovement={(id, type, quantity, reason) => { if (store.state.activeRole === 'admin') store.registerStockMovement(id, type, quantity, reason); }} />}
      {activeView === 'cash' && <CashAndCmvView state={store.state} onOpen={store.openCashSession} onMove={store.registerCashMovement} onCloseSession={store.closeCashSession} />}
      {activeView === 'settings' && <SettingsView state={store.state} onRestaurant={store.updateRestaurant} onTable={store.updateTable} onDeleteTable={store.deleteTable} onExport={store.exportBackup} onImport={store.importBackup} onRestore={store.restoreSeed} />}
    </div></main></div>;
}
