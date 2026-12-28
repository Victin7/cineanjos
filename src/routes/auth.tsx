import {useTranslation} from 'react-i18next';import {t,number,date,errorText} from '@/lib/cine/i18n';
import {createFileRoute} from '@tanstack/react-router';import {metadata} from '@/lib/cine/types';import {AuthForm} from '@/components/cine/auth-form';
export const Route=createFileRoute('/auth')({head:()=>metadata(t("Entrar ou criar conta"),t("Entre no CineAnjos e comece seu diário de filmes e séries.")),component:()=> <AuthForm/>});
