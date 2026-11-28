import { useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, Camera, Check, LockKeyhole, LogOut, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { PageHeading, WindowPanel } from '../components/UI';
import { useCloset } from '../context/ClosetContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import { initials, readImageFile } from '../utils/helpers';
import { type Accent } from '../types';

const accents: { name: string; value: Accent; hex: string }[] = [
  { name: 'Berry', value: 'berry', hex: '#B24D8F' },
  { name: 'Lilac', value: 'lilac', hex: '#8D6BBD' },
  { name: 'Rose', value: 'rose', hex: '#C96C82' },
];
export default function Settings() {
  const { clothes, outfits, profile, updateProfile, clearAll } = useCloset();
  const toast = useToast();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [wardrobe, setWardrobe] = useState(profile.wardrobeName);
  const [confirmClear, setConfirmClear] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !wardrobe.trim()) { setError('Preencha os campos obrigatórios.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Digite um e-mail válido.'); return; }
    setSaving(true);
    try { await updateProfile({ name: name.trim(), email: email.trim(), wardrobeName: wardrobe.trim() }); setError(''); toast('Perfil atualizado!'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Erro ao salvar.'); }
    finally { setSaving(false); }
  };
  const onAvatar = async (file?: File) => {
    if (!file) return;
    try {
      const avatar = await readImageFile(file);
      if (avatar.length > 260000) throw new Error('Foto muito grande. Escolha uma imagem menor.');
      await updateProfile({ avatar }); toast('Foto atualizada!');
    } catch (e) { toast(e instanceof Error ? e.message : 'Não foi possível carregar a foto.', 'error'); }
  };
  const changeAccent = async (accent: Accent) => {
    try { await updateProfile({ accent }); toast('Cor atualizada!'); }
    catch (e) { toast(e instanceof Error ? e.message : 'Não foi possível alterar a cor.', 'error'); }
  };
  const signOut = async () => {
    try { await logout(); navigate('/login'); }
    catch (e) { toast(e instanceof Error ? e.message : 'Erro ao sair.', 'error'); }
  };
  const emptyCloset = async () => {
    try { await clearAll(); setConfirmClear(false); toast('Closet esvaziado.', 'info'); }
    catch (e) { toast(e instanceof Error ? e.message : 'Erro ao esvaziar.', 'error'); }
  };

  return <div className="page-enter dressed-settings">
    <PageHeading eyebrow="06 / SUA CONTA" title="Seu espaço, suas regras." description="Perfil e personalização do dressed."/>
    <div className="settings-layout">
      <div className="settings-left">
        <WindowPanel title="SEU PERFIL" className="profile-panel">
          <div className="profile-body">
            <div className="avatar avatar-large">{profile.avatar ? <img src={profile.avatar} alt="Sua foto de perfil"/> : initials(profile.name)}</div>
            <h2>{profile.name}</h2><p>{profile.email}</p>
            <button className="btn btn-secondary" onClick={() => fileRef.current?.click()}><Camera size={16}/> Alterar foto</button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => { void onAvatar(e.target.files?.[0]); e.target.value = ''; }}/>
            {profile.avatar && <button className="text-link" onClick={() => void updateProfile({ avatar: null }).catch(e => toast(e instanceof Error ? e.message : 'Erro ao remover.', 'error'))}>Remover foto</button>}
          </div>
        </WindowPanel>
        <div className="profile-info-card"><b>{profile.wardrobeName}</b><div className="profile-numbers"><span><strong>{clothes.length}</strong> peças</span><span><strong>{outfits.length}</strong> looks</span></div></div>
      </div>
      <div className="settings-right">
        <WindowPanel title="01 / INFORMAÇÕES BÁSICAS">
          <form onSubmit={save} className="settings-form">
            <div className="form-section-head"><h2>Informações básicas</h2><p>Atualize os dados do seu perfil.</p></div>
            <div className="form-grid">
              <label className="field"><span>Nome de exibição</span><input value={name} onChange={e => setName(e.target.value)} maxLength={50} required/></label>
              <label className="field"><span>E-mail</span><input type="email" value={email} onChange={e => setEmail(e.target.value)} required/></label>
              <label className="field field-full"><span>Nome do guarda-roupa</span><input value={wardrobe} onChange={e => setWardrobe(e.target.value)} maxLength={60} required/></label>
            </div>
            <div className="settings-submit">{error && <span className="form-error" role="alert">{error}</span>}<button className="btn btn-primary" type="submit" disabled={saving}><Save size={16}/> {saving ? 'Salvando…' : 'Salvar alterações'}</button></div>
          </form>
        </WindowPanel>
        <WindowPanel title="02 / PREFERÊNCIAS">
          <div className="settings-card-body">
            <div className="form-section-head"><h2>Sua cor, seu estilo</h2><p>Escolha a cor de destaque da interface.</p></div>
            <div className="accent-picker">{accents.map(a => <button type="button" className={`accent-choice ${profile.accent === a.value ? 'accent-choice-active' : ''}`} key={a.value} onClick={() => void changeAccent(a.value)} aria-pressed={profile.accent === a.value}>
              <span className="accent-swatch" style={{ background: a.hex }}>{profile.accent === a.value && <Check size={20}/>}</span><b>{a.name}</b>
            </button>)}</div>
          </div>
        </WindowPanel>
        <WindowPanel title="03 / CONTA E PRIVACIDADE">
          <div className="settings-card-body">
            <div className="form-section-head"><h2>Conta e privacidade</h2><p>Seus dados ficam vinculados à sua conta.</p></div>
            <div className="setting-data-row"><div><b><Trash2 size={17}/> Esvaziar closet</b><p>Apagar roupas e looks da sua conta.</p></div><button className="btn btn-secondary" onClick={() => setConfirmClear(v => !v)}><Trash2 size={16}/> Esvaziar</button></div>
            {confirmClear && <div className="confirm-inline"><b><AlertTriangle size={16}/> Apagar todas as roupas e looks?</b><p>Essa ação é permanente.</p><div><button className="btn btn-danger" onClick={() => void emptyCloset()}>Sim, apagar tudo</button><button className="btn btn-secondary" onClick={() => setConfirmClear(false)}>Cancelar</button></div></div>}
            <div className="setting-data-row"><div><b><LogOut size={17}/> Sair da conta</b><p>Você poderá entrar novamente com seu e-mail e senha.</p></div><button className="btn btn-secondary" onClick={() => void signOut()}><LogOut size={16}/> Sair</button></div>
            <div className="setting-storage-hint"><LockKeyhole size={15}/><ShieldCheck size={15}/> Seus dados são protegidos pela sessão da sua conta.</div>
          </div>
        </WindowPanel>
      </div>
    </div>
  </div>;
}
