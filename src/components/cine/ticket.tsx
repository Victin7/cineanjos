import {useEffect,useMemo,useRef,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Share2,X} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {t,number,date} from '@/lib/cine/i18n';
import {image} from '@/lib/cine/types';
import type {StoryData} from '@/lib/cine/story';
import {StoryModal} from './story-share';
import {useActive,useCan3D,LazyTicket3D,Lazy} from './effects';

/** Golden ticket shown after saving a log; 3D when the device allows, a CSS ticket otherwise. */
export function TicketReveal({data,watchedOn,onClose}:{data:StoryData;watchedOn:string;onClose:()=>void}) {
  useTranslation();const can=useCan3D();const [share,setShare]=useState(false);const [settled,setSettled]=useState(false);
  const ref=useRef<HTMLDivElement>(null);const active=useActive(ref)&&!share;
  useEffect(()=>{const id=setTimeout(()=>setSettled(true),2000);return()=>clearTimeout(id);},[]);
  const info=useMemo(()=>({title:data.title,poster:image(data.poster_path,'w342'),date:date(watchedOn,{day:'numeric',month:'short',year:'numeric'}),rating:data.rating===null?'—':`★ ${number(data.rating,1)}`,headline:t('Registrado!')}),[data,watchedOn]);
  const label=t('Ingresso de {{title}}',{title:data.title});
  const flat=<div className="ticket-flat" role="img" aria-label={label}>{info.poster&&<img src={info.poster} alt=""/>}<div><strong>{info.headline}</strong><p>{data.title}</p><small>{info.date}</small></div><span>{info.rating}</span></div>;
  return <div ref={ref} className="ticket-reveal" data-settled={settled}>
    <p className="sr-only" role="status">{t('Registrado!')}</p>
    {can?<Lazy fallback={flat}><LazyTicket3D info={info} label={label} active={active}/></Lazy>:flat}
    <div className="flex flex-wrap justify-center gap-3 mt-4"><Button onClick={()=>setShare(true)}><Share2/>{t('Compartilhar nos Stories')}</Button><Button variant="ghost" onClick={onClose}><X/>{t('Fechar')}</Button></div>
    {share&&<StoryModal data={data} initialLayout="ticket" onClose={()=>setShare(false)}/>}
  </div>;
}
