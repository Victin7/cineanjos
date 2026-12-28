import {createFileRoute} from '@tanstack/react-router';
import {metadata} from '@/lib/cine/types';
import {LegalPage} from '@/components/cine/legal';
export const Route=createFileRoute('/privacidade')({head:()=>metadata('Política de Privacidade','Como o CineAnjos coleta, usa e protege seus dados.'),component:Privacy});
function Privacy(){return <LegalPage title="Política de Privacidade" updated="28 de dezembro de 2026">
  <h2>Quem somos</h2><p>O CineAnjos (cineanjos.vercel.app) é um site para registrar, avaliar e comentar filmes e séries, criado por Victor Sousa dos Anjos. Contato: <a href="mailto:victor.vitinho1011@gmail.com">victor.vitinho1011@gmail.com</a>.</p>
  <h2>Dados que coletamos</h2><ul><li><strong>Conta:</strong> e-mail, nome, username e, se você entrar com o Google, o nome e a foto públicos da sua conta Google. Nunca recebemos sua senha do Google.</li><li><strong>O que você publica:</strong> registros de filmes e episódios, notas, reviews, listas, comentários, reações, quem você segue e sua watchlist.</li><li><strong>Preferências:</strong> idioma e, guardados só no seu aparelho, os streamings que você marcou.</li><li><strong>Dados técnicos:</strong> registros básicos de acesso mantidos pelos nossos provedores para segurança e funcionamento.</li></ul>
  <h2>Como usamos</h2><p>Para criar e manter sua conta, mostrar seu diário e perfil, montar o feed dos seus amigos, enviar e-mails de confirmação e recuperação de senha, e lembrar você de estreias que pediu para ser avisado. Não vendemos seus dados e não usamos seus dados para publicidade.</p>
  <h2>O que é público</h2><p>Seu perfil, username, registros, reviews e listas públicas podem ser vistos por qualquer pessoa. Seu e-mail nunca é exibido.</p>
  <h2>Com quem compartilhamos</h2><p>Usamos serviços que processam dados em nosso nome: Supabase (banco de dados e login), Vercel (hospedagem), Google (login com Google, quando você escolhe) e TMDB (catálogo de filmes, sem receber dados pessoais seus).</p>
  <h2>Seus direitos (LGPD)</h2><p>Você pode acessar, corrigir ou apagar seus dados e encerrar sua conta a qualquer momento escrevendo para o e-mail acima. Ao apagar a conta, seus registros, reviews, listas e comentários são removidos.</p>
  <h2>Uso de dados do Google</h2><p>O uso de informações recebidas das APIs do Google segue a Política de Dados do Usuário dos Serviços de API do Google, incluindo os requisitos de Uso Limitado. Pedimos apenas nome, e-mail e foto de perfil, usados somente para criar e identificar sua conta no CineAnjos.</p>
  <h2>Mudanças</h2><p>Se esta política mudar, atualizaremos a data no topo desta página.</p>
</LegalPage>;}
