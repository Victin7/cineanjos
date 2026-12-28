import {useEffect,useRef,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {t,currentLocale} from '@/lib/cine/i18n';
import {catalog} from '@/lib/cine/catalog.functions';
import {pickTrailer,trailerEmbedUrl,type VideoEntry} from '@/lib/cine/motion';
import type {Title} from '@/lib/cine/types';
import logo from '@/assets/logo-static.webp';
import {useActive,useAfterLoad,useCan3D,LazyLogo3D,Lazy} from './effects';

export function HeroLogo() {
  useTranslation();const ref=useRef<HTMLDivElement>(null);const can=useCan3D();const ready=useAfterLoad();const active=useActive(ref);
  const label=t('Logo animada do CineAnjos');
  const still=<img src={logo} alt={label} width={400} height={400} className="logo-static" decoding="async"/>;
  return <div ref={ref} className="hero-logo">{can&&ready?<Lazy fallback={still}><LazyLogo3D active={active} label={label}/></Lazy>:still}</div>;
}

/** Muted looping trailer behind the desktop hero; mounted only after load, unmounted when hidden. */
export function HeroTrailer({title}:{title:Title}) {
  useTranslation();const ref=useRef<HTMLDivElement>(null);const ready=useAfterLoad();const active=useActive(ref);
  const locale=currentLocale();
  const [allowed,setAllowed]=useState(false);const [key,setKey]=useState<string|null>(null);const [shown,setShown]=useState(false);
  useEffect(()=>{const m=matchMedia('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)');setAllowed(m.matches);const f=()=>setAllowed(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f);},[]);
  useEffect(()=>{
    if(!allowed||!ready)return;let live=true;setKey(null);setShown(false);
    void catalog({data:{kind:'detail',type:title.media_type,id:title.id,locale}}).then(r=>{const d=r.titles[0] as (Title&{videos?:{results?:VideoEntry[]}})|undefined;if(live)setKey(pickTrailer(d?.videos));}).catch(()=>{});
    return()=>{live=false;};
  },[allowed,ready,title.id,title.media_type,locale]);
  useEffect(()=>{if(!active)setShown(false);},[active]);
  useEffect(()=>{if(!active||!allowed||!key)return;const id=window.setTimeout(()=>setShown(true),1800);return()=>window.clearTimeout(id);},[active,allowed,key]);
  return <div ref={ref} className="hero-trailer" data-shown={shown} aria-hidden>
    {allowed&&key&&active&&<iframe title={t('Trailer de {{title}}',{title:title.title})} src={trailerEmbedUrl(key)} allow="autoplay; encrypted-media" tabIndex={-1}/>}
  </div>;
}
