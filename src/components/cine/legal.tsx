import type {ReactNode} from 'react';
import {Link} from '@tanstack/react-router';
export function LegalPage({title,updated,children}:{title:string;updated:string;children:ReactNode}){
  return <main className="site-width legal-page"><p className="eyebrow">CineAnjos</p><h1 className="title-display">{title}</h1><p className="legal-updated">Última atualização: {updated}</p><div className="legal-body glass-panel">{children}</div><p className="legal-foot"><Link to="/privacidade">Política de Privacidade</Link> · <Link to="/termos">Termos de Uso</Link> · <Link to="/">Voltar ao início</Link></p></main>;
}
