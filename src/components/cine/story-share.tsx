import {useEffect,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Share2,Download,Link as LinkIcon,X,RefreshCw} from 'lucide-react';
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
  useTranslation();const [layout,setLayout]=useState<StoryLayout>(initialLayout);const [blob,setBlob]=useState<Blob|null>(null);const [url,setUrl]=useState<string|null>(null);const [error,setError]=useState('');const [retry,setRetry]=useState(0);const [shareable,setShareable]=useState(false);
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
      {shareable&&<Button disabled={!blob} onClick={async()=>{if(!blob)return;try{await navigator.share({files:[new File([blob],'cineanjos-story.png',{type:'image/png'})]});}catch(e){if(!(e instanceof DOMException&&e.name==='AbortError'))toast.error(t('Não foi possível compartilhar. Baixe a imagem.'));}}}><Share2/>{t('Compartilhar')}</Button>}
      <Button variant={shareable?'outline':'default'} disabled={!url} onClick={()=>{if(!url)return;const a=document.createElement('a');a.href=url;a.download='cineanjos-story.png';a.click();}}><Download/>{t('Baixar imagem')}</Button>
      <Button variant="outline" onClick={async()=>{try{await navigator.clipboard.writeText(reviewLink(data.username,data.logId));toast.success(t('Link copiado'));}catch{toast.error(t('Não foi possível copiar o link.'));}}}><LinkIcon/>{t('Copiar link da review')}</Button>
    </div>
  </div></div>;
}