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
  direto do navegador (free tier).
- [Meetup GraphQL API](https://www.meetup.com/api/guide) — eventos buscados
  em build time (opcional, requer Meetup Pro).
