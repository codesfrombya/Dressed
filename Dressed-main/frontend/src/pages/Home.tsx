import { ArrowRight, ArrowUpRight, Heart, Layers3, Plus, Shirt, Sparkles, WandSparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCloset } from '../context/ClosetContext';
import { useToast } from '../context/ToastContext';
import ClothingCard from '../components/ClothingCard';
import GarmentArt from '../components/GarmentArt';
import OutfitPreview from '../components/OutfitPreview';
import { EmptyState, MoreLink, WindowPanel } from '../components/UI';
import { firstName } from '../utils/helpers';

export default function Home() {
  const { clothes, outfits, profile, updateClothing, updateOutfit } = useCloset();
  const toast = useToast();
  const navigate = useNavigate();
  const favoriteClothes = clothes.filter(item => item.favorite);
  const favoriteLooks = outfits.filter(outfit => outfit.favorite);

  return <div className="page-home page-enter dressed-home">
    <div className="home-greeting dressed-welcome">
      <span className="eyebrow"><Sparkles size={14}/> SEU ESPAÇO DE ESTILO</span>
      <h1>Oi, {firstName(profile.name)} <span className="wave">✳</span></h1>
      <p>Que bom ter você por aqui.</p>
    </div>
    <section className="dressed-home-hero">
      <div>
        <span className="tiny-caps">SEU CLOSET, DO SEU JEITO</span>
        <h2>O que vamos <em>vestir hoje?</em></h2>
        <p>Suas peças, seus looks e novas ideias em um só lugar.</p>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={() => navigate('/builder')}>Montar look <ArrowRight size={16}/></button>
          <button className="btn btn-secondary" onClick={() => navigate('/add')}><Plus size={16}/> Adicionar peça</button>
        </div>
      </div>
      <div className="dressed-hero-mark" aria-hidden="true"><span>✳</span><span>✦</span><span>✧</span></div>
    </section>
    <div className="stats-grid">
      <button className="stat-card stat-pink" onClick={() => navigate('/closet')}><span className="stat-icon"><Shirt size={21}/></span><div><strong>{String(clothes.length).padStart(2, '0')}</strong><span>Peças no closet</span></div><ArrowUpRight size={17} className="stat-arrow"/></button>
      <button className="stat-card stat-lilac" onClick={() => navigate('/saved')}><span className="stat-icon"><Layers3 size={21}/></span><div><strong>{String(outfits.length).padStart(2, '0')}</strong><span>Looks salvos</span></div><ArrowUpRight size={17} className="stat-arrow"/></button>
      <button className="stat-card stat-cream" onClick={() => navigate('/closet?favorites=1')}><span className="stat-icon"><Heart size={21}/></span><div><strong>{String(favoriteClothes.length).padStart(2, '0')}</strong><span>Peças favoritas</span></div><ArrowUpRight size={17} className="stat-arrow"/></button>
    </div>
    <div className="home-columns dressed-home-columns">
      <WindowPanel title="01 / ÚLTIMAS PEÇAS" actions={<MoreLink onClick={() => navigate('/closet')}>Ver todas</MoreLink>} className="home-wardrobe-panel">
        <div className="section-head"><div><h2>Recém-chegadas <span className="tiny-spark">✦</span></h2><p>As peças adicionadas recentemente.</p></div></div>
        {clothes.length ? <div className="recent-grid">{clothes.slice(0, 4).map(item => <ClothingCard key={item.id} item={item} mini onClick={() => navigate(`/closet?item=${item.id}`)} onFavorite={() => void updateClothing(item.id, { favorite: !item.favorite }).catch(e => toast(e instanceof Error ? e.message : 'Falha ao favoritar.', 'error'))}/>)}</div> :
          <EmptyState icon={Shirt} title="Seu closet começa aqui" description="Adicione uma roupa para começar." action={<button className="btn btn-primary" onClick={() => navigate('/add')}>Adicionar peça <Plus size={16}/></button>}/>}
      </WindowPanel>
      <WindowPanel title="02 / FAVORITOS" actions={<MoreLink onClick={() => navigate(favoriteLooks.length ? '/saved' : '/closet?favorites=1')}>Ver favoritos</MoreLink>} className="dressed-favorites-panel">
        <div className="section-head"><div><h2>Seus favoritos <span className="tiny-spark">♡</span></h2><p>Tenha suas escolhas preferidas por perto.</p></div></div>
        {favoriteLooks.length > 0 ? <div className="favorite-looks-list">{favoriteLooks.slice(0, 2).map(outfit => <div className="favorite-look-row" key={outfit.id}>
          <button className="favorite-look-preview" onClick={() => navigate('/saved')} aria-label={`Ver look ${outfit.name}`}><OutfitPreview items={outfit.itemIds.map(id => clothes.find(c => c.id === id)).filter((c): c is NonNullable<typeof c> => Boolean(c))}/></button>
          <button className="favorite-look-name" onClick={() => navigate('/saved')}><b>{outfit.name}</b><span>{outfit.occasion} · {outfit.itemIds.length} peças</span></button>
          <button className="favorite-look-heart" aria-label={`Desfavoritar ${outfit.name}`} onClick={() => void updateOutfit(outfit.id, { favorite: false }).catch(e => toast(e instanceof Error ? e.message : 'Erro ao desfavoritar.', 'error'))}><Heart size={17} fill="currentColor"/></button>
        </div>)}</div> : favoriteClothes.length > 0 ? <div className="home-favorite-items">{favoriteClothes.slice(0, 4).map(item => <button key={item.id} className="home-favorite-item" onClick={() => navigate(`/closet?item=${item.id}`)}><span className="favorite-item-mini"><GarmentArt item={item} compact/></span><b>{item.name}</b></button>)}</div> :
          <EmptyState icon={Heart} title="Guarde seus preferidos aqui" description="Toque no coração de uma peça ou look para favoritar." action={<button className="btn btn-secondary" onClick={() => navigate('/closet')}>Explorar meu closet</button>}/>}
      </WindowPanel>
    </div>
    <button className="dressed-inspiration-link" onClick={() => navigate('/suggestions')}>
      <span className="inspiration-link-icon"><WandSparkles size={23}/></span>
      <span><b>Precisa de uma ideia para se vestir?</b><small>Descubra combinações feitas com suas próprias peças.</small></span>
      <ArrowRight size={20}/>
    </button>
  </div>;
}
