import {createFileRoute} from '@tanstack/react-router';
import {metadata} from '@/lib/cine/types';
import {LegalPage} from '@/components/cine/legal';
export const Route=createFileRoute('/termos')({head:()=>metadata('Termos de Uso','Regras para usar o CineAnjos.'),component:Terms});
function Terms(){return <LegalPage title="Termos de Uso" updated="28 de dezembro de 2026">
  <h2>O serviço</h2><p>O CineAnjos é gratuito e permite registrar, avaliar e comentar filmes e séries. Ele não transmite filmes: os links de "onde assistir" levam aos serviços oficiais.</p>
  <h2>Sua conta</h2><p>Você é responsável pela sua conta e pelo que publica nela. Use dados verdadeiros e mantenha sua senha em segurança.</p>
  <h2>Boas maneiras</h2><ul><li>Marque spoilers usando a opção de spoiler.</li><li>Nada de ofensas, assédio, discurso de ódio, spam ou conteúdo ilegal.</li><li>Não publique conteúdo de terceiros sem permissão.</li></ul><p>Podemos remover conteúdo ou suspender contas que desrespeitem estas regras.</p>
  <h2>Conteúdo de terceiros</h2><p>Informações, pôsteres e imagens de filmes e séries vêm do TMDB. Este produto usa a API do TMDB, mas não é endossado ou certificado pelo TMDB. Os dados de onde assistir vêm do TMDB e do JustWatch e podem mudar.</p>
  <h2>Sem garantias</h2><p>Fazemos o possível para manter o site no ar e correto, mas ele é oferecido "como está" e pode ter falhas ou ficar indisponível.</p>
  <h2>Contato</h2><p>Dúvidas: <a href="mailto:victor.vitinho1011@gmail.com">victor.vitinho1011@gmail.com</a>. Veja também a <a href="/privacidade">Política de Privacidade</a>.</p>
</LegalPage>;}
