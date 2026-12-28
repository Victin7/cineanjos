import {createClient} from '@supabase/supabase-js';
import type {Database} from '@/integrations/supabase/types';
export function publicDb(){const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_PUBLISHABLE_KEY'];if(!url||!key)throw new Error('Comunidade indisponível. Tente novamente.');return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(i,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_'))h.delete('Authorization');h.set('apikey',key);return fetch(i,{...init,headers:h})}}});}
export function checked<T>(r:{data:T|null;error:unknown}):T{if(r.error)throw new Error('Não foi possível carregar a comunidade. Tente novamente.');return r.data as T;}
