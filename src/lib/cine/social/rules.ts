import {z} from 'zod';
import {ratingSchema} from '../rules';
export const emojis=['😭','🔥','💤','🤯','❤️'] as const;
export const episodeSchema=z.object({tmdb_show_id:z.number().int().positive(),season_number:z.number().int().min(0),episode_number:z.number().int().positive(),rating:ratingSchema,watched_on:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),comment:z.string().trim().max(1000).nullable(),has_spoiler:z.boolean()});
export const listSchema=z.object({id:z.string().uuid().optional(),title:z.string().trim().min(1).max(120),description:z.string().max(2000),is_public:z.boolean(),is_ranked:z.boolean()});
export const commentSchema=z.object({id:z.string().uuid().optional(),target_type:z.enum(['log','list']),target_id:z.string().uuid(),parent_id:z.string().uuid().nullable(),body:z.string().trim().min(1).max(3000),has_spoiler:z.boolean()});
export function seasonStats(logs:{episode_number:number;rating:number|null}[]){const rated=logs.filter(l=>l.rating!==null);const grouped=new Map<number,number[]>();for(const l of rated){const group=grouped.get(l.episode_number)||[];group.push(Number(l.rating));grouped.set(l.episode_number,group)}const averages=[...grouped].map(([episode,r])=>({episode,average:r.reduce((a,b)=>a+b,0)/r.length,count:r.length}));const values=averages.map(a=>a.average);return {averages,average:rated.length?rated.reduce((a,b)=>a+Number(b.rating),0)/rated.length:null,best:averages.filter(a=>a.average===Math.max(...values)).map(a=>a.episode),worst:averages.filter(a=>a.average===Math.min(...values)).map(a=>a.episode)};}
export function canFollow(me:string,other:string){return me!==other}
export function canReply(parent:{parent_id:string|null}){return parent.parent_id===null}
export function missingEpisodes(all:number[],existing:number[]){return all.filter(n=>!existing.includes(n))}
