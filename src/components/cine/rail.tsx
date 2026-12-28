import {useRef,useState,useEffect,type ReactNode} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import {useTranslation} from 'react-i18next';
import {t} from '@/lib/cine/i18n';
/** Horizontal, swipeable poster rail with snap scrolling and desktop arrows. */
export function Rail({children,ranked=false}:{children:ReactNode;ranked?:boolean}) {
  useTranslation();const ref=useRef<HTMLDivElement>(null);const [edge,setEdge]=useState({start:true,end:false});
  const update=()=>{const el=ref.current;if(!el)return;setEdge({start:el.scrollLeft<8,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-8});};
  useEffect(()=>{update();const el=ref.current;if(!el)return;const ro=new ResizeObserver(update);ro.observe(el);return()=>ro.disconnect();},[]);
  const go=(dir:number)=>{const el=ref.current;if(el)el.scrollBy({left:dir*el.clientWidth*.85,behavior:'smooth'});};
  return <div className="rail-shell" data-start={edge.start} data-end={edge.end}>
    <button type="button" className="rail-arrow rail-prev" aria-label={t('Anteriores')} onClick={()=>go(-1)} disabled={edge.start}><ChevronLeft/></button>
    <div ref={ref} className={`rail ${ranked?'rail-ranked':''}`} onScroll={update}>{children}</div>
    <button type="button" className="rail-arrow rail-next" aria-label={t('Próximos')} onClick={()=>go(1)} disabled={edge.end}><ChevronRight/></button>
  </div>;
}
