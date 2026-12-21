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

## 4. Eventos do Meetup (opcional — exige Meetup Pro)

A API do Meetup só funciona para quem tem assinatura Pro. Sem isso, a
seção de eventos mostra um aviso simpático e o site funciona normalmente.

Se você tem Pro:

1. No painel do Meetup Pro, crie um app OAuth2 e gere um **access token**.
2. Cole no `.env`:
   ```
   MEETUP_ACCESS_TOKEN=...
   ```
3. Rebuilde o site (`npm run build`) para os eventos aparecerem — essa
   busca acontece na hora do build, não em tempo real, então rebuilde de
   vez em quando (manualmente, ou configure seu host para rebuildar
   periodicamente) para manter a agenda atualizada.

Com isso configurado, a seção "Quem somos" também passa a usar
automaticamente o texto de **"Sobre nós"** cadastrado no seu grupo do
Meetup, em vez do texto fixo em `site.config.ts`.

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
