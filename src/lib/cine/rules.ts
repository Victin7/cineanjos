import { z } from 'zod';
export const mediaSchema=z.enum(['movie','tv']);
export const ratingSchema=z.number().min(.5).max(5).multipleOf(.5).nullable();
export const logSchema=z.object({tmdb_id:z.number().int().positive(),media_type:mediaSchema,rating:ratingSchema,liked:z.boolean(),watched_on:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>!Number.isNaN(Date.parse(v))),is_rewatch:z.boolean(),review_text:z.string().max(10000).nullable(),has_spoiler:z.boolean()});
export const favoriteSchema=z.object({tmdb_id:z.number().int().positive(),media_type:z.literal('movie'),position:z.number().int().min(1).max(4)});
export function shieldSpoiler(hasSpoiler:boolean,hasWatched:boolean,revealed=false){return hasSpoiler&&!hasWatched&&!revealed}
export function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
