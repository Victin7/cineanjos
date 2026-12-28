import {useEffect,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Share2,Download,Link as LinkIcon,X,RefreshCw,Check,Instagram} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {toast} from 'sonner';
import {t,errorText} from '@/lib/cine/i18n';
import {reviewLink,type StoryData} from '@/lib/cine/story';
import {renderStory,type StoryLayout} from '@/lib/cine/story-canvas';

export function ShareStoryButton({data}:{data:StoryData}) {
  useTranslation();const [open,setOpen]=useState(false);
  return <><Button variant="outline" onClick={()=>setOpen(true)}><Share2/>{t('Compartilhar')}</Button>{open&&<StoryModal data={data} onClose={()=>setOpen(false)}/>}</>;
}
export function StoryModal({data,onClose,initialLayout='classic'}:{data:StoryData;onClose:()=>void;initialLayout?:StoryLayout}) {
  useTranslation();const [layout,setLayout]=useState<StoryLayout>(initialLayout);const [blob,setBlob]=useState<Blob|null>(null);const [url,setUrl]=useState<string|null>(null);const [error,setError]=useState('');const [retry,setRetry]=useState(0);const [shareable,setShareable]=useState(false);const [copied,setCopied]=useState(false);
  const link=reviewLink(data.username,data.logId);
  const copyLink=async()=>{try{await navigator.clipboard.writeText(link);setCopied(true);return true;}catch{return false;}};
  useEffect(()=>{
    let live=true;let objectUrl:string|undefined;setError('');setBlob(null);setUrl(null);
    void renderStory(data,layout).then(result=>{
      if(!live)return;objectUrl=URL.createObjectURL(result);setBlob(result);setUrl(objectUrl);
      const file=new File([result],'cineanjos-story.png',{type:'image/png'});
      setShareable(window.matchMedia('(pointer: coarse)').matches&&!!navigator.canShare?.({files:[file]}));
    }).catch(e=>{if(live)setError(errorText(e instanceof Error?e.message:'Não foi possível gerar a imagem.'));});
    return()=>{live=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[data,retry,layout]);
  return <div className="modal-overlay"><div className="modal story-modal" role="dialog" aria-modal="true" aria-label={t('Compartilhar nos Stories')}><div className="flex items-center justify-between mb-4"><h2 className="font-bold">{t('Compartilhar nos Stories')}</h2><Button size="icon" variant="ghost" aria-label={t('Fechar')} onClick={onClose}><X/></Button></div>
    <div className="tab-bar mb-4" role="group" aria-label={t('Layout do Story')}>{(['classic','ticket'] as const).map(l=><Button key={l} size="sm" variant="ghost" data-active={layout===l} aria-pressed={layout===l} onClick={()=>setLayout(l)}>{l==='classic'?t('Clássico'):t('Ingresso')}</Button>)}</div>
    {error?<div role="alert" className="py-8"><p>{error}</p><Button className="mt-4" onClick={()=>setRetry(r=>r+1)}><RefreshCw/>{t('Tentar novamente')}</Button></div>:url?<img className="story-preview" src={url} alt={t('Prévia do Story')}/>:<div className="story-preview grid place-items-center bg-secondary" role="status">{t('Gerando imagem…')}</div>}
    <div className="flex flex-wrap gap-3 mt-5">
      {shareable&&<Button className="btn-glow" disabled={!blob} onClick={async()=>{if(!blob)return;const ok=await copyLink();if(ok)toast.success(t('Link da review copiado! No Instagram, use a figurinha Link e cole.'));try{await navigator.share({files:[new File([blob],'cineanjos-story.png',{type:'image/png'})]});}catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))toast.error(t('Não foi possível compartilhar. Baixe a imagem.'));}}}><Instagram/>{t('Postar no Stories')}</Button>}
      <Button variant={shareable?'outline':'default'} disabled={!url} onClick={()=>{if(!url)return;void copyLink();const a=document.createElement('a');a.href=url;a.download='cineanjos-story.png';a.click();}}><Download/>{t('Baixar imagem')}</Button>
      <Button variant="outline" onClick={async()=>{if(await copyLink())toast.success(t('Link copiado'));else toast.error(t('Não foi possível copiar o link.'));}}>{copied?<Check/>:<LinkIcon/>}{copied?t('Link copiado'):t('Copiar link da review')}</Button>
    </div>
    <ol className="story-steps"><li><b>1</b>{t('Toque em "Postar no Stories" e escolha o Instagram. O link da review já vai junto na área de transferência.')}</li><li><b>2</b>{t('No Story, toque na figurinha (☺) e escolha "Link".')}</li><li><b>3</b>{t('Cole o link e posicione a figurinha. Quem tocar nela abre sua review no CineAnjos.')}</li></ol>
    <p className="text-[11px] text-muted-foreground mt-2">{t('O Instagram só deixa o Story clicável pela figurinha Link. A imagem também tem um QR code que abre a review.')}</p>
  </div></div>;
}