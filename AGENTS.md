# Notas para quem for editar o código

- Wrappers de RPC ficam em módulos `.functions.ts` (seguros para o navegador); chamadas ao TMDB e escritas privilegiadas no cache ficam em `.server.ts`, para que credenciais e clientes de servidor nunca cheguem ao bundle do navegador.
- Caches de resposta da home ficam em tabela só do servidor; detalhes de títulos ficam em `titles`.
- Montagem e normalização das requisições ao TMDB ficam num módulo puro e testado (`src/lib/cine/tmdb.ts`).
- Estreias brasileiras usam cache por idioma e regras de data puras; datas de lembrete são conferidas no servidor, nunca aceitas do cliente.
- O Stories usa canvas no navegador; texto com spoiler é removido por um helper puro e testado antes de desenhar.
- Módulos 3D são importados dinamicamente só depois que a página carrega e o aparelho é aprovado, com versões estáticas; visibilidade e "reduzir movimento" pausam a renderização.
- Banco: toda mudança de schema entra como nova migração em `supabase/migrations`.
