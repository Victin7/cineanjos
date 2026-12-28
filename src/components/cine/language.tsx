import {useEffect,useRef} from 'react';
import {useTranslation} from 'react-i18next';
import {useQueryClient} from '@tanstack/react-query';
import {useRouter} from '@tanstack/react-router';
import {Globe} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {DropdownMenu,DropdownMenuTrigger,DropdownMenuContent,DropdownMenuRadioGroup,DropdownMenuRadioItem} from '@/components/ui/dropdown-menu';
import {i18n,t,currentLocale} from '@/lib/cine/i18n';
import {locales,resolveLocale,type Locale} from '@/lib/cine/locale';
import {supabase} from '@/integrations/supabase/client';
import {useSession,useOwnProfile} from './session';
import {toast} from 'sonner';
const labels={'pt-BR':'Português (Brasil)',en:'English',es:'Español'};
export function LanguageSync(){const {i18n:instance}=useTranslation();const {user}=useSession();const {data:profile}=useOwnProfile();const qc=useQueryClient();const router=useRouter();const initialized=useRef(false);
useEffect(()=>{if(initialized.current)return;initialized.current=true;const stored=localStorage.getItem('cineanjos.locale');void instance.changeLanguage(resolveLocale(stored||navigator.language));},[instance]);
useEffect(()=>{if(profile?.locale)void instance.changeLanguage(profile.locale)},[profile?.locale,instance]);
useEffect(()=>{document.documentElement.lang=currentLocale();void qc.invalidateQueries({predicate:q=>['catalog','title','season','season-counts'].includes(String(q.queryKey[0]))});void router.invalidate();},[instance.language,qc,router]);
useEffect(()=>{if(user)return;const save=(lng:string)=>localStorage.setItem('cineanjos.locale',lng);instance.on('languageChanged',save);return()=>{instance.off('languageChanged',save)}},[user,instance]);return null;}
export function LanguageSelector({mobile=false}:{mobile?:boolean}){useTranslation();const {user}=useSession();const qc=useQueryClient();async function change(locale:Locale){await i18n.changeLanguage(locale);localStorage.setItem('cineanjos.locale',locale);if(user){const {error}=await supabase.from('profiles').update({locale}).eq('id',user.id);if(error)toast.error(t('Não foi possível salvar o perfil'));else await qc.invalidateQueries({queryKey:['own-profile',user.id]});}}
return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="sm" aria-label={t('Idioma')} className={mobile?'flex-col h-auto gap-1 px-1 text-[10px]':'gap-1.5 px-2'}><Globe size={mobile?20:17}/>{currentLocale()==='pt-BR'?'PT':currentLocale().toUpperCase()}</Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuRadioGroup value={currentLocale()} onValueChange={v=>{if(locales.includes(v as Locale))void change(v as Locale)}}>{locales.map(l=><DropdownMenuRadioItem key={l} value={l}>{labels[l]}</DropdownMenuRadioItem>)}</DropdownMenuRadioGroup></DropdownMenuContent></DropdownMenu>}
