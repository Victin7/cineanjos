<p align="center">
  <img src="docs/cineanjos-logo.png" alt="CineAnjos" width="260" />
</p>

# 🎬 CineAnjos

> Avalie, registre e descubra filmes e séries, dos lançamentos no cinema aos catálogos dos streamings, junto com a sua plateia.

**CineAnjos** é uma plataforma social de avaliação de filmes e séries, no estilo do Letterboxd, pensada para o público brasileiro. O nome une *cinema* ao sobrenome do autor e faz um aceno a Los Angeles, a "cidade dos anjos", casa de Hollywood.

🌐 **No ar:** [cineanjos.vercel.app](https://cineanjos.vercel.app)

> 🚧 **Status:** Fases 1 a 4 concluídas · próxima: Fase 5 (tempo real)

---

## 💡 A ideia

O Letterboxd é ótimo para filmes, mas deixa lacunas que o CineAnjos quer preencher:

- **Séries de verdade**: avaliação por episódio, com gráfico da temporada mostrando onde a série cresceu ou caiu.
- **Feito para o Brasil**: o que está em cartaz nos cinemas daqui, o que estreia em breve e em quais streamings brasileiros cada título está disponível.
- **Em três idiomas**: português, inglês e espanhol, inclusive no conteúdo do catálogo.
- **Visual de cinema**: backdrops em tela cheia, logo e ingresso em 3D, pôsteres com efeito holográfico.

---

## ✨ Funcionalidades

| Fase | Tema | Status |
|---|---|---|
| 1 | Base (MVP) | ✅ Concluída |
| 2 | Séries e social | ✅ Concluída |
| 3 | Idiomas, estreias e compartilhamento | ✅ Concluída |
| 4 | Design cinematográfico e 3D | ✅ Concluída |
| 5 | Tempo real | ⏭️ Próxima |
| 6 | Descoberta e assistente com IA | 📋 Planejada |
| 7 | Engajamento | 📋 Planejada |
| 8 | Negócio | 📋 Planejada |

### Fase 1 — Base (MVP) · ✅
- Cadastro e login com username único
- Busca unificada de filmes e séries
- Catálogo real via **TMDB API**, com cache no banco
- Página do título com sinopse, elenco, gêneros e **onde assistir no Brasil** (streaming, aluguel e compra)
- Home com **Em cartaz nos cinemas**, **Em alta esta semana** e **Séries populares**
- Registro de títulos: nota de 0,5 a 5 estrelas, curtida, data, rewatch e review
- **Diário**, **Watchlist** e perfil público em `/u/username` com **Top 4 favoritos**
- **Spoiler shield**: reviews com spoiler ficam borradas até você ter assistido

### Fase 2 — Séries e social · ✅
- Temporadas e episódios com nota, comentário e "marcar temporada como assistida"
- **Gráfico da temporada** com melhor e pior episódio, e progresso pessoal da série
- Seguir pessoas, busca de pessoas e **feed de atividades**
- Reações rápidas (😭 🔥 💤 🤯 ❤️)
- **Listas personalizadas** (públicas/privadas, ranqueadas, reordenáveis)
- Comentários com respostas em reviews e listas
- Página própria e compartilhável para cada review

### Fase 3 — Idiomas, estreias e compartilhamento · ✅
- **Seletor de idioma**: Português (Brasil), English e Español, na interface e no conteúdo do TMDB
- Sinopses sem tradução no TMDB são traduzidas por IA e salvas em cache, com o selo "Traduzido automaticamente"
- **"Em breve nos cinemas"** na home e **calendário de estreias** (`/estreias`) por mês, com filtro por gênero
- **"Me avise"**: lembretes de estreia com contagem regressiva
- **Compartilhar nos Stories**: card vertical (1080×1920) com pôster, nota, trecho da review, @ do usuário e logo, em dois layouts (Clássico e Ingresso)

### Fase 4 — Design cinematográfico e 3D · ✅
- Backdrops em tela cheia, faixas de letterbox, granulado de película e brilho dourado de holofote
- Trailer sem som no destaque da home (desktop)
- **Pôsteres com inclinação 3D** e reflexo dourado
- **Logo 3D animada** no destaque da home (Three.js / React Three Fiber)
- **Ingresso dourado 3D** ao registrar um filme
- 3D carregado sob demanda, versão estática em aparelhos fracos e respeito ao "reduzir movimento"
- **Visual Neon Noir** (dez/2026): cabeçalho de vidro que encolhe ao rolar, destaque em carrossel com deslize no celular, trilhos de pôsteres arrastáveis, **Top 10 da semana** com números gigantes, seções que surgem ao rolar
- **Tema Azul Futurista** (dez/2026): fundo azul-marinho com grade sutil, azul elétrico e ciano no lugar do dourado, cantos de HUD e brilho neon
- **Feito para o celular**: barra de navegação flutuante com busca no centro, janelas que sobem de baixo (bottom sheet), reações com explosão de partículas e vibração leve

### Fase 6 (parte 1) — Descoberta inspirada nos melhores · ✅
- **Onde assistir no Brasil** em destaque na página do título (streaming primeiro, aluguel e compra depois)
- **Meus streamings**: escolha o que você assina; o CineAnjos destaca "Disponível no seu Netflix" e monta a fileira **Nos seus streamings** (inspirado no JustWatch)
- **Registro com um toque**: botão + central no celular e "Registrar" no topo do computador, com busca instantânea (inspirado no Letterboxd)
- **Prévia ao segurar o pôster** (ou botão ⓘ no computador): sinopse, notas, onde assistir e ações sem sair da lista (inspirado na Netflix)
- **Escolha do dia**: um título bem avaliado por dia, igual para todos, com "por que ver" (inspirado no MUBI)
- **Continuar assistindo**: suas séries em andamento com o último episódio visto (para quem ficou sem o TV Time)
- **Em cartaz de verdade**: só filmes lançados nos cinemas do Brasil nas últimas 5 semanas (sem relançamentos de clássicos)
- **Top 10 filmes no Brasil** e **Top 10 séries no Brasil**: o que está em alta na Netflix, Prime, Disney+, HBO Max, Globoplay, Apple TV e Paramount+
- **Stories que levam ao site**: QR code na imagem, link da review copiado automaticamente e passo a passo da figurinha Link do Instagram
- **Login com Google** ou e-mail, numa tela nova com parede de pôsteres, username verificado ao vivo, medidor de força da senha e "esqueci minha senha"; páginas de Privacidade e Termos de Uso

### Fase 5 — Tempo real
- Feed ao vivo
- **Termômetro de estreia**: gráfico ao vivo da nota média nas primeiras 48h
- **Watch party de série**: amigos avaliam episódios juntos, em tempo real
- **Sessão em grupo**: marque quem foi ao cinema com você e todos recebem o registro

### Fase 6 — Descoberta e assistente com IA
- **Assistente de indicações**: chat que recomenda com base no seu diário, gosto e streamings assinados, validando cada sugestão no TMDB
- **"O que assisto hoje?"** por streaming assinado, duração e humor, com sorteio
- Alertas: "chegou no streaming um título da sua watchlist" e "estreou no cinema"
- **Compatibilidade de gosto** (% de match entre usuários)

### Fase 7 — Engajamento
- Badges, desafios e metas anuais
- Clubes temáticos com filme da semana
- **Retrospectiva anual** compartilhável
- Importação de dados do Letterboxd (CSV)

### Fase 8 — Negócio
- Plano Pro (estatísticas avançadas, temas de perfil, sem anúncios)
- Afiliados de ingressos e streaming

---

## 🛠️ Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| Framework | TanStack Start (SSR + server functions), TanStack Router e Query |
| 3D | Three.js, React Three Fiber, Drei |
| Idiomas | i18next / react-i18next (pt-BR, en, es) + `Intl` |
| Banco e auth | Supabase (PostgreSQL, Auth, Storage, RLS) |
| Catálogo | [TMDB API](https://www.themoviedb.org/) (`pt-BR`/`en-US`/`es-ES`, região `BR`) |
| IA (tradução) | Vercel AI Gateway (AI SDK) |
| Hospedagem | Vercel (build com Nitro) |
| Testes | Vitest + Testing Library |

---

## 🗄️ Banco de dados

As migrações ficam em [`supabase/migrations`](supabase/migrations). Todas as tabelas têm **Row Level Security**: leitura pública de perfis e conteúdo público, escrita apenas pelo próprio usuário, e listas privadas visíveis só para o dono.

| Grupo | Tabelas |
|---|---|
| Usuários | `profiles` |
| Catálogo (cache TMDB) | `titles`, `tmdb_catalog_cache`, `tmdb_season_cache`, `tmdb_releases_cache`, `tmdb_translation_cache` |
| Registros | `logs`, `episode_logs`, `watchlist`, `favorites`, `release_reminders` |
| Social | `follows`, `lists`, `list_items`, `comments`, `reactions`, `social_likes`, `activity_events` |

A chave do TMDB fica apenas no servidor: as chamadas passam por server functions do TanStack Start.

---

## 🚀 Rodando localmente

```bash
git clone https://github.com/Victin7/cineanjos.git
cd cineanjos
npm install
cp .env.example .env   # preencha Supabase e TMDB
npm run dev            # http://localhost:3000
```

Outros comandos: `npm test`, `npm run typecheck`, `npm run build`.

---

## 🧭 Decisões e limitações conhecidas

- **Horários de cinema**: não há API pública gratuita no Brasil. O app mostra o que está em cartaz e as estreias (via TMDB); horários e salas dependem de parceria futura.
- **Datas de estreia**: vêm do TMDB e, para o Brasil, às vezes chegam incompletas ou com atraso.
- **IA**: só traduz texto do catálogo (nunca reviews e comentários dos usuários) e guarda o resultado em cache.
- **Stories**: um site não consegue postar direto no Instagram. O card é enviado pelo menu de compartilhamento do celular, e o adesivo de link é adicionado pelo próprio usuário.

---

## 🙏 Créditos

Dados de filmes e séries fornecidos pelo **[TMDB](https://www.themoviedb.org/)**. Disponibilidade em streaming via **JustWatch**, através do TMDB.
*Este produto usa a API do TMDB, mas não é endossado ou certificado pelo TMDB.*

---

## 👤 Autor

**Victor Anjos**, estudante de Análise e Desenvolvimento de Sistemas e desenvolvedor full-stack.

- GitHub: [@Victin7](https://github.com/Victin7)
- LinkedIn: [victor-s-anjos](https://www.linkedin.com/in/victor-s-anjos)
- E-mail: victor.vitinho1011@gmail.com
