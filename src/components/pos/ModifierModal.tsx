import { useState } from 'react';
import type { MenuItem, OrderItemModifier } from '../../types/gastro';
import { formatBRL } from '../../utils/gastroMetrics';
import { Button } from '../shared/Primitives';
import { Modal } from '../shared/Modal';

export function ModifierModal({ item, onClose, onAdd }: { item: MenuItem; onClose: () => void; onAdd: (quantity: number, modifiers: OrderItemModifier[], notes: string) => void }) {
  const [quantity, setQuantity] = useState(1); const [selected, setSelected] = useState<string[]>([]); const [notes, setNotes] = useState('');
  const total = (item.salePrice + item.modifiers.filter((modifier) => selected.includes(modifier.id)).reduce((sum, modifier) => sum + modifier.priceDelta, 0)) * quantity;
  return <Modal title={item.name} onClose={onClose}><div className="modifier-description">{item.description}</div>{item.modifiers.length > 0 && <fieldset className="modifier-fieldset"><legend>Adicionais e preferências</legend>{item.modifiers.map((modifier) => <label className="modifier-option" key={modifier.id}><input type="checkbox" checked={selected.includes(modifier.id)} onChange={(event) => setSelected((current) => event.target.checked ? [...current, modifier.id] : current.filter((id) => id !== modifier.id))} /><span>{modifier.name}</span><strong>{modifier.priceDelta ? `+ ${formatBRL(modifier.priceDelta)}` : 'Sem custo'}</strong></label>)}</fieldset>}<label className="field-label">Observação para a cozinha<textarea rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Ex.: ao ponto, sem cebola" /></label><div className="modifier-bottom"><label className="field-label">Qtd.<input type="number" min="1" max="30" value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))} /></label><div><span>Subtotal</span><strong className="tabular-nums">{formatBRL(total)}</strong></div><Button variant="primary" onClick={() => onAdd(quantity, item.modifiers.filter((modifier) => selected.includes(modifier.id)).map((modifier) => ({ modifierId: modifier.id, name: modifier.name, priceDelta: modifier.priceDelta })), notes)}>Enviar à cozinha</Button></div></Modal>;
}
