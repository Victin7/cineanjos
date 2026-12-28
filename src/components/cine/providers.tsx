import {useEffect,useState,useSyncExternalStore} from 'react';import {createPortal} from 'react-dom';
import {useTranslation} from 'react-i18next';
import {useQuery} from '@tanstack/react-query';
import {Link} from '@tanstack/react-router';
import {Tv2,Check,X,ArrowRight,Settings2} from 'lucide-react';
import {t,currentLocale} from '@/lib/cine/i18n';
import {image,type Title,type Provider} from '@/lib/cine/types';
import {streamingServices,onMyServices,type Service} from '@/lib/cine/providers.functions';
import {Button} from '@/components/ui/button';
import {Poster} from './poster';
import {Rail} from './rail';
import {haptic} from './effects';

const KEY='cineanjos.services';const EVT='cineanjos:services';
function read():number[]{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter((n):n is number=>typeof n==='number'):[];}catch{return [];}}
let cache:number[]|null=null;let cacheRaw='';
function snapshot(){if(typeof window==='undefined')return EMPTY;const raw=localStorage.getItem(KEY)||'';if(cache===null||raw!==cacheRaw){cacheRaw=raw;cache=read();}return cache;}
const EMPTY:number[]=[];
/** The streaming services the visitor says they subscribe to (kept on this device). */
export function useMyServices(){
  const ids=useSyncExternalStore(cb=>{window.addEventListener(EVT,cb);window.addEventListener('storage',cb);return()=>{window.removeEventListener(EVT,cb);window.removeEventListener('storage',cb);};},snapshot,()=>EMPTY);
  const set=(next:number[])=>{try{localStorage.setItem(KEY,JSON.stringify(next));}catch{/* ignore */}window.dispatchEvent(new Event(EVT));};
  return {ids,set};
}
export function useServices(){return useQuery({queryKey:['streaming-services'],queryFn:()=>streamingServices(),staleTime:86400000});}

/** Prominent "where to watch" strip: streaming first, highlights the services you have. */
export function ProvidersStrip({title,compact=false}:{title:Title;compact?:boolean}){
  useTranslation();const {ids}=useMyServices();const [picker,setPicker]=useState(false);
  const br=title['watch/providers']?.results.BR;
  const stream=br?.flatrate||[];const rent=[...(br?.rent||[]),...(br?.buy||[])].filter((p,i,a)=>a.findIndex(x=>x.provider_id===p.provider_id)===i&&!stream.some(s=>s.provider_id===p.provider_id));
  const mine=stream.filter(p=>ids.includes(p.provider_id));
  const chip=(p:Provider,kind:'stream'|'rent')=><a key={`${kind}${p.provider_id}`} href={br?.link} target="_blank" rel="noreferrer" className="provider-chip" data-mine={ids.includes(p.provider_id)} data-kind={kind} title={p.provider_name}><img src={image(p.logo_path,'w92')} alt="" width={28} height={28}/><span>{p.provider_name}</span>{ids.includes(p.provider_id)&&<Check size={13}/>}</a>;
  return <section className={`providers-strip ${compact?'is-compact':''}`} aria-label={t('Onde assistir no Brasil')}>
    <div className="providers-head"><span className="flex items-center gap-2"><Tv2 size={16} className="text-primary"/>{t('Onde assistir no Brasil')}</span>
      <button type="button" className="providers-edit" onClick={()=>setPicker(true)}><Settings2 size={13}/>{ids.length?t('Meus streamings'):t('Escolher meus streamings')}</button></div>
    {mine.length>0&&<p className="providers-mine"><Check size={14}/>{t('Disponível no seu {{service}}',{service:mine[0]?.provider_name})}</p>}
    {stream.length||rent.length?<div className="providers-row">{stream.map(p=>chip(p,'stream'))}{!compact&&rent.slice(0,4).map(p=>chip(p,'rent'))}</div>:<p className="text-sm text-muted-foreground">{t('Disponibilidade não informada para o Brasil.')}</p>}
    {rent.length>0&&!compact&&<p className="providers-note">{t('Em destaque: streaming. Os demais são aluguel ou compra.')}</p>}
    {picker&&<ServicesPicker onClose={()=>setPicker(false)}/>}
  </section>;
}

export function ServicesPicker({onClose}:{onClose:()=>void}){
  useTranslation();const {data:services,isLoading}=useServices();const {ids,set}=useMyServices();const [sel,setSel]=useState<number[]>(ids);
  useEffect(()=>{const f=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();};window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f);},[onClose]);
  const toggle=(id:number)=>{haptic();setSel(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);};
  return createPortal(<div className="modal-overlay" onClick={onClose}><div className="modal" role="dialog" aria-modal="true" aria-label={t('Meus streamings')} onClick={e=>e.stopPropagation()}>
    <div className="flex items-center justify-between mb-2"><h2 className="text-xl font-bold">{t('Meus streamings')}</h2><Button variant="ghost" size="icon" aria-label={t('Fechar')} onClick={onClose}><X/></Button></div>
    <p className="text-sm text-muted-foreground mb-5">{t('Marque o que você assina. Vamos destacar onde assistir e montar uma fileira só com o que está nos seus serviços.')}</p>
    {isLoading?<p className="text-sm text-muted-foreground">{t('Carregando…')}</p>:<div className="services-grid">{(services||[]).map((s:Service)=><button key={s.id} type="button" className="service-tile" aria-pressed={sel.includes(s.id)} onClick={()=>toggle(s.id)}><img src={image(s.logo,'w92')} alt="" width={48} height={48}/><span>{s.name}</span>{sel.includes(s.id)&&<i><Check size={12}/></i>}</button>)}</div>}
    <Button className="btn-glow w-full mt-6" onClick={()=>{set(sel);onClose();}}>{t('Salvar')}</Button>
  </div></div>,document.body);
}

/** Home row: popular titles available on the services you subscribe to. */
export function OnMyServicesRow(){
  useTranslation();const {ids}=useMyServices();const [picker,setPicker]=useState(false);const locale=currentLocale();const {data:services}=useServices();
  const {data,isLoading}=useQuery({queryKey:['on-my-services',ids.join(','),locale],enabled:ids.length>0,queryFn:()=>onMyServices({data:{ids,locale}}),staleTime:3600000});
  return <section className="catalog-section">
    <div className="section-heading"><h2><span className="section-icon"><Tv2/></span><span>{t('Nos seus streamings')}<span className="film-count">{t('O que você já pode assistir hoje')}</span></span></h2>{ids.length>0&&<Button variant="link" size="sm" onClick={()=>setPicker(true)}>{t('Editar')}<Settings2/></Button>}</div>
    {ids.length===0?<button type="button" className="services-cta glass-panel" onClick={()=>setPicker(true)}>
        <span className="services-cta-logos">{(services||[]).slice(0,5).map(s=><img key={s.id} src={image(s.logo,'w92')} alt="" width={36} height={36}/>)}</span>
        <span className="text-left"><strong>{t('Quais streamings você assina?')}</strong><small>{t('Escolha e veja só o que dá para assistir agora.')}</small></span><ArrowRight className="ml-auto text-primary"/></button>
      :isLoading?<div className="rail-skeleton" aria-hidden>{Array.from({length:6},(_,i)=><span key={i}/>)}</div>
      :data?.length?<Rail>{data.map(ti=><div className="rail-item" key={`${ti.media_type}${ti.id}`}><Poster title={ti}/></div>)}</Rail>
      :<p className="notice">{t('Não encontramos títulos nesses serviços agora.')} <Link to="/busca" search={{q:'',tipo:'all',secao:'trending'}} className="text-primary">{t('Ver em alta')}</Link></p>}
    {picker&&<ServicesPicker onClose={()=>setPicker(false)}/>}
  </section>;
}
