import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, Grip, Heart, Layers3, Maximize2, Plus, RotateCcw, RotateCw, Save, Search, Shirt, WandSparkles, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import GarmentArt from '../components/GarmentArt';
import { EmptyState, PageHeading, WindowPanel } from '../components/UI';
import { useCloset } from '../context/ClosetContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, CATEGORY_SHORT, OCCASIONS, type Category, type Occasion } from '../types';
import { draftKey, initialPosition, readLayout, writeLayout, type CanvasLayout } from '../utils/canvasLayout';

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
type Gesture = { id: string; type: 'move' | 'resize'; startX: number; startY: number; origin: { x: number; y: number; w: number; z: number; rotation: number } };

export default function Builder() {
  const { clothes, outfits, addOutfit, updateOutfit } = useCloset();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const editingId = params.get('edit') || '';
  const editing = outfits.find(o => o.id === editingId);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [positions, setPositions] = useState<CanvasLayout>({});
  const [activeCat, setActiveCat] = useState<Category>('tops');
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [occasion, setOccasion] = useState<Occasion>('Casual');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);

  useEffect(() => {
    if (editing) {
      setSelectedIds(editing.itemIds);
      setPositions(readLayout(user?.id || 'anonymous', editing.id));
      setName(editing.name);
      setOccasion(editing.occasion);
      setNotes(editing.notes);
    } else {
      try {
        const draft = sessionStorage.getItem(draftKey(user?.id || 'anonymous'));
        if (draft) {
          const ids = JSON.parse(draft) as unknown;
          if (Array.isArray(ids)) setSelectedIds(ids.filter((id): id is string => typeof id === 'string' && clothes.some(c => c.id === id)).slice(0, 12));
          sessionStorage.removeItem(draftKey(user?.id || 'anonymous'));
        }
      } catch { /* Mantém o canvas vazio se o rascunho estiver inválido. */ }
    }
  }, [editingId, user?.id]); // somente ao entrar ou trocar o look editado

  const selectedItems = useMemo(() => selectedIds.map(id => clothes.find(c => c.id === id)).filter((item): item is NonNullable<typeof item> => Boolean(item)), [clothes, selectedIds]);
  const displayedItems = clothes.filter(item => (search.trim() ? true : item.category === activeCat) && `${item.name} ${item.color}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR')));
  const positionOf = (id: string): CanvasLayout[string] => positions[id] ?? initialPosition(selectedIds.indexOf(id));

  const add = (id: string, xy?: { x: number; y: number }) => {
    if (selectedIds.includes(id)) {
      if (xy) setPositions(old => ({ ...old, [id]: { ...positionOf(id), x: xy.x, y: xy.y, z: Math.max(0, ...Object.values(old).map(v => v.z)) + 1 } }));
      return;
    }
    if (selectedIds.length >= 12) { setError('Você pode usar até 12 peças por look.'); return; }
    const pos = initialPosition(selectedIds.length);
    setSelectedIds(old => [...old, id]);
    setPositions(old => ({ ...old, [id]: { ...pos, ...xy, z: Math.max(0, ...Object.values(old).map(v => v.z)) + 1 } }));
    setError('');
  };
  const remove = (id: string) => {
    setSelectedIds(old => old.filter(itemId => itemId !== id));
    setPositions(old => { const next = { ...old }; delete next[id]; return next; });
  };
  const moveToTop = (id: string) => setPositions(old => ({ ...old, [id]: { ...positionOf(id), z: Math.max(0, ...Object.values(old).map(v => v.z)) + 1 } }));
  const rotate = (id: string) => setPositions(old => ({ ...old, [id]: { ...positionOf(id), rotation: (positionOf(id).rotation + 15) % 360 } }));

  const startGesture = (event: PointerEvent<HTMLElement>, id: string, type: 'move' | 'resize') => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.stopPropagation(); event.preventDefault();
    const origin = positionOf(id);
    gesture.current = { id, type, startX: event.clientX, startY: event.clientY, origin };
    event.currentTarget.setPointerCapture(event.pointerId);
    moveToTop(id);
  };
  const moveGesture = (event: PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g || !stageRef.current) return;
    event.preventDefault();
    const r = stageRef.current.getBoundingClientRect();
    const dx = (event.clientX - g.startX) / r.width * 100;
    const dy = (event.clientY - g.startY) / r.height * 100;
    const next = g.type === 'move'
      ? { x: clamp(g.origin.x + dx, 0, 100 - g.origin.w), y: clamp(g.origin.y + dy, 0, 90) }
      : { w: clamp(g.origin.w + dx, 16, Math.min(64, 100 - g.origin.x)) };
    setPositions(old => ({ ...old, [g.id]: { ...(old[g.id] || g.origin), ...next } }));
  };
  const endGesture = () => { gesture.current = null; };

  const drop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain');
    if (!clothes.some(item => item.id === id)) return;
    const r = event.currentTarget.getBoundingClientRect();
    add(id, { x: clamp((event.clientX - r.left) / r.width * 100 - 15, 0, 68), y: clamp((event.clientY - r.top) / r.height * 100 - 8, 0, 83) });
  };
  const clear = () => { setSelectedIds([]); setPositions({}); setError(''); };
  const surprise = () => {
    if (clothes.length < 2) { toast('Adicione pelo menos duas peças para montar um look.', 'info'); return; }
    const random = <T,>(arr: T[]): T | undefined => arr[Math.floor(Math.random() * arr.length)];
    const next = [
      random(clothes.filter(c => c.category === 'tops')),
      random(clothes.filter(c => c.category === 'bottoms')),
      random(clothes.filter(c => c.category === 'shoes')),
      ...(Math.random() > 0.5 ? [random(clothes.filter(c => c.category === 'outerwear'))] : []),
      ...(Math.random() > 0.5 ? [random(clothes.filter(c => c.category === 'bags'))] : []),
    ].filter((c): c is NonNullable<typeof c> => Boolean(c));
    if (next.length < 2) next.push(...clothes.filter(c => !next.some(n => n.id === c.id)).slice(0, 2 - next.length));
    setSelectedIds(next.map(c => c.id));
    setPositions(Object.fromEntries(next.map((c, i) => [c.id, initialPosition(i)])));
    setError(''); toast('Uma combinação para você ajustar livremente!');
  };

  const save = async () => {
    if (selectedItems.length < 2) { setError('Escolha pelo menos duas peças para salvar.'); return; }
    const finalName = name.trim() || `Meu look ${outfits.length + 1}`;
    setSaving(true); setError('');
    try {
      if (editing) {
        await updateOutfit(editing.id, { name: finalName, occasion, notes, itemIds: selectedItems.map(c => c.id) });
        writeLayout(user?.id || 'anonymous', editing.id, positions);
        toast('Look atualizado!');
      } else {
        const created = await addOutfit({ name: finalName, itemIds: selectedItems.map(c => c.id), occasion, notes, favorite: false });
        writeLayout(user?.id || 'anonymous', created.id, positions);
        toast('Look salvo!');
      }
      navigate('/saved');
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar o look.'); }
    finally { setSaving(false); }
  };

  return <div className="page-enter page-builder dressed-builder">
    <PageHeading eyebrow="03 / ESTÚDIO DE LOOKS" title={editing ? 'Editar look' : 'Montador de looks'} description="Escolha, arraste, mova e sobreponha as peças como quiser." actions={<button className="btn btn-secondary" onClick={() => navigate('/saved')}><Heart size={16}/> Looks salvos</button>}/>
    <div className="builder-layout dressed-builder-layout">
      <WindowPanel title="01 / SUAS PEÇAS" className="builder-catalog">
        <div className="catalog-inner">
          <div className="catalog-search search-field"><Search size={16}/><input placeholder="Buscar peça..." value={search} onChange={e => setSearch(e.target.value)} aria-label="Buscar peças para o look"/></div>
          <div className="catalog-category-tabs">{CATEGORIES.map(cat => <button key={cat} className={activeCat === cat && !search ? 'active' : ''} onClick={() => { setActiveCat(cat); setSearch(''); }}>{CATEGORY_SHORT[cat]} <span>{clothes.filter(c => c.category === cat).length}</span></button>)}</div>
          <div className="catalog-items">{displayedItems.length ? displayedItems.map(item => <button key={item.id} type="button" className={`catalog-item ${selectedIds.includes(item.id) ? 'selected' : ''}`} onClick={() => add(item.id)} draggable onDragStart={e => e.dataTransfer.setData('text/plain', item.id)}>
            <span className="catalog-item-art"><GarmentArt item={item} compact/></span><span className="catalog-item-name"><b>{item.name}</b><small>{item.color}</small></span><span className="catalog-check">{selectedIds.includes(item.id) ? <Grip size={16}/> : <Plus size={17}/>}</span>
          </button>) : <div className="catalog-empty"><Shirt size={23}/><b>Nenhuma peça encontrada</b><span>Adicione roupas ao seu closet.</span><button className="text-link" onClick={() => navigate('/add')}>Adicionar peça <ArrowRight size={14}/></button></div>}</div>
          <div className="catalog-tip"><Grip size={16}/><span>Clique ou arraste para adicionar uma peça.</span></div>
        </div>
      </WindowPanel>
      <WindowPanel title="02 / SEU CANVAS" className="builder-canvas-panel" actions={<div className="dressed-canvas-actions"><button className="canvas-tool" onClick={surprise} type="button"><WandSparkles size={15}/> Surpreenda-me</button><button className="canvas-tool" onClick={clear} type="button"><RotateCcw size={14}/> Limpar</button></div>}>
        <div className="canvas-body dressed-canvas-body">
          <div className="canvas-header"><span className="canvas-label">SUA COMBINAÇÃO</span><span className="canvas-progress">{selectedItems.length} / 12 PEÇAS</span></div>
          <div className="canvas-stage dressed-free-stage" ref={stageRef} onDragOver={e => e.preventDefault()} onDrop={drop}>
            <div className="canvas-stamp">dressed<span>.</span></div>
            {selectedItems.length === 0 ? <div className="canvas-empty"><div className="canvas-empty-icon"><Shirt size={40} strokeWidth={1.1}/></div><h3>Seu look começa aqui.</h3><p>Adicione peças e organize livremente nesta área.</p><span>ARRASTE OU CLIQUE PARA ADICIONAR</span></div> : selectedItems.map((item) => {
              const pos = positionOf(item.id);
              return <div key={item.id} className="dressed-free-item" style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.w}%`, zIndex: pos.z }}
                onPointerDown={e => startGesture(e, item.id, 'move')} onPointerMove={moveGesture} onPointerUp={endGesture} onPointerCancel={endGesture}>
                <div className="free-piece-art" style={{ transform: `rotate(${pos.rotation}deg)` }}><GarmentArt item={item}/></div>
                <div className="free-piece-controls">
                  <button type="button" className="free-piece-control" aria-label={`Girar ${item.name}`} title="Girar peça" onPointerDown={e => e.stopPropagation()} onClick={() => rotate(item.id)}><RotateCw size={13}/></button>
                  <button type="button" className="free-piece-control" aria-label={`Remover ${item.name}`} title="Remover peça" onPointerDown={e => e.stopPropagation()} onClick={() => remove(item.id)}><X size={13}/></button>
                </div>
                <button type="button" className="free-piece-resize" aria-label={`Redimensionar ${item.name}`} title="Arraste para mudar o tamanho" onPointerDown={e => startGesture(e, item.id, 'resize')} onPointerMove={moveGesture} onPointerUp={endGesture} onPointerCancel={endGesture}><Maximize2 size={12}/></button>
              </div>;
            })}
          </div>
          <p className="canvas-usage-tip"><Grip size={14}/> Arraste para mover · use o canto para redimensionar · gire com a seta circular.</p>
        </div>
      </WindowPanel>
      <WindowPanel title="03 / DETALHES DO LOOK" className="builder-details">
        <div className="details-inner">
          <div className="detail-top"><h3>O toque final <span>✧</span></h3><p>Dê um nome à sua combinação.</p></div>
          <div className="selected-summary"><span>PEÇAS SELECIONADAS</span>{selectedItems.length ? selectedItems.map(item => <div key={item.id} className="selected-row"><span className="selected-row-art"><GarmentArt item={item} compact/></span><span><b>{CATEGORY_SHORT[item.category]}</b><small>{item.name}</small></span><button onClick={() => remove(item.id)} aria-label={`Remover ${item.name}`}><X size={15}/></button></div>) : <div className="no-selection"><Layers3 size={20}/> Nenhuma peça selecionada</div>}</div>
          <div className="form-stack"><label className="field"><span>Nome do look</span><input value={name} onChange={e => setName(e.target.value)} placeholder="Ex.: Look de sexta" maxLength={45}/></label><label className="field"><span>Ocasião</span><select value={occasion} onChange={e => setOccasion(e.target.value as Occasion)}>{OCCASIONS.map(o => <option key={o}>{o}</option>)}</select></label><label className="field"><span>Observações</span><textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} maxLength={250} placeholder="Algum detalhe sobre este look?"/></label></div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="btn btn-primary builder-save" onClick={() => void save()} disabled={saving}><Save size={17}/>{saving ? 'Salvando…' : editing ? 'Atualizar look' : 'Salvar look'}<ArrowRight size={16}/></button>
          <span className="builder-save-hint">Mínimo de 2 peças para salvar</span>
        </div>
      </WindowPanel>
    </div>
    {clothes.length < 2 && <EmptyState title="Adicione mais peças para criar looks" description="Você precisa de pelo menos duas peças no closet." action={<button className="btn btn-primary" onClick={() => navigate('/add')}>Adicionar roupas <Plus size={16}/></button>}/>}
    <div className="builder-bottom"><button onClick={() => navigate('/closet')}><ArrowLeft size={15}/> Meu closet</button><button onClick={() => navigate('/suggestions')}>Precisa de inspiração? <ArrowRight size={15}/></button></div>
  </div>;
}
