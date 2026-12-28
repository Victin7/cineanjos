import {useTranslation} from 'react-i18next';
import {useQuery} from '@tanstack/react-query';
import {Link} from '@tanstack/react-router';
import {Sparkles,Star,Info,PenLine,PlayCircle} from 'lucide-react';
import {t,number,date} from '@/lib/cine/i18n';
import {image,type Title} from '@/lib/cine/types';
import {supabase} from '@/integrations/supabase/client';
import {Button} from '@/components/ui/button';
import {useSession} from './session';
import {openPreview,openLog} from './overlays';
import {Rail} from './rail';

/** Picks one well-rated title per day, the same for everyone (MUBI-style curation). */
export const brToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo'}).format(new Date());
export function pickOfDay(pool:Title[],day=brToday()):Title|undefined{
  const good=pool.filter((x,i,a)=>x.backdrop_path&&x.overview&&x.vote_average>=7&&a.findIndex(y=>y.id===x.id&&y.media_type===x.media_type)===i);
  if(!good.length)return undefined;
  const n=Math.floor(Date.parse(`${day}T00:00:00Z`)/86400000);
  return good[n%good.length];
}
export function PickOfTheDay({pool}:{pool:Title[]}){
  useTranslation();const {user,openLogin}=useSession();const pick=pickOfDay(pool);if(!pick)return null;
  const why=pick.overview.split(/(?<=[.!?])\s/)[0]||pick.overview;
  return <section className="catalog-section"><article className="pick-day">
    <img src={image(pick.backdrop_path,'w1280')} alt="" className="pick-bg" loading="lazy"/>
    <div className="pick-content">
      <p className="eyebrow flex items-center gap-2"><Sparkles size={14}/>{t('Escolha do dia')}<span className="text-muted-foreground font-medium normal-case tracking-normal">· {date(brToday(),{day:'numeric',month:'long'})}</span></p>
      <h2 className="title-display">{pick.title}</h2>
      <div className="hero-meta"><span className="chip chip-score"><Star size={12} className="star-filled"/>{number(pick.vote_average/2,1)}</span>{pick.year>0&&<span className="chip">{pick.year}</span>}<span className="chip">{pick.media_type==='tv'?t('Série'):t('Filme')}</span></div>
      <p className="pick-why"><strong>{t('Por que ver:')}</strong> {why}</p>
      <div className="flex flex-wrap gap-3 mt-5"><Button className="btn-glow" onClick={()=>user?openLog(pick):openLogin()}><PenLine/>{t('Já vi, registrar')}</Button><Button variant="secondary" className="btn-ghost-ring" onClick={()=>openPreview(pick)}><Info/>{t('Onde assistir')}</Button></div>
    </div>
  </article></section>;
}

interface Progress{show:number;season:number;episode:number;title:string;backdrop:string|null;poster:string|null}
/** Series the user is in the middle of, newest first (TV Time-style). */
export function ContinueWatching(){
  useTranslation();const {user}=useSession();
  const {data}=useQuery({queryKey:['continue-watching',user?.id],enabled:!!user,staleTime:60000,queryFn:async():Promise<Progress[]>=>{
    if(!user)return [];
    const {data:logs}=await supabase.from('episode_logs').select('tmdb_show_id,season_number,episode_number,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(300);
    const latest=new Map<number,{season:number;episode:number}>();
    for(const l of logs||[]){const cur=latest.get(l.tmdb_show_id);if(!cur||l.season_number>cur.season||(l.season_number===cur.season&&l.episode_number>cur.episode))latest.set(l.tmdb_show_id,{season:l.season_number,episode:l.episode_number});}
    const order=[...new Set((logs||[]).map(l=>l.tmdb_show_id))].slice(0,12);if(!order.length)return [];
    const {data:titles}=await supabase.from('titles').select('tmdb_id,title,backdrop_path,poster_path').eq('media_type','tv').in('tmdb_id',order);
    return order.flatMap(id=>{const ti=titles?.find(x=>x.tmdb_id===id);const p=latest.get(id);return ti&&p?[{show:id,season:p.season,episode:p.episode,title:ti.title,backdrop:ti.backdrop_path,poster:ti.poster_path}]:[];});
  }});
  if(!user||!data?.length)return null;
  return <section className="catalog-section"><div className="section-heading"><h2><span className="section-icon"><PlayCircle/></span><span>{t('Continuar assistindo')}<span className="film-count">{t('Suas séries em andamento')}</span></span></h2></div>
    <Rail>{data.map(p=><div className="rail-item rail-wide" key={p.show}><Link to="/titulo/$type/$id" params={{type:'tv',id:String(p.show)}} className="continue-card">
      {p.backdrop||p.poster?<img src={image(p.backdrop||p.poster,'w780')} alt="" loading="lazy"/>:null}
      <span className="continue-badge">T{p.season} · E{p.episode}</span>
      <span className="continue-info"><strong>{p.title}</strong><small>{t('Próximo: T{{s}} · E{{e}}',{s:p.season,e:p.episode+1})}</small></span>
      <span className="continue-bar"><i/></span>
    </Link></div>)}</Rail></section>;
}
