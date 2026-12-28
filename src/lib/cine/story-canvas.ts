import {image} from './types';
import QRCode from 'qrcode';
import {storyExcerpt,STORY_WIDTH,STORY_HEIGHT,SITE_HOST,reviewLink,type StoryData} from './story';
/** Draws a scannable QR code that opens the review on the site. */
function drawQr(ctx:CanvasRenderingContext2D,text:string,x:number,y:number,size:number,fg:string){
  const qr=QRCode.create(text,{errorCorrectionLevel:'M'});const n=qr.modules.size;const pad=14;const cell=(size-pad*2)/n;
  ctx.fillStyle='#ffffff';ctx.beginPath();ctx.roundRect(x,y,size,size,18);ctx.fill();ctx.fillStyle=fg;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.modules.get(r,c))ctx.fillRect(x+pad+c*cell,y+pad+r*cell,Math.ceil(cell),Math.ceil(cell));
}

async function loadImage(url:string|undefined):Promise<HTMLImageElement|null> {
  if(!url)return null;
  return new Promise(resolve=>{
    const img=new Image();img.crossOrigin='anonymous';
    const timer=setTimeout(()=>resolve(null),15000);
    img.onload=()=>{clearTimeout(timer);resolve(img);};img.onerror=()=>{clearTimeout(timer);resolve(null);};img.src=url;
  });
}
function cover(ctx:CanvasRenderingContext2D,img:HTMLImageElement,x:number,y:number,w:number,h:number) {
  const scale=Math.max(w/img.width,h/img.height);const sw=w/scale,sh=h/scale;
  ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h);
}
function lines(ctx:CanvasRenderingContext2D,text:string,maxWidth:number,maxLines:number) {
  const result:string[]=[];let line='';
  for(const word of text.split(' ')) {
    const value=line?line+' '+word:word;
    if(ctx.measureText(value).width<=maxWidth){line=value;continue;}
    if(line)result.push(line);line=word;
    // Split single oversized words without changing font size.
    while(ctx.measureText(line).width>maxWidth){let fit='';for(const ch of line){if(ctx.measureText(fit+ch).width>maxWidth)break;fit+=ch;}if(!fit)break;result.push(fit);line=line.slice(fit.length);}
  }
  if(line)result.push(line);
  const limited=result.slice(0,maxLines);
  if(result.length>maxLines){let last=limited[maxLines-1]||'';while(ctx.measureText(last+'…').width>maxWidth)last=last.slice(0,-1);limited[maxLines-1]=last+'…';}
  return limited;
}
export type StoryLayout='classic'|'ticket';
export async function renderStory(data:StoryData,layout:StoryLayout='classic'):Promise<Blob> {
  await document.fonts.ready;
  const canvas=document.createElement('canvas');canvas.width=STORY_WIDTH;canvas.height=STORY_HEIGHT;
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Não foi possível gerar a imagem.');
  const css=getComputedStyle(document.documentElement);
  const background=css.getPropertyValue('--background').trim(),foreground=css.getPropertyValue('--foreground').trim(),gold=css.getPropertyValue('--primary').trim(),muted=css.getPropertyValue('--muted-foreground').trim();
  const [poster,backdrop,avatar]=await Promise.all([loadImage(image(data.poster_path,'w780')),loadImage(image(data.backdrop_path,'w1280')),loadImage(data.avatar||undefined)]);
  // A missing poster must be visible as a recoverable error, not silently exported.
  if(data.poster_path&&!poster)throw new Error('Não foi possível carregar o pôster. Tente novamente.');
  ctx.fillStyle=background;ctx.fillRect(0,0,STORY_WIDTH,STORY_HEIGHT);
  if(backdrop){ctx.save();ctx.filter='blur(28px)';cover(ctx,backdrop,-40,-40,1160,2000);ctx.restore();ctx.globalAlpha=.86;ctx.fillStyle=background;ctx.fillRect(0,0,1080,1920);ctx.globalAlpha=1;}
  ctx.textAlign='center';ctx.font='800 50px Sora, Manrope';ctx.fillStyle=foreground;ctx.fillText('CineAnjos',540,130);
  ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(653,69,23,8,-.25,0,Math.PI*2);ctx.stroke();
  if(layout==='ticket'){
    // Golden ticket frame matching the 3D ticket shown after logging.
    const g=ctx.createLinearGradient(90,170,990,1620);g.addColorStop(0,gold);g.addColorStop(.5,css.getPropertyValue('--gold-deep').trim()||gold);g.addColorStop(1,gold);
    ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(90,170,900,1440,36);ctx.fill();
    ctx.globalCompositeOperation='destination-out';for(const y of [990]){ctx.beginPath();ctx.arc(90,y,44,0,Math.PI*2);ctx.arc(990,y,44,0,Math.PI*2);ctx.fill();}ctx.globalCompositeOperation='source-over';
    ctx.fillStyle=background;ctx.beginPath();ctx.roundRect(120,200,840,1380,24);ctx.fill();
    ctx.setLineDash([16,14]);ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(150,990);ctx.lineTo(930,990);ctx.stroke();ctx.setLineDash([]);
  }
  if(poster){ctx.save();ctx.beginPath();ctx.roundRect(290,layout==='ticket'?240:195,500,layout==='ticket'?710:750,12);ctx.clip();cover(ctx,poster,290,layout==='ticket'?240:195,500,layout==='ticket'?710:750);ctx.restore();}
  ctx.fillStyle=foreground;ctx.font='800 52px Manrope';
  const titleLines=lines(ctx,data.title,910,3);titleLines.forEach((line,i)=>ctx.fillText(line,540,1030+i*66));
  let y=1030+titleLines.length*66;
  ctx.font='400 29px "DM Sans"';ctx.fillStyle=muted;ctx.fillText(String(data.year||''),540,y);y+=70;
  if(data.rating!==null){
    const start=540-160;ctx.lineWidth=3;
    for(let i=0;i<5;i++){
      const x=start+i*80;const draw=()=>{ctx.beginPath();for(let j=0;j<10;j++){const angle=-Math.PI/2+j*Math.PI/5,r=j%2===0?28:12;const px=x+Math.cos(angle)*r,py=y+Math.sin(angle)*r;if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.closePath();};
      draw();ctx.strokeStyle=gold;ctx.stroke();const fill=Math.max(0,Math.min(1,data.rating-i));if(fill){ctx.save();ctx.beginPath();ctx.rect(x-30,y-30,60*fill,60);ctx.clip();draw();ctx.fillStyle=gold;ctx.fill();ctx.restore();}
    }
    y+=80;
  }
  if(data.liked){ctx.fillStyle=css.getPropertyValue('--destructive').trim();ctx.font='50px sans-serif';ctx.fillText('♥',540,y);y+=70;}
  const excerpt=storyExcerpt(data.review_text,data.has_spoiler);
  if(excerpt){ctx.fillStyle=foreground;ctx.font='400 34px "DM Sans"';lines(ctx,excerpt,880,5).forEach((line,i)=>ctx.fillText(line,540,y+i*49));}
  const avatarY=1680;
  if(avatar){ctx.save();ctx.beginPath();ctx.arc(540,avatarY,44,0,Math.PI*2);ctx.clip();cover(ctx,avatar,496,avatarY-44,88,88);ctx.restore();}
  else{ctx.beginPath();ctx.arc(540,avatarY,44,0,Math.PI*2);ctx.fillStyle=gold;ctx.fill();ctx.fillStyle=background;ctx.font='700 38px Manrope';ctx.fillText(data.username.slice(0,1).toUpperCase(),540,avatarY+13);}
  ctx.fillStyle=foreground;ctx.font='600 32px "DM Sans"';ctx.fillText('@'+data.username,540,1770);
  // Link bar + QR: in Instagram the link sticker is what makes it tappable; the QR works anywhere.
  ctx.fillStyle=gold;ctx.font='600 26px "DM Sans"';ctx.fillText('↗ '+SITE_HOST,540,1850);
  try{drawQr(ctx,reviewLink(data.username,data.logId),878,1648,150,'#0a1222');ctx.fillStyle=muted;ctx.font='500 20px "DM Sans"';ctx.fillText('Leia a review',953,1830);}catch{/* QR is optional */}
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Não foi possível gerar a imagem.')),'image/png'));
}