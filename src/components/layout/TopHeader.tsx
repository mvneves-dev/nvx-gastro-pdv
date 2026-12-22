import { Plus, Search } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { AppView } from './Sidebar';
import type { GastroState } from '../../types/gastro';
import { Button } from '../shared/Primitives';

const titles: Record<AppView, string> = { dashboard: 'Dashboard', tables: 'Mapa de mesas', pos: 'PDV / Comandas', kds: 'KDS Cozinha', delivery: 'Delivery', inventory: 'Cardápio & Estoque', cash: 'Caixa & CMV', settings: 'Configurações' };
type Props = { state: GastroState; activeView: AppView; search: string; onSearch: (value: string) => void; onCreateOrder: (channel: 'balcao' | 'delivery') => void; onOpenMobile: () => void };
export function TopHeader({ state, activeView, search, onSearch, onCreateOrder, onOpenMobile }: Props) {
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => { const onKeyDown = (event: KeyboardEvent): void => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); searchRef.current?.focus(); } }; window.addEventListener('keydown', onKeyDown); return () => window.removeEventListener('keydown', onKeyDown); }, []);
  return <header className="top-header"><div className="header-title"><button type="button" className="mobile-menu icon-button" onClick={onOpenMobile} aria-label="Abrir menu"><span /><span /><span /></button><div><h1>{titles[activeView]}</h1><p>{activeView === 'kds' ? 'Fila de preparo · atualização em tempo real' : 'NVX Brasa & Bar · Vila Madalena'}</p></div></div><label className="quick-search"><Search size={16} /><input ref={searchRef} value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Buscar pedido, mesa, cliente ou prato" aria-label="Busca rápida" /><kbd>⌘ K</kbd></label><div className="header-actions">{state.activeRole !== 'kitchen' && <><Button onClick={() => onCreateOrder('balcao')}><Plus size={16} /> Pedido balcão</Button><Button variant="primary" onClick={() => onCreateOrder('delivery')}><Plus size={16} /> Delivery</Button></>}</div></header>;
}
