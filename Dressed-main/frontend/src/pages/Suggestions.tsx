import { useMemo, useState } from 'react';
import { ArrowRight, Check, Heart, Info, RefreshCw, Sparkles, WandSparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { draftKey } from '../utils/canvasLayout';
import OutfitPreview from '../components/OutfitPreview';
import { EmptyState, PageHeading } from '../components/UI';
import { useCloset } from '../context/ClosetContext';
import { useToast } from '../context/ToastContext';
import { OCCASIONS, type Occasion } from '../types';

import { generateSuggestions, type Suggestion } from '../utils/recommend';
import { fetchAiSuggestions, type AiSuggestionDto } from '../services/api';
export default function Suggestions(){
  const {clothes,outfits,addOutfit}=useCloset();const {user}=useAuth();const toast=useToast();const navigate=useNavigate();
  const [occasion,setOccasion]=useState<Occasion>('Casual');const [shuffle,setShuffle]=useState(0);
  // Plano B: o algoritmo local continua existindo (usado ao abrir a página e quando a IA falha ou atinge o limite).
  const local=useMemo(()=>generateSuggestions(clothes,occasion,shuffle),[clothes,occasion,shuffle]);
  const [aiRaw,setAiRaw]=useState<{occasion:Occasion;list:AiSuggestionDto[]}|null>(null);const [aiRound,setAiRound]=useState(0);const [loadingAi,setLoadingAi]=useState(false);
  // Converte os ids devolvidos pela IA nas peças reais do closet (descarta looks com peça que já não existe).
  const aiList=useMemo<Suggestion[]|null>(()=>{
    if(!aiRaw||aiRaw.occasion!==occasion)return null;
    const byId=new Map(clothes.map(c=>[c.id,c]));
    return aiRaw.list.flatMap(d=>{const items=d.itemIds.map(id=>byId.get(id));return items.every(Boolean)?[{id:d.id,name:d.name,reason:d.reason,tag:d.tag,occasion,items:items as typeof clothes}]:[]});
  },[aiRaw,occasion,clothes]);
  const suggestions=aiList&&aiList.length?aiList:local;
  const generateWithAi=async()=>{
    if(loadingAi)return;
    if(!local.length){toast('Cadastre peças suficientes para gerar looks.','info');return;}
    setLoadingAi(true);
    try{
      const r=await fetchAiSuggestions(occasion,aiRound);
      setAiRaw({occasion,list:r.suggestions});setAiRound(n=>n+1);
      toast('Novos looks criados pela sua stylist de IA!');
    }catch(e){
      setAiRaw(null);setShuffle(n=>n+1);
      toast(`${e instanceof Error?e.message:'A IA não respondeu.'} Mostrando sugestões padrão.`,'info');
    }finally{setLoadingAi(false)}
  };
  const alreadySaved=(ids:string[])=>outfits.some(o=>o.itemIds.length===ids.length&&ids.every(id=>o.itemIds.includes(id)));
  const [savingId,setSavingId]=useState('');
  const save=async(suggestion:typeof suggestions[number])=>{
    if(alreadySaved(suggestion.items.map(i=>i.id))){toast('Essa combinação já está nos seus looks.','info');return;}
    setSavingId(suggestion.id);
    try{
      await addOutfit({name:suggestion.name,itemIds:suggestion.items.map(i=>i.id),occasion:suggestion.occasion,notes:suggestion.reason,favorite:false});
      toast('Sugestão salva nos seus looks!');
    }catch(e){toast(e instanceof Error?e.message:'Não foi possível salvar o look.','error');}
    finally{setSavingId('')}
  };
  const editInBuilder=(ids:string[])=>{try{sessionStorage.setItem(draftKey(user?.id||'anonymous'),JSON.stringify(ids))}catch{}navigate('/builder')};
  return <div className="page-enter dressed-suggestions"><PageHeading eyebrow="05 / INSPIRAÇÕES" title="Ideias de looks" description="Experimente novas combinações com as roupas do seu closet."/>
    <section className="suggest-hero"><div><span className="suggest-hero-tag"><Sparkles size={14}/> AI STYLIST</span><h2>Um closet. <em>Mil possibilidades.</em></h2><p>Sua stylist de IA monta combinações com as peças que você cadastrou.</p></div><div className="suggest-hero-icon"><WandSparkles size={64} strokeWidth={1.3}/><span>✧</span></div></section>
    <div className="suggest-controls"><div><span className="section-kicker">THE OCCASION</span><h3>Qual é a vibe de hoje?</h3><div className="filter-chips">{OCCASIONS.map(o=><button key={o} className={`filter-chip ${occasion===o?'selected':''}`} onClick={()=>{setOccasion(o);setShuffle(0);setAiRound(0)}}>{o}</button>)}</div></div><div className="dressed-suggest-actions"><button className="btn btn-secondary" onClick={()=>navigate('/builder')}><WandSparkles size={17}/> Montar do meu jeito</button><button className="btn btn-primary" onClick={()=>void generateWithAi()} disabled={loadingAi}><RefreshCw size={17}/> {loadingAi?'Criando looks…':'Gerar novos looks com IA'}</button></div></div>
    <div className="suggest-section-heading"><div><span className="eyebrow"><Sparkles size={14}/> CURATED FOR YOU</span><h2>Combinações para experimentar <span>✧</span></h2><p>Explore ideias baseadas no que você já tem.</p></div><span className="suggest-count">{suggestions.length} IDEIAS</span></div>
    {suggestions.length?<div className="suggest-grid">{suggestions.map((s,i)=>{const saved=alreadySaved(s.items.map(c=>c.id));return <article className="suggest-card" key={s.id}><div className="suggest-image"><OutfitPreview items={s.items}/><span className="suggest-index">STYLE IDEA #{String(i+1).padStart(2,'0')}</span></div><div className="suggest-card-body"><span className="suggest-card-tag"><Sparkles size={12}/>{s.tag}</span><h3>{s.name}</h3><p>{s.reason}</p><div className="suggest-pieces">{s.items.length} peças · {s.occasion}</div><button className={`btn ${saved?'btn-saved':'btn-primary'} suggest-save`} onClick={()=>void save(s)} disabled={savingId!==''}>{saved?<><Check size={16}/> Já está nos seus looks</>:<><Heart size={16}/> Salvar combinação <ArrowRight size={15}/></>}</button><button className="suggest-edit" onClick={()=>editInBuilder(s.items.map(item=>item.id))}>Ajustar no montador <ArrowRight size={14}/></button></div></article>})}</div>:
      <EmptyState icon={WandSparkles} title="Precisamos de mais peças para combinar" description="Para gerar sugestões, cadastre pelo menos uma parte de cima, uma parte de baixo e um calçado — ou um vestido e um calçado." action={<button className="btn btn-primary" onClick={()=>navigate('/add')}>Adicionar peças <ArrowRight size={16}/></button>}/>}
    <div className="algorithm-note"><Info size={18}/><div><b>Como funcionam as sugestões?</b><p>Ao clicar em “Gerar novos looks com IA”, uma stylist de inteligência artificial escolhe as combinações e cria os títulos usando apenas as suas peças. Para isso enviamos somente nome, categoria, cor e ocasião das peças (nunca as fotos). Se a IA estiver indisponível ou o limite diário acabar, mostramos sugestões geradas pelo algoritmo do app.</p></div></div>
  </div>;
}
