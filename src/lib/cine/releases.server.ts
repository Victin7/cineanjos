import type {Json} from '@/integrations/supabase/types';
import {cacheFresh,normalizeTitles,tmdbRequest} from './tmdb';
import {providerLocale,type Locale} from './locale';
import {brazilReleaseDate,upcomingOnly,RELEASE_CACHE_MS,type ReleaseTitle} from './releases';

export async function fetchReleases(locale:Locale,key:string|undefined):Promise<{titles:ReleaseTitle[];error:string|null}> {
  if(!key)return {titles:[],error:'Não foi possível carregar as estreias. Tente novamente.'};
  try {
    const {supabaseAdmin:db}=await import('@/integrations/supabase/client.server');
    const {data:cached}=await db.from('tmdb_releases_cache').select('*').eq('locale',locale).maybeSingle();
    if(cached&&cacheFresh(cached.updated_at,RELEASE_CACHE_MS))return {titles:upcomingOnly(cached.titles as unknown as ReleaseTitle[]),error:null};
    const base=tmdbRequest({kind:'home',section:'cinema',locale},key);
    base.url.pathname='/3/movie/upcoming';
    base.url.searchParams.set('language',providerLocale(locale));
    const read=async(url:URL)=>{
      const res=await fetch(url,{headers:base.headers,signal:AbortSignal.timeout(15000)});
      if(!res.ok)throw new Error('TMDB releases unavailable');
      return res.json();
    };
    const first=await read(base.url);
    const payloads=[first];
    // Fetch every upcoming page; batches keep provider concurrency bounded.
    const pages=Math.min(Number(first.total_pages)||1,500);
    for(let p=2;p<=pages;p+=5) {
      payloads.push(...await Promise.all(Array.from({length:Math.min(5,pages-p+1)},(_,i)=>{
        const url=new URL(base.url);url.searchParams.set('page',String(p+i));return read(url);
      })));
    }
    const movies=Array.from(new Map(payloads.flatMap(p=>normalizeTitles(p,{kind:'home',section:'cinema',locale})).map(m=>[m.id,m])).values());
    const titles:ReleaseTitle[]=[];
    const genresUrl=new URL(base.url);genresUrl.pathname='/3/genre/movie/list';
    const genrePayload=await read(genresUrl);
    const genres=new Map<number,string>((genrePayload.genres||[]).map((g:{id:number;name:string})=>[g.id,g.name]));
    for(let i=0;i<movies.length;i+=6) {
      const batch=await Promise.all(movies.slice(i,i+6).map(async movie=>{
        const url=new URL(base.url);url.pathname=`/3/movie/${movie.id}/release_dates`;
        const release=brazilReleaseDate(await read(url));
        if(!release)return null;
        const ids=(movie as typeof movie&{genre_ids?:number[]}).genre_ids||[];
        return {...movie,br_release_date:release,genres:ids.flatMap(id=>{const name=genres.get(id);return name?[{id,name}]:[];})};
      }));
      for(const movie of batch)if(movie)titles.push(movie);
    }
    const sorted=upcomingOnly(titles);
    const {error}=await db.from('tmdb_releases_cache').upsert({locale,titles:JSON.parse(JSON.stringify(sorted)) as Json,updated_at:new Date().toISOString()});
    if(error)console.error('Release cache write failed');
    return {titles:sorted,error:null};
  }catch {
    return {titles:[],error:'Não foi possível carregar as estreias. Tente novamente.'};
  }
}