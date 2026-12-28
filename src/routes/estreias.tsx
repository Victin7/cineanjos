import {createFileRoute,useNavigate} from '@tanstack/react-router';
import {useSuspenseQuery} from '@tanstack/react-query';
import {useTranslation} from 'react-i18next';
import {ChevronLeft,ChevronRight,CalendarDays} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {metadata} from '@/lib/cine/types';
import {t,date,errorText} from '@/lib/cine/i18n';
import {brazilToday,monthShift,weekStart} from '@/lib/cine/releases';
import {ReleaseCard,releasesOptions} from '@/components/cine/releases';

export const Route=createFileRoute('/estreias')({
  validateSearch:(s:Record<string,unknown>):{mes?:string|undefined;genero?:number|undefined}=>({mes:typeof s['mes']==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(s['mes'])?s['mes']:undefined,genero:Number(s['genero'])>0?Number(s['genero']):0}),
  loader:({context})=>context.queryClient.ensureQueryData(releasesOptions()),
  head:()=>metadata(t('Estreias'),t('Calendário de estreias nos cinemas do Brasil.')),
  errorComponent:({error})=><main className="site-width empty" role="alert">{errorText(error instanceof Error?error.message:'Algo deu errado. Tente novamente ou volte para o início.')}</main>,
  notFoundComponent:()=> <main className="site-width empty">{t('Página não encontrada')}</main>,
  component:ReleasesPage,
});
function ReleasesPage() {
  useTranslation();const {data}=useSuspenseQuery(releasesOptions());const search=Route.useSearch();const navigate=useNavigate({from:'/estreias'});
  const month=search.mes||brazilToday().slice(0,7);
  const filtered=data.titles.filter(movie=>movie.br_release_date.startsWith(month)&&(!search.genero||movie.genres?.some(g=>g.id===search.genero)));
  const genres=Array.from(new Map(data.titles.flatMap(m=>m.genres||[]).map(g=>[g.id,g])).values()).sort((a,b)=>a.name.localeCompare(b.name));
  const weeks=Array.from(new Set(filtered.map(m=>weekStart(m.br_release_date))));
  return <main className="site-width min-h-[65vh] pb-12"><h1 className="page-heading flex items-center gap-3"><CalendarDays className="text-primary"/>{t('Estreias')}</h1>
    <div className="flex flex-wrap justify-between items-center gap-5 border-y border-border py-5 mb-8">
      <div className="flex items-center gap-4"><Button size="icon" variant="ghost" aria-label={t('Mês anterior')} onClick={()=>navigate({search:{...search,mes:monthShift(month,-1)}})}><ChevronLeft/></Button><h2 className="text-lg font-bold min-w-40 text-center capitalize">{date(month+'-01',{month:'long',year:'numeric'})}</h2><Button size="icon" variant="ghost" aria-label={t('Próximo mês')} onClick={()=>navigate({search:{...search,mes:monthShift(month,1)}})}><ChevronRight/></Button></div>
      <label className="flex gap-3 items-center">{t('Gênero')}<select className="w-44" value={search.genero||0} onChange={e=>navigate({search:{...search,genero:Number(e.target.value)}})}><option value={0}>{t('Todos')}</option>{genres.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
    </div>
    {data.error?<div className="empty" role="alert">{t(data.error)}</div>:!filtered.length?<p className="empty">{t('Nenhuma estreia encontrada neste mês.')}</p>:weeks.map(week=><section className="mb-10" key={week}><h3 className="text-sm text-muted-foreground border-b border-border pb-3 mb-5">{t('Semana de {{date}}',{date:date(week,{day:'numeric',month:'short'})})}</h3><div className="poster-grid">{filtered.filter(movie=>weekStart(movie.br_release_date)===week).map(movie=><ReleaseCard key={movie.id} movie={movie}/>)}</div></section>)}
  </main>;
}