import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {fetchReleases} from './releases.server';
import {fetchCatalog} from './catalog.server';
import {brazilToday,reminderSchema} from './releases';
const localeSchema=z.object({locale:z.enum(['pt-BR','en','es']).default('pt-BR')});
export const releases=createServerFn({method:'GET'}).inputValidator((v:z.input<typeof localeSchema>)=>localeSchema.parse(v)).handler(({data})=>fetchReleases(data.locale,process.env['TMDB_API_KEY']));
export const reminderIds=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const {data,error}=await context.supabase.from('release_reminders').select('tmdb_id,release_date').eq('user_id',context.userId);
  if(error)throw new Error('Não foi possível carregar os lembretes.');
  return data;
});
export const setReminder=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:z.input<typeof reminderSchema>)=>reminderSchema.parse(v)).handler(async({data,context})=>{
  if(data.remove) {
    const {error}=await context.supabase.from('release_reminders').delete().eq('user_id',context.userId).eq('tmdb_id',data.tmdb_id);
    if(error)throw new Error('Não foi possível salvar o lembrete.');
  }else {
    const catalog=await fetchCatalog({kind:'detail',type:'movie',id:data.tmdb_id,locale:data.locale},process.env['TMDB_API_KEY']);
    const date=catalog.titles[0]?.br_release_date;
    if(!date||date<=brazilToday())throw new Error('Este filme não tem uma estreia futura no Brasil.');
    const {error}=await context.supabase.from('release_reminders').upsert({user_id:context.userId,tmdb_id:data.tmdb_id,release_date:date},{onConflict:'user_id,tmdb_id'});
    if(error)throw new Error('Não foi possível salvar o lembrete.');
  }
  return {ok:true};
});
export const myReminders=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:z.input<typeof localeSchema>)=>localeSchema.parse(v)).handler(async({data,context})=>{
  const {data:rows,error}=await context.supabase.from('release_reminders').select('*').eq('user_id',context.userId).order('release_date');
  if(error)throw new Error('Não foi possível carregar os lembretes.');
  return Promise.all(rows.map(async row=>{
    const result=await fetchCatalog({kind:'detail',type:'movie',id:row.tmdb_id,locale:data.locale},process.env['TMDB_API_KEY']);
    return {...row,title:result.titles[0]||null};
  }));
});