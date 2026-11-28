import { useEffect, useState, type FormEvent } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Heart, Home, LayoutGrid, LogOut, Menu, Plus, Search, Settings2, Shirt, WandSparkles, X } from 'lucide-react';
import { useCloset } from '../context/ClosetContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { firstName, initials } from '../utils/helpers';

const navPrimary = [
  { to: '/', label: 'Início', icon: Home, end: true },
  { to: '/closet', label: 'Meu closet', icon: Shirt },
  { to: '/add', label: 'Adicionar peça', icon: Plus },
  { to: '/builder', label: 'Montar look', icon: LayoutGrid },
  { to: '/saved', label: 'Looks salvos', icon: Heart },
  { to: '/suggestions', label: 'Inspirações', icon: WandSparkles },
];

export default function Layout() {
  const { outfits, profile } = useCloset();
  const { logout } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  useEffect(() => setMenuOpen(false), [location]);
  const search = (e: FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    navigate(q ? `/closet?q=${encodeURIComponent(q)}` : '/closet');
    setGlobalSearch('');
  };
  const signOut = async () => {
    try { await logout(); navigate('/login'); }
    catch (e) { toast(e instanceof Error ? e.message : 'Erro ao sair.', 'error'); }
  };

  return <div className={`app-shell dressed-shell ${location.pathname === "/" ? "shell-home" : ""}`}>
    <div className="shell-body">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-top">
          <button className="brand" onClick={() => navigate('/')} aria-label="Ir para o início">
            <span className="brand-name">dressed<span className="brand-period">.</span></span>
          </button>
          <div className="brand-caption">YOUR PERSONAL WARDROBE</div>
        </div>
        <div className="sidebar-section-label">SEU GUARDA-ROUPA</div>
        <nav className="sidebar-nav" aria-label="Navegação principal">
          {navPrimary.map(({ to, label, icon: Icon, end }) =>
            <NavLink to={to} end={end} key={to} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>
              <Icon size={19} strokeWidth={1.85}/><span>{label}</span>
              {to === '/saved' && outfits.length > 0 && <span className="nav-count">{outfits.length}</span>}
            </NavLink>
          )}
        </nav>
        <div className="sidebar-section-label sidebar-settings-label">SUA CONTA</div>
        <nav className="sidebar-nav">
          <NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>
            <Settings2 size={19} strokeWidth={1.85}/><span>Configurações</span>
          </NavLink>
        </nav>
        <div className="sidebar-bottom dressed-sidebar-bottom">
          <button className="sidebar-logout" onClick={() => void signOut()}><LogOut size={16}/> Sair da conta</button>
        </div>
      </aside>
      {menuOpen && <button className="sidebar-scrim" aria-label="Fechar menu" onClick={() => setMenuOpen(false)}/>}
      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu icon-button" onClick={() => setMenuOpen(v => !v)} aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}>{menuOpen ? <X size={22}/> : <Menu size={22}/>}</button>
            <span className="topbar-crumb">DRESSED. <span className="crumb-sep">/</span> <strong>{navPrimary.find(n => n.to === location.pathname)?.label || 'Configurações'}</strong></span>
          </div>
          <div className="topbar-right">
            <form className="header-search" onSubmit={search} role="search">
              <Search size={17}/><input value={globalSearch} onChange={e => setGlobalSearch(e.target.value)} aria-label="Buscar peças no closet" placeholder="Buscar peças..." />
            </form>
            <button className="profile-chip" onClick={() => navigate('/settings')} aria-label="Abrir configurações do perfil">
              <span className="avatar avatar-small">{profile.avatar ? <img src={profile.avatar} alt=""/> : initials(profile.name)}</span>
              <span className="profile-chip-name">{firstName(profile.name)}</span><ArrowRight size={15}/>
            </button>
          </div>
        </header>
        <main className="page-container" id="main-content"><Outlet/></main>
      </div>
    </div>
  </div>;
}
