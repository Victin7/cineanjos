import {useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {useTranslation} from 'react-i18next';
import {useQuery} from '@tanstack/react-query';
import {Link} from '@tanstack/react-router';
import {X,PenLine,ArrowRight,Star,Search,Loader2} from 'lucide-react';
import {t,number,currentLocale} from '@/lib/cine/i18n';
import {catalog} from '@/lib/cine/catalog.functions';
import {image,type Title} from '@/lib/cine/types';
import {Button} from '@/components/ui/button';
import {WatchButton} from './poster';
import {LogModal} from './log-modal';
import {ProvidersStrip} from './providers';
import {useSession} from './session';
import {haptic} from './effects';

type State={preview:Title|null;quick:boolean;log:Title|null};
let state:State={preview:null,quick:false,log:null};const subs=new Set<()=>void>();
const setState=(p:Partial<State>)=>{state={...state,...p};subs.forEach(f=>f());};
export const openPreview=(title:Title)=>{haptic(12);setState({preview:title});};
export const openQuickLog=()=>setState({quick:true});
export const openLog=(title:Title)=>setState({log:title,quick:false,preview:null});
function useOverlay(){return useSyncExternalStore(cb=>{subs.add(cb);return()=>{subs.delete(cb);};},()=>state,()=>state);}

function useEscape(close:()=>void){useEffect(()=>{const f=(e:KeyboardEvent)=>{if(e.key==='Escape')close();};window.addEventListener('keydown',f);document.body.style.overflow='hidden';return()=>{window.removeEventListener('keydown',f);document.body.style.overflow='';};},[close]);}

/** Hold-a-poster preview: synopsis, scores, where to watch and actions without leaving the list. */
function PreviewSheet({base}:{base:Title}){
  useTranslation();const {user,openLogin}=useSession();const close=()=>setState({preview:null});useEscape(close);
  const {data,isLoading}=useQuery({queryKey:['title',base.media_type,String(base.id),currentLocale()],queryFn:()=>catalog({data:{kind:'detail',type:base.media_type,id:base.id,locale:currentLocale()}}),staleTime:300000});
  const title=data?.titles[0]||base;
  return <div className="modal-overlay" onClick={close}><div className="modal preview-sheet" role="dialog" aria-modal="true" aria-label={title.title} onClick={e=>e.stopPropagation()}>
    <div className="preview-cover">{title.backdrop_path?<img src={image(title.backdrop_path,'w780')} alt=""/>:null}<button type="button" className="preview-close" aria-label={t('Fechar')} onClick={close}><X size={18}/></button></div>
    <div className="preview-body">
      <div className="flex gap-4 items-end -mt-16 relative">{title.poster_path&&<img src={image(title.poster_path,'w185')} alt="" className="preview-poster"/>}<div className="min-w-0"><p className="eyebrow">{title.media_type==='tv'?t('Série'):t('Filme')}</p><h2 className="title-display text-2xl mt-1">{title.title}</h2>
        <div className="hero-meta mt-2 mb-0">{title.vote_average>0&&<span className="chip chip-score"><Star size={12} className="star-filled"/>{number(title.vote_average/2,1)}</span>}{title.year>0&&<span className="chip">{title.year}</span>}{title.runtime?<span className="chip">{title.runtime} min</span>:null}{title.number_of_seasons?<span className="chip">{title.number_of_seasons} {t('temp.')}</span>:null}</div></div></div>
      <p className="text-sm leading-6 text-muted-foreground mt-4 line-clamp-5">{title.overview||t('Sinopse não disponível.')}</p>
      {isLoading?<p className="text-xs text-muted-foreground mt-4 flex items-center gap-2"><Loader2 size={14} className="animate-spin"/>{t('Buscando onde assistir…')}</p>:<ProvidersStrip title={title} compact/>}
      <div className="flex gap-2 mt-5"><Button className="btn-glow flex-1" onClick={()=>user?openLog(title):(close(),openLogin())}><PenLine/>{t('Registrar')}</Button><WatchButton title={title} compact/><Button asChild variant="secondary" size="icon" aria-label={t('Ver detalhes')}><Link to="/titulo/$type/$id" params={{type:title.media_type,id:String(title.id)}} onClick={close}><ArrowRight/></Link></Button></div>
    </div>
  </div></div>;
}

/** One-tap logging: search, pick, rate. */
function QuickLog(){
  useTranslation();const close=()=>setState({quick:false});useEscape(close);const [q,setQ]=useState('');const [term,setTerm]=useState('');const input=useRef<HTMLInputElement>(null);
  useEffect(()=>{input.current?.focus();},[]);
  useEffect(()=>{const id=window.setTimeout(()=>setTerm(q.trim()),280);return()=>window.clearTimeout(id);},[q]);
  const {data,isFetching}=useQuery({queryKey:['quicklog',term,currentLocale()],enabled:term.length>1,queryFn:()=>catalog({data:{kind:'search',query:term,locale:currentLocale()}}),staleTime:60000});
  const results=(data?.titles||[]).slice(0,8);
  return <div className="modal-overlay" onClick={close}><div className="modal quick-log" role="dialog" aria-modal="true" aria-label={t('Registrar um filme ou série')} onClick={e=>e.stopPropagation()}>
    <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-bold">{t('O que você assistiu?')}</h2><Button variant="ghost" size="icon" aria-label={t('Fechar')} onClick={close}><X/></Button></div>
    <label className="quick-search"><Search size={18}/><input ref={input} value={q} onChange={e=>setQ(e.target.value)} placeholder={t('Busque um filme ou série')} aria-label={t('Busque um filme ou série')} enterKeyHint="search"/>{isFetching&&<Loader2 size={16} className="animate-spin"/>}</label>
    <ul className="quick-results">{results.map(r=><li key={`${r.media_type}${r.id}`}><button type="button" onClick={()=>{haptic();openLog(r);}}>{r.poster_path?<img src={image(r.poster_path,'w92')} alt="" width={40} height={60}/>:<span className="quick-noposter"/>}<span className="min-w-0 text-left"><strong>{r.title}</strong><small>{r.year||'—'} · {r.media_type==='tv'?t('Série'):t('Filme')}</small></span><PenLine size={16} className="ml-auto text-primary shrink-0"/></button></li>)}</ul>
    {term.length>1&&!isFetching&&!results.length&&<p className="text-sm text-muted-foreground mt-4">{t('Nada encontrado para "{{q}}".',{q:term})}</p>}
  </div></div>;
}

export function GlobalOverlays(){const s=useOverlay();return <>{s.preview&&<PreviewSheet base={s.preview}/>}{s.quick&&<QuickLog/>}{s.log&&<LogModal title={s.log} onClose={()=>setState({log:null})}/>}</>;}

/** Long-press (touch) opens the preview; returns handlers to spread on the poster. */
export function useLongPress(title:Title){
  const timer=useRef<number|undefined>(undefined);const fired=useRef(false);const start=useRef({x:0,y:0});
  const cancel=()=>{window.clearTimeout(timer.current);};
  return {
    onPointerDown:(e:React.PointerEvent)=>{if(e.pointerType==='mouse')return;fired.current=false;start.current={x:e.clientX,y:e.clientY};timer.current=window.setTimeout(()=>{fired.current=true;openPreview(title);},450);},
    onPointerMove:(e:React.PointerEvent)=>{if(Math.abs(e.clientX-start.current.x)>8||Math.abs(e.clientY-start.current.y)>8)cancel();},
    onPointerUp:cancel,onPointerCancel:cancel,
    onClickCapture:(e:React.MouseEvent)=>{if(fired.current){e.preventDefault();e.stopPropagation();fired.current=false;}},
    onContextMenu:(e:React.MouseEvent)=>{if(fired.current||(e.nativeEvent as PointerEvent).pointerType!=='mouse')e.preventDefault();},
  };
}
