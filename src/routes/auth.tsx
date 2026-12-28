import {createFileRoute} from '@tanstack/react-router';
import {z} from 'zod';
import {t} from '@/lib/cine/i18n';
import {metadata} from '@/lib/cine/types';
import {AuthForm} from '@/components/cine/auth-form';
export const Route=createFileRoute('/auth')({
  validateSearch:z.object({modo:z.enum(['entrar','criar','nova-senha']).optional()}),
  head:()=>metadata(t('Entrar ou criar conta'),t('Entre no CineAnjos e comece seu diário de filmes e séries.')),
  component:AuthPage,
});
function AuthPage(){const {modo}=Route.useSearch();return <AuthForm initialMode={modo==='criar'?'signup':modo==='nova-senha'?'reset':'login'}/>;}
