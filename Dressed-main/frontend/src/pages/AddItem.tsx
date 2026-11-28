import { useRef, useState, type DragEvent, type FormEvent } from 'react';
import { ArrowRight, Check, ImagePlus, Plus, Scissors, Shirt, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeading, WindowPanel } from '../components/UI';
import { useCloset } from '../context/ClosetContext';
import { useToast } from '../context/ToastContext';
import { CATEGORIES, CATEGORY_LABELS, COLORS, OCCASIONS, SEASONS, type Category, type Occasion, type Season } from '../types';
import { readImageFile } from '../utils/helpers';
import { sendImage, type ImageResult } from '../services/api';

export default function AddItem() {
  const { addClothing } = useCloset();
  const toast = useToast();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('tops');
  const [color, setColor] = useState(COLORS[0]);
  const [season, setSeason] = useState<Season>('Todas');
  const [occasion, setOccasion] = useState<Occasion>('Casual');
  const [style, setStyle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState('');
  const [processedResult, setProcessedResult] = useState<ImageResult | null>(null);
  const [useProcessed, setUseProcessed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState('');
  const fileImage = useProcessed && processedResult ? processedResult.imageUrl : originalPreview;

  const processFile = async (file?: File) => {
    if (!file || busy) return;
    setBusy(true); setError('');
    try {
      const preview = await readImageFile(file);
      setOriginalPreview(preview);
      setSelectedFile(file);
      setProcessedResult(null);
      setUseProcessed(false);
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível abrir a imagem.'); }
    finally { setBusy(false); }
  };
  const drop = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault(); setDrag(false); void processFile(e.dataTransfer.files?.[0]);
  };
  const removePhoto = () => {
    setSelectedFile(null); setOriginalPreview(''); setProcessedResult(null);
    setUseProcessed(false); setError('');
  };
  const removeBackground = async () => {
    if (!selectedFile) return;
    setBusy(true); setError('');
    try {
      const result = await sendImage(selectedFile, true);
      setProcessedResult(result);
      setUseProcessed(true);
      toast('Fundo removido! Confira o resultado.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível remover o fundo.');
    } finally { setBusy(false); }
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Informe o nome da peça.'); return; }
    setBusy(true); setError('');
    try {
      // A API atual permite peças sem foto: a imagem é opcional.
      const imageId = selectedFile
        ? (useProcessed && processedResult ? processedResult.imageId : (await sendImage(selectedFile)).imageId)
        : null;
      await addClothing({ name: name.trim(), category, color: color.label, hex: color.hex, season, occasion, style, favorite: false, imageId });
      toast('Peça salva no seu closet!');
      navigate('/closet');
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar a peça.'); }
    finally { setBusy(false); }
  };

  return <div className="page-enter dressed-add-page">
    <PageHeading eyebrow="02 / NOVA PEÇA" title="Adicionar peça" description="Cadastre uma roupa para montar combinações depois." actions={<button className="btn btn-secondary" onClick={() => navigate('/closet')}>Voltar ao closet <ArrowRight size={16}/></button>}/>
    <form onSubmit={submit} className="add-layout dressed-add-layout">
      <div className="add-left">
        <WindowPanel title="01 / FOTO DA PEÇA" className="dressed-upload-panel">
          <div className="upload-body">
            <button type="button" className={`upload-zone dressed-upload-zone ${fileImage ? 'has-image' : ''} ${drag ? 'upload-drag' : ''}`}
              onClick={() => { if (!busy) fileRef.current?.click(); }}
              onDragEnter={e => { e.preventDefault(); setDrag(true); }}
              onDragOver={e => e.preventDefault()}
              onDragLeave={e => { e.preventDefault(); setDrag(false); }} onDrop={drop} disabled={busy}>
              {fileImage ? <><img src={fileImage} alt="Prévia da peça enviada" className="upload-photo-preview"/><span className="upload-change-photo"><ImagePlus size={17}/> Trocar foto</span></> :
                <><span className="upload-icon"><ImagePlus size={31}/></span><strong>Adicione uma foto da sua peça</strong><span>Arraste para cá ou clique para selecionar</span><span className="upload-choose"><ImagePlus size={15}/> Escolher imagem</span><small>JPG, PNG ou WEBP · máximo 4 MB</small></>}
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => { void processFile(e.target.files?.[0]); e.target.value = ''; }}/>
            {selectedFile && <>
              <div className="dressed-photo-actions">
                <button type="button" className="btn btn-primary" onClick={() => void removeBackground()} disabled={busy}><Scissors size={16}/>{busy ? 'Processando…' : 'Remover fundo'}</button>
                <button type="button" className="btn btn-secondary" onClick={removePhoto} disabled={busy}><X size={15}/> Remover foto</button>
              </div>
              {processedResult && <div className="photo-options photo-compare-tabs" role="group" aria-label="Escolher versão da imagem">
                <button type="button" className={`btn btn-secondary ${!useProcessed ? 'photo-active' : ''}`} onClick={() => setUseProcessed(false)}>Original</button>
                <button type="button" className={`btn btn-secondary ${useProcessed ? 'photo-active' : ''}`} onClick={() => setUseProcessed(true)}>Sem fundo <Check size={15}/></button>
              </div>}
            </>}
            {!selectedFile && <p className="upload-optional-note"><Shirt size={16}/> A foto é opcional. Você pode cadastrar a peça sem imagem.</p>}
          </div>
        </WindowPanel>
      </div>
      <div className="add-right">
        <WindowPanel title="02 / DETALHES DA PEÇA">
          <div className="form-stack">
            <div className="form-intro"><h2>Vamos conhecer sua peça <span>✧</span></h2><p>Preencha as informações para organizar seu closet.</p></div>
            <label className="field"><span>Nome da peça <em>*</em></span><input value={name} onChange={e => { setName(e.target.value); setError(''); }} maxLength={60} placeholder="Ex.: Camisa oversized azul" required/></label>
            <label className="field"><span>Categoria <em>*</em></span><select value={category} onChange={e => setCategory(e.target.value as Category)}>{CATEGORIES.map(c => <option value={c} key={c}>{CATEGORY_LABELS[c]}</option>)}</select></label>
            <div className="field"><span>Cor principal</span><div className="swatch-grid">{COLORS.map(c => <button key={c.label} type="button" onClick={() => setColor(c)} className={`color-swatch ${c.label === color.label ? 'swatch-active' : ''}`} title={c.label} aria-label={`Cor ${c.label}`} aria-pressed={c.label === color.label}><span style={{ background: c.hex }}/>{c.label === color.label && <Check size={13}/>}</button>)}</div><small className="field-hint">{color.label}</small></div>
            <div className="form-grid"><label className="field"><span>Estação</span><select value={season} onChange={e => setSeason(e.target.value as Season)}>{SEASONS.map(s => <option key={s}>{s}</option>)}</select></label><label className="field"><span>Ocasião</span><select value={occasion} onChange={e => setOccasion(e.target.value as Occasion)}>{OCCASIONS.map(o => <option key={o}>{o}</option>)}</select></label></div>
            <label className="field"><span>Informações adicionais</span><input value={style} onChange={e => setStyle(e.target.value)} maxLength={50} placeholder="Ex.: Peça de linho, modelo oversized..."/></label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <div className="form-footer"><span>Você poderá editar os detalhes depois.</span><button className="btn btn-primary btn-large" disabled={busy} type="submit"><Plus size={18}/>{busy ? 'Salvando…' : 'Salvar no closet'} <ArrowRight size={17}/></button></div>
          </div>
        </WindowPanel>
      </div>
    </form>
  </div>;
}
