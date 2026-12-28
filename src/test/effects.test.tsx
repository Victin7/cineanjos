import {act,renderHook,waitFor,cleanup} from '@testing-library/react';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {useActive,useCan3D} from '@/components/cine/effects';

afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});

describe('visual animation lifecycle',()=>{
  it('switches to static when reduced motion is enabled after load',async()=>{
    let reduce=false;
    const listeners=new Set<()=>void>();
    vi.stubGlobal('matchMedia',()=>({get matches(){return reduce;},addEventListener:(_event:string,fn:()=>void)=>listeners.add(fn),removeEventListener:(_event:string,fn:()=>void)=>listeners.delete(fn)}));
    vi.spyOn(document,'readyState','get').mockReturnValue('complete');
    vi.spyOn(navigator,'hardwareConcurrency','get').mockReturnValue(8);
    vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue({getExtension:()=>null} as unknown as WebGLRenderingContext);
    vi.stubGlobal('requestIdleCallback',(cb:()=>void)=>{queueMicrotask(cb);return 1;});
    vi.stubGlobal('cancelIdleCallback',vi.fn());
    const {result}=renderHook(()=>useCan3D());
    await waitFor(()=>expect(result.current).toBe(true));
    act(()=>{reduce=true;listeners.forEach(fn=>fn());});
    await waitFor(()=>expect(result.current).toBe(false));
  });

  it('pauses when the element leaves the screen or the tab becomes hidden',()=>{
    let intersect:((entries:{isIntersecting:boolean}[])=>void)|undefined;
    vi.stubGlobal('IntersectionObserver',class {constructor(cb:(entries:{isIntersecting:boolean}[])=>void){intersect=cb;}observe(){}disconnect(){}});
    let visibility:DocumentVisibilityState='visible';
    vi.spyOn(document,'visibilityState','get').mockImplementation(()=>visibility);
    const ref={current:document.createElement('div')};
    const {result}=renderHook(()=>useActive(ref));
    act(()=>intersect?.([{isIntersecting:true}]));
    expect(result.current).toBe(true);
    act(()=>{visibility='hidden';document.dispatchEvent(new Event('visibilitychange'));});
    expect(result.current).toBe(false);
    act(()=>{visibility='visible';document.dispatchEvent(new Event('visibilitychange'));});
    expect(result.current).toBe(true);
    act(()=>intersect?.([{isIntersecting:false}]));
    expect(result.current).toBe(false);
  });
});