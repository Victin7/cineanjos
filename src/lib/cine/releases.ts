import {z} from 'zod';
import type {Title} from './types';

export const RELEASE_CACHE_MS = 30 * 60 * 1000;
export type ReleaseTitle = Title & {br_release_date:string};
export const reminderSchema=z.object({tmdb_id:z.number().int().positive(),remove:z.boolean(),locale:z.enum(['pt-BR','en','es']).default('pt-BR')});
export function brazilToday(now=new Date()) {
  return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
}
export function brazilReleaseDate(payload:unknown):string|null {
  const parsed=z.object({results:z.array(z.object({iso_3166_1:z.string(),release_dates:z.array(z.object({type:z.number(),release_date:z.string()}))}))}).safeParse(payload);
  if(!parsed.success)return null;
  const dates=parsed.data.results.filter(r=>r.iso_3166_1==='BR').flatMap(r=>r.release_dates);
  for(const type of [3,2]) {
    const values=dates.filter(d=>d.type===type).map(d=>d.release_date.slice(0,10)).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
    if(values[0])return values[0];
  }
  return null;
}
export function upcomingOnly(titles:ReleaseTitle[],today=brazilToday()) {
  return titles.filter(t=>t.br_release_date>=today).sort((a,b)=>a.br_release_date.localeCompare(b.br_release_date)||a.id-b.id);
}
export function daysUntil(date:string,today=brazilToday()) {
  return Math.round((Date.parse(date+'T12:00:00Z')-Date.parse(today+'T12:00:00Z'))/86400000);
}
export function monthShift(month:string,delta:number) {
  const [year=1970,m=1]=month.split('-').map(Number);
  const d=new Date(Date.UTC(year,m-1+delta,1));
  return d.toISOString().slice(0,7);
}
export function weekStart(date:string) {
  const d=new Date(date+'T12:00:00Z');
  d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));
  return d.toISOString().slice(0,10);
}
