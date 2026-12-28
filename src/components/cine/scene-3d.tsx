// Browser-only module: loaded with dynamic import after the page is interactive. Never import statically.
import {Canvas,useFrame} from '@react-three/fiber';
import {Environment,Lightformer,Sparkles} from '@react-three/drei';
import {useEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';

const GOLD='#e0b44c';const WARM='#ffcf70';
const SPIN=0.25;const POINTER_TILT=0.35;const FOLLOW=3;

function filmTexture() {
  const c=document.createElement('canvas');c.width=1024;c.height=64;const x=c.getContext('2d');if(!x)return null;
  x.fillStyle='#120f0a';x.fillRect(0,0,1024,64);x.fillStyle=GOLD;
  for(let i=0;i<1024;i+=32){x.fillRect(i+8,6,16,10);x.fillRect(i+8,48,16,10);}
  x.fillStyle='#2a2112';for(let i=0;i<1024;i+=128)x.fillRect(i+4,20,120,24);
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;
}

function Logo({tilt}:{tilt:{current:{x:number;y:number}}}) {
  const group=useRef<THREE.Group>(null);const halo=useRef<THREE.Mesh>(null);
  const film=useMemo(filmTexture,[]);
  useFrame((state,delta)=>{
    const dt=Math.min(delta,0.05);const g=group.current;if(!g)return;
    const px=tilt.current.x||state.pointer.x;const py=tilt.current.y||state.pointer.y;
    g.rotation.y+=SPIN*dt;
    g.rotation.x+=((-py*POINTER_TILT)-g.rotation.x)*(1-Math.exp(-FOLLOW*dt));
    g.position.x+=((px*0.15)-g.position.x)*(1-Math.exp(-FOLLOW*dt));
    if(halo.current)halo.current.position.y=1.45+Math.sin(state.clock.elapsedTime*1.4)*0.06;
  });
  const gold=<meshStandardMaterial color={GOLD} metalness={0.95} roughness={0.22} envMapIntensity={1.4}/>;
  return <group ref={group}>
    <mesh rotation={[0,0,Math.PI*0.25]}><torusGeometry args={[0.9,0.26,32,96,Math.PI*1.5]}/>{gold}</mesh>
    <mesh rotation={[0.35,0,0.12]}><cylinderGeometry args={[1.22,1.22,0.32,96,1,true]}/><meshStandardMaterial map={film} metalness={0.6} roughness={0.4} side={THREE.DoubleSide}/></mesh>
    <mesh rotation={[0,0,-Math.PI/2]} position={[0.08,0,0.05]}><coneGeometry args={[0.32,0.5,3]}/>{gold}</mesh>
    <mesh ref={halo} position={[0,1.45,0]} rotation={[Math.PI/2.3,0,0]}><torusGeometry args={[0.55,0.045,16,80]}/><meshStandardMaterial color={WARM} emissive={WARM} emissiveIntensity={1.6} metalness={0.8} roughness={0.2}/></mesh>
    <Sparkles count={40} scale={[3.6,3.6,2]} size={2.4} speed={0.35} color={WARM}/>
  </group>;
}

function Lights() {
  return <><ambientLight intensity={0.25}/><directionalLight position={[3,4,5]} intensity={2.2} color="#ffe2a8"/><pointLight position={[-3,-1,2]} intensity={8} color="#ff9a3c"/>
    <Environment resolution={64}><Lightformer intensity={2.2} position={[0,4,2]} scale={[8,4,1]} color="#fff1cf"/><Lightformer intensity={1.2} position={[-4,0,1]} rotation-y={Math.PI/2} scale={[8,1,1]} color="#ffb347"/><Lightformer intensity={0.8} position={[4,-1,1]} rotation-y={-Math.PI/2} scale={[6,1,1]}/></Environment></>;
}

export default function Logo3D({active,label}:{active:boolean;label:string}) {
  const tilt=useRef({x:0,y:0});
  useEffect(()=>{
    const f=(e:DeviceOrientationEvent)=>{if(e.gamma===null||e.beta===null)return;tilt.current={x:Math.max(-1,Math.min(1,e.gamma/30)),y:Math.max(-1,Math.min(1,(e.beta-45)/30))};};
    window.addEventListener('deviceorientation',f);return()=>window.removeEventListener('deviceorientation',f);
  },[]);
  return <div className="logo-3d" role="img" aria-label={label} data-scene-ready="true">
    <Canvas frameloop={active?'always':'never'} dpr={[1,1.75]} camera={{position:[0,0.3,4.6],fov:40}} gl={{antialias:true,alpha:true,powerPreference:'low-power'}}>
      <Lights/><Logo tilt={tilt}/>
    </Canvas>
  </div>;
}

export interface TicketInfo {title:string;poster:string|undefined;date:string;rating:string;headline:string}

function useTicketTexture(info:TicketInfo) {
  const tex=useMemo(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return {c,t};},[]);
  useEffect(()=>{
    let live=true;const {c,t}=tex;const x=c.getContext('2d');if(!x)return;
    const draw=(img?:HTMLImageElement)=>{
      const g=x.createLinearGradient(0,0,1024,512);g.addColorStop(0,'#f3cf6d');g.addColorStop(.5,'#c8932f');g.addColorStop(1,'#f0c55e');
      x.fillStyle=g;x.fillRect(0,0,1024,512);x.fillStyle='#16120c';x.fillRect(24,24,976,464);
      if(img){x.save();x.beginPath();x.roundRect(52,52,272,408,10);x.clip();const s=Math.max(272/img.width,408/img.height);x.drawImage(img,52+(272-img.width*s)/2,52+(408-img.height*s)/2,img.width*s,img.height*s);x.restore();}
      x.setLineDash([10,10]);x.strokeStyle='#c8932f';x.lineWidth=3;x.beginPath();x.moveTo(760,40);x.lineTo(760,472);x.stroke();x.setLineDash([]);
      x.fillStyle='#f3cf6d';x.font='800 54px Manrope, sans-serif';x.fillText(info.headline,360,120);
      x.fillStyle='#f4efe4';x.font='700 40px Manrope, sans-serif';const words=info.title.split(' ');let line='',y=200;
      for(const w of words){if(x.measureText(line+' '+w).width>380&&line){x.fillText(line,360,y);y+=48;line=w;if(y>300)break;}else line=line?line+' '+w:w;}
      if(y<=300)x.fillText(line,360,y);
      x.font='400 30px "DM Sans", sans-serif';x.fillStyle='#bdb5a4';x.fillText(info.date,360,400);
      x.fillStyle='#f3cf6d';x.font='800 64px Manrope, sans-serif';x.textAlign='center';x.fillText(info.rating,880,270);x.font='600 24px "DM Sans", sans-serif';x.fillText('CineAnjos',880,330);x.textAlign='left';
      t.needsUpdate=true;
    };
    draw();
    if(info.poster){const img=new Image();img.crossOrigin='anonymous';img.onload=()=>{if(live)draw(img);};img.src=info.poster;}
    return()=>{live=false;};
  },[tex,info]);
  useEffect(()=>()=>tex.t.dispose(),[tex]);
  return tex.t;
}

function Ticket({info}:{info:TicketInfo}) {
  const ref=useRef<THREE.Group>(null);const map=useTicketTexture(info);const start=useRef<number|null>(null);
  useFrame(state=>{
    const g=ref.current;if(!g)return;const now=state.clock.elapsedTime;if(start.current===null)start.current=now;
    const p=Math.min(1,(now-start.current)/2);const ease=1-Math.pow(1-p,3);
    // One full turn during the ~2s reveal, then a gentle sway.
    g.rotation.y=(1-ease)*Math.PI*2+Math.sin(now*0.9)*0.18*ease;g.rotation.x=Math.sin(now*0.7)*0.06;
    g.scale.setScalar(0.6+0.4*ease);
  });
  return <group ref={ref}>
    <mesh><boxGeometry args={[3.2,1.6,0.06]}/><meshStandardMaterial attach="material-0" color="#c8932f" metalness={0.9} roughness={0.3}/><meshStandardMaterial attach="material-1" color="#c8932f" metalness={0.9} roughness={0.3}/><meshStandardMaterial attach="material-2" color="#c8932f" metalness={0.9} roughness={0.3}/><meshStandardMaterial attach="material-3" color="#c8932f" metalness={0.9} roughness={0.3}/><meshStandardMaterial attach="material-4" map={map} metalness={0.35} roughness={0.45}/><meshStandardMaterial attach="material-5" color="#e0b44c" metalness={0.95} roughness={0.2}/></mesh>
    <Sparkles count={24} scale={[4,2.4,1]} size={2} speed={0.5} color={WARM}/>
  </group>;
}

export function Ticket3D({info,label,active}:{info:TicketInfo;label:string;active:boolean}) {
  return <div className="ticket-3d" role="img" aria-label={label}>
    <Canvas frameloop={active?'always':'never'} dpr={[1,1.75]} camera={{position:[0,0,3.6],fov:45}} gl={{antialias:true,alpha:true,powerPreference:'low-power'}}><Lights/><Ticket info={info}/></Canvas>
  </div>;
}
