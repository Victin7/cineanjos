import {lazy,Suspense,useEffect,useRef,useState,type ReactNode,type RefObject} from 'react';
import {canRun3D,tiltFromPointer} from '@/lib/cine/motion';

/** null until measured on the client; never touches browser APIs during SSR. */
export function useCan3D() {
  const [ok,setOk]=useState<boolean|null>(null);
  const ready=useAfterLoad();
  const reduced=useReducedMotion();
  useEffect(()=>{
    if(!ready||reduced){setOk(false);return;}
    let webgl=false;
    try{const c=document.createElement('canvas');const gl=c.getContext('webgl2')||c.getContext('webgl');webgl=!!gl;gl?.getExtension('WEBGL_lose_context')?.loseContext();}catch{webgl=false;}
    const nav=navigator as Navigator&{deviceMemory?:number};
    setOk(canRun3D({...(nav.hardwareConcurrency?{cores:nav.hardwareConcurrency}:{}),...(nav.deviceMemory!==undefined?{memoryGb:nav.deviceMemory}:{}),webgl,reducedMotion:reduced}));
  },[ready,reduced]);
  return ok;
}
export function useReducedMotion() {
  const [r,setR]=useState(false);
  useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce)');setR(m.matches);const f=()=>setR(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f);},[]);
  return r;
}
/** True while the element is on screen and the tab is visible. */
export function useActive(ref:RefObject<Element|null>) {
  const [inView,setInView]=useState(false);const [visible,setVisible]=useState(true);
  useEffect(()=>{
    const el=ref.current;if(!el)return;
    const io=new IntersectionObserver(([e])=>setInView(!!e?.isIntersecting));io.observe(el);
    const v=()=>setVisible(document.visibilityState==='visible');v();document.addEventListener('visibilitychange',v);
    return()=>{io.disconnect();document.removeEventListener('visibilitychange',v);};
  },[ref]);
  return inView&&visible;
}
/** Waits until the page has finished loading (and is idle) before mounting heavy extras. */
export function useAfterLoad() {
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    let idle=0;let timer:ReturnType<typeof globalThis.setTimeout>|undefined;
    const go=()=>{if('requestIdleCallback' in window)idle=window.requestIdleCallback(()=>setReady(true),{timeout:2500});else timer=globalThis.setTimeout(()=>setReady(true),600);};
    if(document.readyState==='complete')go();else window.addEventListener('load',go,{once:true});
    return()=>{window.removeEventListener('load',go);globalThis.clearTimeout(timer);if(idle&&'cancelIdleCallback' in window)window.cancelIdleCallback(idle);};
  },[]);
  return ready;
}

/** 3D tilt with moving golden glare on fine pointers; a light press on touch. */
export function TiltCard({children,className=''}:{children:ReactNode;className?:string}) {
  const ref=useRef<HTMLDivElement>(null);const frame=useRef(0);
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
  const reset=()=>{const el=ref.current;if(!el)return;el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg');el.dataset['tilting']='false';};
  return <div ref={ref} className={`tilt-card ${className}`}
    onPointerMove={e=>{
      if(e.pointerType!=='mouse')return;
      const el=ref.current;if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const r=el.getBoundingClientRect();const v=tiltFromPointer(e.clientX-r.left,e.clientY-r.top,r.width,r.height);
      cancelAnimationFrame(frame.current);
      frame.current=requestAnimationFrame(()=>{el.style.setProperty('--rx',`${v.rx}deg`);el.style.setProperty('--ry',`${v.ry}deg`);el.style.setProperty('--gx',`${v.gx}%`);el.style.setProperty('--gy',`${v.gy}%`);el.dataset['tilting']='true';});
    }}
    onPointerLeave={()=>{cancelAnimationFrame(frame.current);reset();}}>
    {children}<span className="tilt-glare" aria-hidden/>
  </div>;
}

const Scenes=lazy(()=>import('./scene-3d'));
const TicketScene=lazy(()=>import('./scene-3d').then(m=>({default:m.Ticket3D})));
export {Scenes as LazyLogo3D,TicketScene as LazyTicket3D};
export function Lazy({children,fallback}:{children:ReactNode;fallback:ReactNode}){return <Suspense fallback={fallback}>{children}</Suspense>;}
