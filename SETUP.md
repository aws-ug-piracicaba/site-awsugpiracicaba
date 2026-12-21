# Setup

Site estático (Astro). Builda para HTML/CSS/JS puro — sobe em qualquer
hospedagem: FTP tradicional, Vercel, Netlify, Cloudflare Pages, GitHub Pages.

## 1. Instalar e rodar localmente

```bash
npm install
cp .env.example .env
npm run dev
```

Abre em `http://localhost:4321`.

## 2. Trocar os dados do seu grupo

Edite `src/data/site.config.ts`: nome do grupo, história, redes sociais,
e-mail de contato e o `urlname` do seu grupo no Meetup.

Troque o logo em `public/logo.svg` (e `public/favicon.svg`) pelo logo real
do seu User Group.

## 3. Call for Papers (Supabase — grátis)

O formulário salva direto no Supabase, sem precisar de backend.

1. Crie um projeto grátis em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode o conteúdo de `supabase/schema.sql`.
3. Em **Settings → API**, copie a **Project URL** e a **anon public key**.
4. Cole no `.env`:
   ```
   PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   PUBLIC_SUPABASE_ANON_KEY=ey...
   ```

Sem isso configurado, o formulário continua no ar mas mostra erro ao
enviar — configure antes de divulgar o site.

## 4. Eventos e "Quem somos" vindos do Meetup (sem precisar de Pro)

Não usamos a API oficial do Meetup (ela exige assinatura Pro). Em vez
disso, um script lê a página pública do grupo, extrai a descrição e os
eventos, e grava no Supabase — o site lê essa tabela direto do navegador,
sempre com o dado mais recente, sem precisar rebuildar.

1. No SQL Editor do Supabase, confirme que rodou `supabase/schema.sql`
   inteiro (ele também cria a tabela `group_content`, usada aqui).
2. Pegue a **service role key** do seu projeto Supabase (Settings → API —
   é diferente da anon key, e nunca deve ir para o `.env` público nem para
   o navegador).
3. No GitHub, vá em **Settings → Secrets and variables → Actions** do
   repositório e crie dois secrets:
   ```
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=ey...
   ```
4. O workflow `.github/workflows/sync-meetup.yml` já roda 3x por dia
   automaticamente. Para rodar na hora (sem esperar o cron), vá na aba
   **Actions** do repositório → "Sync Meetup data" → **Run workflow**.
5. Para testar localmente: `SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... MEETUP_URLNAME=seu-grupo node scripts/sync-meetup.mjs`.

Se o grupo mudar de urlname no Meetup, atualize `meetup.urlname` em
`src/data/site.config.ts` — o workflow usa esse mesmo valor por padrão
(ou defina a variável `MEETUP_URLNAME` no workflow para outro grupo).

Se o Meetup mudar a estrutura interna da página, o script falha (sem
sobrescrever o cache) e a aba Actions mostra o erro — é só reportar/ajustar
o parser em `scripts/sync-meetup.mjs`.

Se um dia o grupo tiver Meetup Pro, dá pra trocar este script por uma
chamada à API GraphQL oficial — o destino (tabela `group_content` no
Supabase) continua o mesmo, só muda como ela é preenchida.

## 5. Deploy

Build de produção:

```bash
npm run build
```

Gera a pasta `dist/` com arquivos estáticos prontos.

- **Hospedagem tradicional (ex.: King Host)**: suba o conteúdo de `dist/`
  por FTP/cPanel.
- **Vercel / Netlify / Cloudflare Pages**: conecte o repositório, comando
  de build `npm run build`, pasta de saída `dist`. Configure as variáveis
  de ambiente do passo 3 (e 4, se usar) no painel da hospedagem.
- **GitHub Pages**: publique o conteúdo de `dist/` numa branch `gh-pages`
  ou via Actions.

## Forkando para outro User Group

Esse repositório foi feito para ser copiado. Dê fork, siga os passos 1 a 5
com os dados do seu grupo, e você tem um site no ar.
