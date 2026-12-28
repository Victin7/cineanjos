import {useTranslation} from 'react-i18next';
import {Link} from '@tanstack/react-router';
import {queryOptions,useQuery,useSuspenseQuery,useQueryClient} from '@tanstack/react-query';
import {useServerFn} from '@tanstack/react-start';
import {Bell,BellRing,Trash2,ArrowRight,CalendarDays} from 'lucide-react';
import {useState} from 'react';
import {toast} from 'sonner';
import {Button} from '@/components/ui/button';
import {useSession} from './session';
import {currentLocale,t,date,errorText,number} from '@/lib/cine/i18n';
import {image} from '@/lib/cine/types';
import {brazilToday,daysUntil,type ReleaseTitle} from '@/lib/cine/releases';
import {releases,reminderIds,setReminder,myReminders} from '@/lib/cine/releases.functions';

export const releasesOptions=(locale=currentLocale())=>queryOptions({queryKey:['releases',locale],queryFn:()=>releases({data:{locale}}),staleTime:300000});
export function ReminderButton({id,releaseDate}:{id:number;releaseDate:string}) {
  useTranslation();
  const {user,openLogin}=useSession();const qc=useQueryClient();const save=useServerFn(setReminder);const [pending,setPending]=useState(false);
  const key=['reminder-ids',user?.id];
  const {data,error}=useQuery({queryKey:key,enabled:!!user,queryFn:()=>reminderIds()});
  const active=data?.some(r=>r.tmdb_id===id);
  if(releaseDate<=brazilToday()&&!active)return null;
  return <Button variant={active?'default':'outline'} size="sm" disabled={pending||!!error} aria-pressed={!!active} onClick={async()=>{
    if(!user){openLogin();return;}setPending(true);
    try{await save({data:{tmdb_id:id,remove:!!active,locale:currentLocale()}});await Promise.all([qc.invalidateQueries({queryKey:key}),qc.invalidateQueries({queryKey:['my-reminders']})]);toast.success(t(active?'Lembrete removido':'Lembrete salvo'));}
    catch(e){toast.error(errorText(e instanceof Error?e.message:'Não foi possível salvar o lembrete.'));}finally{setPending(false);}
  }}>{active?<BellRing size={15}/>:<Bell size={15}/>} {t(active?'Lembrete salvo':'Me avise')}</Button>;
}
export function ReleaseCard({movie}:{movie:ReleaseTitle}) {
  useTranslation();return <article className="poster-card">
    <Link to="/titulo/$type/$id" params={{type:'movie',id:String(movie.id)}} className="poster-wrap block">
      {movie.poster_path&&<img loading="lazy" src={image(movie.poster_path)} alt={movie.title}/>}
      <span className="release-date"><CalendarDays size={13}/>{date(movie.br_release_date,{day:'numeric',month:'short'})}</span>
    </Link>
    <h3 className="poster-title"><Link to="/titulo/$type/$id" params={{type:'movie',id:String(movie.id)}}>{movie.title}</Link></h3>
    <p className="poster-meta min-h-8">{movie.genres?.map(g=>g.name).join(' · ')}</p>
    <div className="mt-2"><ReminderButton id={movie.id} releaseDate={movie.br_release_date}/></div>
  </article>;
}
export function UpcomingHome() {
  useTranslation();const {data}=useSuspenseQuery(releasesOptions());
  return <section className="catalog-section"><div className="section-heading"><h2><CalendarDays/>{t('Em breve nos cinemas')}</h2><Button asChild variant="link" size="sm"><Link to="/estreias">{t('Ver todos')}<ArrowRight/></Link></Button></div>
    {data.error?<p role="status" className="notice">{t(data.error)}</p>:data.titles.length?<div className="poster-grid">{data.titles.slice(0,6).map(movie=><ReleaseCard key={movie.id} movie={movie}/>)}</div>:<p className="notice">{t('Nenhuma estreia encontrada.')}</p>}
  </section>;
}
export function RemindersSettings() {
  useTranslation();const {user}=useSession();const locale=currentLocale();const qc=useQueryClient();const remove=useServerFn(setReminder);const [pending,setPending]=useState<number|null>(null);
  const {data,error,isPending}=useQuery({queryKey:['my-reminders',user?.id,locale],enabled:!!user,queryFn:()=>myReminders({data:{locale}})});
  return <section className="mt-8">
    {error?<p role="alert">{errorText(error.message)}</p>:isPending?<p role="status">{t('Carregando…')}</p>:!data?.length?<p className="empty">{t('Você ainda não tem lembretes.')}</p>:<div>{data.map(row=>{
      const days=daysUntil(row.release_date);
      return <article key={row.tmdb_id} className="flex gap-4 items-center border-b border-border py-5">
        <Link to="/titulo/$type/$id" params={{type:'movie',id:String(row.tmdb_id)}} className="shrink-0">{row.title?.poster_path&&<img src={image(row.title.poster_path,'w185')} alt={row.title.title} className="w-16 aspect-[2/3] rounded-md object-cover"/>}</Link>
        <div className="min-w-0 flex-1"><Link to="/titulo/$type/$id" params={{type:'movie',id:String(row.tmdb_id)}} className="font-bold">{row.title?.title||t('Título')}</Link><p className="text-xs text-muted-foreground mt-2">{date(row.release_date,{day:'numeric',month:'long',year:'numeric'})}</p><p className="text-sm text-primary mt-2">{days>0?t(days===1?'Falta 1 dia':'Faltam {{count}} dias',{count:number(days)}):t(days===0?'Estreia hoje':'Já estreou')}</p></div>
        <Button size="icon" variant="ghost" aria-label={t('Remover lembrete')} disabled={pending===row.tmdb_id} onClick={async()=>{setPending(row.tmdb_id);try{await remove({data:{tmdb_id:row.tmdb_id,remove:true,locale}});await Promise.all([qc.invalidateQueries({queryKey:['my-reminders']}),qc.invalidateQueries({queryKey:['reminder-ids']})]);toast.success(t('Lembrete removido'));}catch(e){toast.error(errorText(e instanceof Error?e.message:'Não foi possível salvar o lembrete.'));}finally{setPending(null);}}}><Trash2/></Button>
      </article>;
    })}</div>}
  </section>;
}