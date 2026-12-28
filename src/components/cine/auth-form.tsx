import {useEffect,useState,type FormEvent} from 'react';
import {createPortal} from 'react-dom';
import {useTranslation} from 'react-i18next';
import {useNavigate} from '@tanstack/react-router';
import {useQuery} from '@tanstack/react-query';
import {X,ArrowRight,Mail,Eye,EyeOff,Check,Loader2,AtSign,LockKeyhole,UserRound,KeyRound} from 'lucide-react';
import {t,errorText,currentLocale} from '@/lib/cine/i18n';
import {Button} from '@/components/ui/button';
import {supabase} from '@/integrations/supabase/client';
import {catalog} from '@/lib/cine/catalog.functions';
import {image} from '@/lib/cine/types';
import logo from '@/assets/logo-static.webp';
import {haptic} from './effects';

type Mode='login'|'signup'|'forgot'|'reset';
const USER_RE=/^[a-z0-9_]{3,24}$/;
export function passwordScore(p:string){let s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(/[A-Z]/.test(p)&&/[a-z]/.test(p))s++;if(/\d/.test(p))s++;if(/[^A-Za-z0-9]/.test(p))s++;return Math.min(4,s);}

function GoogleIcon(){return <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>;}

/** Poster wall behind the full-page login: this week's trending posters, slowly drifting. */
function PosterWall(){
  const {data}=useQuery({queryKey:['catalog','home-wall',currentLocale()],queryFn:()=>catalog({data:{kind:'home',section:'trending',locale:currentLocale()}}),staleTime:3600000});
  const posters=(data?.titles||[]).filter(x=>x.poster_path).slice(0,18);
  if(!posters.length)return <div className="auth-wall" aria-hidden/>;
  const cols=[0,1,2,3,4].map(c=>Array.from({length:8},(_,i)=>posters[(i+c*3)%posters.length]!));
  return <div className="auth-wall" aria-hidden>{cols.map((col,c)=><div key={c} className="auth-wall-col" style={{animationDuration:`${50+c*7}s`,animationDirection:c%2?'reverse':'normal'}}>{[...col,...col].map((p,i)=><img key={i} src={image(p.poster_path,'w342')} alt="" decoding="async"/>)}</div>)}</div>;
}

export function AuthForm({modal=false,onClose,initialMode='login'}:{modal?:boolean;onClose?:()=>void;initialMode?:Mode}){
  useTranslation();const navigate=useNavigate();
  const [mode,setMode]=useState<Mode>(initialMode);const [pending,setPending]=useState<null|'email'|'google'>(null);
  const [message,setMessage]=useState<{kind:'error'|'ok';text:string}|null>(null);
  const [show,setShow]=useState(false);const [password,setPassword]=useState('');const [username,setUsername]=useState('');const [userState,setUserState]=useState<'idle'|'checking'|'free'|'taken'|'invalid'>('idle');
  useEffect(()=>{setMessage(null);},[mode]);
  useEffect(()=>{if(mode!=='signup')return;const u=username.toLowerCase().trim();if(!u){setUserState('idle');return;}if(!USER_RE.test(u)){setUserState('invalid');return;}setUserState('checking');const id=window.setTimeout(async()=>{const {data}=await supabase.from('profiles').select('id').eq('username',u).maybeSingle();setUserState(data?'taken':'free');},350);return()=>window.clearTimeout(id);},[username,mode]);
  useEffect(()=>{if(!modal)return;const f=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose?.();};window.addEventListener('keydown',f);document.body.style.overflow='hidden';return()=>{window.removeEventListener('keydown',f);document.body.style.overflow='';};},[modal,onClose]);

  const done=async()=>{onClose?.();if(!modal)await navigate({to:'/'});};
  async function google(){haptic();setPending('google');setMessage(null);
    const back=modal?window.location.href:window.location.origin+'/';
    const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:back,queryParams:{prompt:'select_account'}}});
    if(error){setPending(null);setMessage({kind:'error',text:t('Não foi possível entrar com o Google agora. Tente de novo ou use seu e-mail.')});}
  }
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setPending('email');setMessage(null);const f=new FormData(e.currentTarget);const email=String(f.get('email')||'').trim();
    try{
      if(mode==='forgot'){const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/auth?modo=nova-senha`});if(error)throw new Error(t('Não foi possível enviar o link. Confira o e-mail e tente de novo.'));setMessage({kind:'ok',text:t('Pronto! Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha.')});return;}
      if(mode==='reset'){if(password.length<8)throw new Error(t('A senha precisa ter pelo menos 8 caracteres.'));const {error}=await supabase.auth.updateUser({password});if(error)throw new Error(t('Não foi possível salvar a nova senha. Abra o link do e-mail de novo.'));setMessage({kind:'ok',text:t('Senha atualizada! Você já está conectado.')});window.setTimeout(()=>void done(),900);return;}
      if(mode==='signup'){const u=username.toLowerCase().trim();if(!USER_RE.test(u))throw new Error(t('Use de 3 a 24 letras, números ou sublinhados no username.'));if(userState==='taken')throw new Error(t('Esse username já está em uso.'));
        const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin,data:{username:u,display_name:String(f.get('name')||'').trim()||u}}});
        if(error)throw new Error(error.message.includes('registered')?t('Esse e-mail já tem conta. Entre ou use "Esqueci minha senha".'):t('Não foi possível criar sua conta. Verifique os dados ou tente outro username.'));
        if(!data.session){setMessage({kind:'ok',text:t('Quase lá! Enviamos um link para {{email}}. Abra para confirmar a conta.',{email})});return;}
        await done();return;}
      const {error}=await supabase.auth.signInWithPassword({email,password});
      if(error)throw new Error(error.message.toLowerCase().includes('confirm')?t('Confirme seu e-mail antes de entrar. Procure o link na sua caixa de entrada.'):t('E-mail ou senha incorretos.'));
      await done();
    }catch(err){haptic(30);setMessage({kind:'error',text:err instanceof Error?errorText(err.message):t('Não foi possível entrar.')});}
    finally{setPending(null);}
  }
  const score=passwordScore(password);const scoreLabel=[t('Muito fraca'),t('Fraca'),t('Razoável'),t('Boa'),t('Forte')][score];
  const titles:Record<Mode,[string,string]>={login:[t('Bom ter você de volta.'),t('Entre para continuar seu diário de cinema.')],signup:[t('Seu próximo capítulo começa aqui.'),t('Crie sua conta grátis em menos de um minuto.')],forgot:[t('Esqueceu a senha?'),t('Acontece nas melhores sessões. Mandamos um link para você criar outra.')],reset:[t('Crie uma nova senha'),t('Escolha uma senha que você não use em outros sites.')]};

  const card=<div className={`auth-card ${modal?'modal':''}`} role={modal?'dialog':undefined} aria-modal={modal||undefined} aria-label={titles[mode][0]} onClick={e=>e.stopPropagation()}>
    {onClose&&<button type="button" className="auth-close" aria-label={t('Fechar login')} onClick={onClose}><X size={18}/></button>}
    <img src={logo} alt="" width={64} height={64} className="auth-logo"/>
    {(mode==='login'||mode==='signup')&&<div className="auth-tabs" role="tablist" data-mode={mode}><span className="auth-tab-pill" aria-hidden/><button type="button" role="tab" aria-selected={mode==='login'} onClick={()=>setMode('login')}>{t('Entrar')}</button><button type="button" role="tab" aria-selected={mode==='signup'} onClick={()=>setMode('signup')}>{t('Criar conta')}</button></div>}
    <h1 className="auth-title" key={mode}>{titles[mode][0]}</h1><p className="auth-sub">{titles[mode][1]}</p>
    {(mode==='login'||mode==='signup')&&<><button type="button" className="google-btn" onClick={google} disabled={!!pending}>{pending==='google'?<Loader2 size={20} className="animate-spin"/>:<GoogleIcon/>}<span>{mode==='signup'?t('Criar conta com Google'):t('Continuar com Google')}</span></button>
      <div className="auth-divider"><span>{t('ou com e-mail')}</span></div></>}
    <form className="auth-form" onSubmit={submit} noValidate={false}>
      {mode==='signup'&&<><label className="field"><span>{t('Seu nome')}</span><div className="field-box"><UserRound size={17}/><input name="name" maxLength={80} placeholder={t('Como quer ser chamado')} autoComplete="name"/></div></label>
        <label className="field"><span>{t('Username')}</span><div className="field-box" data-state={userState}><AtSign size={17}/><input name="username" required minLength={3} maxLength={24} value={username} onChange={e=>setUsername(e.target.value.toLowerCase().replace(/\s/g,'_'))} placeholder={t('seu_nome')} autoComplete="username" autoCapitalize="none" spellCheck={false}/>{userState==='checking'&&<Loader2 size={16} className="animate-spin"/>}{userState==='free'&&<Check size={16} className="text-[oklch(.8_.17_150)]"/>}</div>
          <small className="field-hint" data-state={userState}>{userState==='taken'?t('Esse username já está em uso.'):userState==='invalid'?t('Use de 3 a 24 letras, números ou sublinhados.'):userState==='free'?t('Disponível! Seu perfil será cineanjos.vercel.app/u/{{u}}',{u:username}):t('É assim que seus amigos vão te encontrar.')}</small></label></>}
      {mode!=='reset'&&<label className="field"><span>{t('E-mail')}</span><div className="field-box"><Mail size={17}/><input type="email" name="email" required maxLength={255} placeholder={t('voce@exemplo.com')} autoComplete="email" inputMode="email"/></div></label>}
      {mode!=='forgot'&&<label className="field"><span className="flex justify-between">{mode==='reset'?t('Nova senha'):t('Senha')}{mode==='login'&&<button type="button" className="field-link" onClick={()=>setMode('forgot')}>{t('Esqueci minha senha')}</button>}</span>
        <div className="field-box"><LockKeyhole size={17}/><input type={show?'text':'password'} name="password" required minLength={mode==='login'?1:8} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='login'?'••••••••':t('Pelo menos 8 caracteres')} autoComplete={mode==='login'?'current-password':'new-password'}/><button type="button" className="field-eye" aria-label={show?t('Esconder senha'):t('Mostrar senha')} onClick={()=>setShow(!show)}>{show?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>
        {(mode==='signup'||mode==='reset')&&password&&<div className="pw-meter" data-score={score}><span><i/><i/><i/><i/></span><small>{scoreLabel}</small></div>}</label>}
      {message&&<p role={message.kind==='error'?'alert':'status'} className={`auth-msg is-${message.kind}`}>{message.kind==='ok'?<Check size={17}/>:<KeyRound size={17}/>}{message.text}</p>}
      <Button type="submit" size="lg" className="btn-glow w-full" disabled={!!pending||(mode==='signup'&&userState==='taken')}>{pending==='email'?<Loader2 className="animate-spin"/>:null}{mode==='signup'?t('Criar minha conta'):mode==='forgot'?t('Enviar link'):mode==='reset'?t('Salvar nova senha'):t('Entrar')}{!pending&&<ArrowRight/>}</Button>
    </form>
    {mode==='forgot'&&<button type="button" className="auth-back" onClick={()=>setMode('login')}>{t('Voltar para o login')}</button>}
    {(mode==='signup'||mode==='login')&&<p className="auth-legal">{t('Ao continuar, você concorda com os')} <a href="/termos">{t('Termos de Uso')}</a> {t('e a')} <a href="/privacidade">{t('Política de Privacidade')}</a>.</p>}
  </div>;

  if(modal)return createPortal(<div className="modal-overlay auth-overlay" onClick={onClose}>{card}</div>,document.body);
  return <main className="auth-page"><PosterWall/><div className="auth-page-copy"><p className="eyebrow">CineAnjos</p><h2 className="title-display">{t('Cada filme, uma história. A sua também.')}</h2><p>{t('Registre o que você assiste, descubra onde assistir e veja o que seus amigos estão vendo.')}</p></div>{card}</main>;
}
