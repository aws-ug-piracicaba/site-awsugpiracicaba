# Site AWS User Group Piracicaba

Landing page do AWS User Group Piracicaba: história do grupo, eventos (via
Meetup), Call for Papers contínuo, redes sociais e contato.

Construído como template reaproveitável: qualquer User Group AWS pode
fazer fork, trocar os dados em `src/data/site.config.ts` e o logo em
`public/`, e ter o próprio site no ar.

Veja [SETUP.md](./SETUP.md) para instalar, configurar e publicar.

## Stack

- [Astro](https://astro.build) — build estático, roda em qualquer host.
- [Supabase](https://supabase.com) — grava as inscrições do Call for Papers
  direto do navegador, e guarda os dados do Meetup já sincronizados (free
  tier).
- Sincronização com o Meetup via GitHub Action (não depende de Meetup Pro):
  um script lê a página pública do grupo 3x ao dia e grava eventos e "sobre
  nós" no Supabase — veja o passo 5 do [SETUP.md](./SETUP.md).
- Tradução automática para o idioma do navegador do visitante e tema
  claro/escuro, sem nenhuma configuração.
