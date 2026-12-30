# Setup

Este repositório é um template: landing page de um AWS User Group (história,
eventos do Meetup, Call for Papers contínuo, redes sociais e contato), pronta
para outro grupo copiar e colocar no ar com o mínimo de esforço manual.

É um site estático (Astro) — builda para HTML/CSS/JS puro e sobe em qualquer
hospedagem: FTP tradicional (ex.: King Host), Vercel, Netlify, Cloudflare
Pages, GitHub Pages. Só o que precisa de servidor (pasta `api/`, passo 9)
depende da Vercel. Tudo que tem custo (Supabase, GitHub Actions, Vercel) roda
no free tier.

O que já vem pronto, sem nenhuma configuração:

- **Tema claro/escuro** com ícone no topo (claro é o padrão).
- **Tradução automática** para o idioma do navegador do visitante (widget do
  Google, roda sozinho, sem botão nem banner visível).
- Ícones de Instagram, LinkedIn e e-mail na seção de contato.

O que precisa dos *seus* dados (coberto passo a passo abaixo): nome do grupo,
história, redes sociais, e-mail, logo, e as integrações com Supabase e
Meetup.

## Use o Claude para fazer a maior parte disso por você

Esse README foi escrito para ser seguido por um agente (Claude Code, ou o
Claude dentro deste mesmo repositório) com acesso ao projeto. Ele consegue
editar os arquivos, rodar os scripts e fazer os commits — só as etapas que
exigem clicar em painéis de terceiros (criar conta no Supabase/Vercel, por
exemplo) dependem de você. Cada seção abaixo está marcada:

- 🤖 **Claude faz** — você só precisa fornecer a informação pedida.
- 👤 **Só você faz** — ação em um painel de terceiro; depois volte e cole o
  resultado para o Claude continuar.

Prompt sugerido para colar na primeira mensagem de uma sessão nova:

> Dei fork neste repositório (site AWS User Group) para o nosso grupo,
> **[nome do seu User Group]**, em **[sua cidade/UF]**. Nosso grupo no Meetup é
> **[URL do grupo no Meetup]**. Siga o SETUP.md deste projeto e me guie por
> todas as etapas: as que você consegue fazer sozinho (editar arquivos, rodar
> scripts, commitar), faça; nas que dependem de mim (criar conta em algum
> serviço, colar uma chave), me diga exatamente o que fazer e espere eu
> responder antes de seguir. Vou te mandar o logo do grupo em seguida.

## 1. 🤖 Instalar e rodar localmente

```bash
npm install
cp .env.example .env
npm run dev
```

Abre em `http://localhost:4321`.

## 2. 🤖 Dados do grupo

Em `src/data/group.js` ficam o nome, os e-mails e o endereço do site, porque o
servidor também usa:

- `contactEmail` — e-mail público, mostrado no site.
- `mailingAccount` — conta de Gmail do grupo: envia o Mailing e recebe a cópia
  das propostas.
- `url` — endereço público, usado nos links que saem por e-mail.

O resto fica em `src/data/site.config.ts`:

```ts
export const site = {
  shortName: 'AWS UG <Cidade>',
  tagline: '...',
  description: '...',       // <title>, meta description, compartilhamento
  history: ['...', '...'],  // parágrafos; só aparecem se o Meetup (passo 4)
                             // ainda não tiver "sobre nós" sincronizado
  social: { instagram: '...', linkedin: '...' },
  meetup: {
    urlname: '...',    // a parte final da URL do grupo no Meetup
    groupUrl: '...',   // URL completa do grupo
    titlePrefix: '...', // começo repetido nos títulos dos eventos, se houver ('' = nenhum)
  },
} as const;
```

## 3. 🤖 Logo e favicon

Precisa de duas coisas, a partir da arte do seu grupo:

- `public/logo.png` — a logo completa (como aparece no cabeçalho do site).
- `public/favicon.png` — um recorte **circular**, só do símbolo/ícone da
  marca, sem texto (texto fica ilegível no tamanho de favicon).

Mande para o Claude o arquivo de logo em PNG (resolução maior possível). Dois
scripts já prontos cuidam do resto (precisam de `pip install pillow numpy
scipy`, uso único, não entra no site publicado):

```bash
# 1) remove o fundo da página (mantém caixas/brancos que são parte do
#    desenho da própria logo, só tira o fundo que toca a borda da imagem):
python3 scripts/process-logo.py caminho/para/logo-original.png public/logo.png

# 2) gera o favicon circular a partir só do símbolo (sem o texto do nome
#    da cidade) — o Claude abre a imagem, identifica visualmente o
#    retângulo do símbolo e passa as coordenadas em --crop:
python3 scripts/make-favicon.py public/logo.png public/favicon.png \
  --crop LEFT TOP RIGHT BOTTOM
```

Depois de gerar, rode `npm run dev` e confira nos dois temas (claro e
escuro) que a logo não tem nenhuma faixa branca sobrando ao redor — se tiver,
ajuste `--threshold` do primeiro script (baixe o valor se sobrou fundo, suba
se cortou parte da arte). Confira também se o texto da logo continua
legível no tema escuro (sem a página branca atrás, só lê bem se a própria
arte já tiver contraste — texto escuro solto, sem nenhum fundo próprio,
some; se acontecer, peça pra quem é dono da marca uma versão com uma caixa
de fundo sólida atrás do texto, em vez de recriar isso aqui).

## 4. 👤🤖 Call for Papers (Supabase — grátis)

O formulário grava direto no Supabase, sem backend próprio.

1. 👤 Crie um projeto grátis em [supabase.com](https://supabase.com).
2. 👤 No **SQL Editor** do projeto, cole e rode o conteúdo de
   `supabase/schema.sql` deste repositório.
3. 👤 Copie a **Project URL** e a **anon public key** (ou, na notação nova do
   Supabase, a **publishable key**, `sb_publishable_...`) e cole aqui no
   chat — essas duas são seguras para compartilhar, não são segredo. Ficam em
   **Settings → API**; se o painel não mostrar essa página (Supabase mudou
   essa tela algumas vezes), procure por **Project Settings → Data API** ou
   **Integrations → Data API**.
4. 🤖 Claude coloca essas duas em `.env` (local) e te diz exatamente quais
   variáveis configurar na hospedagem (passo 7):
   ```
   PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   PUBLIC_SUPABASE_ANON_KEY=ey...
   ```

Sem isso, o formulário continua no ar mas mostra erro ao enviar — configure
antes de divulgar o site.

## 5. 👤🤖 Eventos e "Quem somos" vindos do Meetup (sem precisar de Pro)

Não é usada a API oficial do Meetup (exige assinatura Pro). Em vez disso, um
script lê a página pública do grupo, extrai a descrição e os eventos, e grava
no Supabase — o site lê essa tabela direto do navegador, sempre com o dado
mais recente, sem precisar rebuildar.

1. Confirme que o passo 4.2 rodou `supabase/schema.sql` inteiro (ele também
   cria a tabela `group_content`, usada aqui).
2. 👤 Pegue a **service role key** (ou, na notação nova, a **secret key**,
   `sb_secret_...`) na mesma tela do passo 4.3 — é diferente da
   anon/publishable key, e **nunca** deve ir para o `.env` público nem para
   o navegador; cole-a direto no GitHub no próximo passo, não aqui no chat.
3. 👤 No GitHub, em **Settings → Secrets and variables → Actions** do
   repositório, crie dois secrets:
   ```
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=ey...
   ```
4. 🤖/👤 O workflow `.github/workflows/sync-meetup.yml` já roda 3x por dia
   sozinho. Para rodar na hora (sem esperar o cron): aba **Actions** do
   repositório → "Sync Meetup data" → **Run workflow** (ou peça ao Claude
   para disparar via `gh api .../dispatches`, se ele tiver acesso ao repo).
5. Para testar localmente:
   ```bash
   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... MEETUP_URLNAME=seu-grupo node scripts/sync-meetup.mjs
   ```

O topo da página usa os mesmos dados: um carrossel com até 3 eventos em
aberto ou, sem nenhum, um banner com os últimos encontros. O que é "em aberto"
é decidido na hora da visita (evento que já começou sai sozinho), sem esperar
a próxima sincronização.

Se o grupo mudar de urlname no Meetup, atualize `meetup.urlname` em
`src/data/site.config.ts` — o workflow usa esse mesmo valor por padrão (ou
defina a variável `MEETUP_URLNAME` no workflow para outro grupo).

Se o Meetup mudar a estrutura interna da página, o script falha **sem
sobrescrever o cache** (os dados antigos continuam no ar) e a aba Actions
mostra o erro — é só reportar/ajustar o parser em `scripts/sync-meetup.mjs`.

Se um dia o grupo tiver Meetup Pro, dá para trocar este script por uma
chamada à API GraphQL oficial — o destino (tabela `group_content` no
Supabase) continua o mesmo, só muda como ela é preenchida.

## 6. 🤖 Tema e tradução automática — nada a configurar

- O toggle de tema (claro/escuro) no cabeçalho já funciona, com claro como
  padrão; a escolha do visitante fica salva no navegador dele.
- O site se traduz sozinho para o idioma do navegador de quem visita
  (widget público do Google, sem custo e sem precisar de chave): um
  visitante com o navegador em inglês vê o site em inglês, automaticamente,
  sem clicar em nada. Conteúdo carregado depois (eventos, "quem somos" vindo
  do Meetup) é re-traduzido assim que aparece na tela.
- Para desativar manualmente em um navegador específico (ex.: teste), rode
  no console: `localStorage.setItem('ug-translate-lang', 'off')` e recarregue.

## 7. 👤 Deploy

🤖 Build de produção:

```bash
npm run build
```

Gera a pasta `dist/` com arquivos estáticos prontos.

- **Vercel / Netlify / Cloudflare Pages (recomendado, mais simples)**: 👤
  conecte o repositório pelo painel, comando de build `npm run build`, pasta
  de saída `dist`. 👤 Configure lá as variáveis de ambiente do passo 4
  (`PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`) — **variáveis novas só
  valem a partir do próximo build**, então depois de adicioná-las, dispare um
  redeploy manual.
- **Hospedagem tradicional (ex.: King Host)**: 👤 suba o conteúdo de `dist/`
  por FTP/cPanel. Como não há variáveis de ambiente de servidor aqui, as
  `PUBLIC_*` do passo 4 precisam estar no `.env` **antes** de rodar
  `npm run build` localmente (elas são embutidas no HTML/JS gerado).
- **GitHub Pages**: 👤 publique o conteúdo de `dist/` numa branch `gh-pages`
  ou via Actions.

## 8. 👤🤖 Painel administrativo (`/admin`) — opcional

Uma área interna, separada do site público, para a liderança do grupo gerir
o dia a dia sem precisar abrir o Supabase direto. Só quem tem login
consegue ver, e cada pessoa vê só os menus do perfil dela — não existe
cadastro público. Vai sendo construída por
etapas; hoje tem:

- **Palestrantes** — lista as propostas do Call for Papers, filtra por
  status (pendente/aprovado/rejeitado), e deixa aprovar, rejeitar ou anotar
  cada uma, sem precisar do Supabase.
- **Eventos** — cadastra eventos de outras redes (Sympla, Eventbrite,
  Instagram, etc.) que não vêm do Meetup. Eles aparecem misturados com os
  eventos sincronizados do Meetup na seção pública "Eventos no Meetup",
  ordenados pela data, com uma etiqueta indicando a origem quando não é o
  Meetup. Os eventos do Meetup continuam só de leitura aqui — eles são
  sobrescritos a cada sync automático, então editá-los aqui não faria
  diferença.
- **Mailing** — lista os candidatos do Call for Papers e os inscritos na
  newsletter do site, deixa selecionar destinatários dos dois grupos e
  escrever assunto/mensagem. Envia direto, se o passo 10 estiver feito, ou
  abre o Gmail (conta em `mailingAccount`, no `group.js`) numa nova aba já
  preenchido, com os destinatários em cópia oculta, pra revisar e enviar
  manualmente. Só alcança quem já deu o e-mail diretamente (CfP ou newsletter) — o Meetup
  não expõe e-mail de membro nenhum.
- **Campanhas** — fora do menu por enquanto (`src/data/panel-menus.ts`); a
  tela e os dados continuam existindo. É o cadastro de campanhas de
  crescimento (nome, tipo de meta "Pessoas" ou "Eventos", valor atual, meta,
  data início e fim). As que estiverem dentro do período aparecem como
  "ativas", com progresso, no Dashboard.
- **Dashboard** — tela inicial do painel (pra onde o login leva). Mostra as
  campanhas ativas no momento (se houver alguma cadastrada em Campanhas), o
  total atual de membros do grupo no Meetup e um gráfico da evolução desse
  total ao longo do tempo, capturado automaticamente 1x por dia desde que
  esta versão entrou no ar (não existe histórico retroativo — o Meetup não
  expõe isso sem conta Pro). É uma aproximação do total acumulado, não o
  detalhe fino de quem entrou e quem saiu.
- **Usuários** — só para Administrador: cadastra pessoas, escolhe o perfil,
  libera e retira o acesso.
- **Perfil** — clicando no próprio nome/e-mail no rodapé do menu lateral,
  abre `/admin/perfil`: nome de exibição e avatar (aparecem no menu),
  troca de senha. O e-mail de login é só leitura.

Para habilitar:

1. 👤 Confirme que já rodou `supabase/schema.sql` **de novo** depois desta
   versão do repositório (ele adiciona as colunas de status e as políticas
   de acesso autenticado — é seguro rodar quantas vezes precisar).
2. 👤 No painel do Supabase, em **Authentication**, confirme que o provedor
   **Email** está ativado (vem ativado por padrão).
3. 👤 Só para o **primeiro Administrador**: em **Authentication → Users → Add
   user**, crie a sua conta, com **Auto Confirm User** marcado. Depois, no
   **SQL Editor**, troque o e-mail e rode:
   ```sql
   insert into public.profiles (id, is_admin)
   select id, true from auth.users where email = 'email-da-conta@exemplo.com'
   on conflict (id) do update set is_admin = true
   returning id, is_admin;
   ```
   Tem que voltar uma linha com `is_admin = true`. Se não voltar nenhuma, o
   e-mail não bate com o da conta criada.
4. Acesse `/admin` e entre com esse e-mail e senha. Se aparecer que a conta
   "não tem acesso ao painel", falta o passo 3.
5. As outras pessoas você cadastra no próprio painel, em **Usuários** (precisa
   do passo 9). Lá também se troca o perfil, se retira o acesso e se gera um
   link novo para quem esqueceu a senha.

Perfis:

- **Administrador** vê todos os menus e cuida dos usuários. O banco não deixa
  o painel ficar sem nenhum: para trocar o único, promova o novo antes.
- **Operador** vê só os menus marcados em **Usuários → Menus de cada perfil**.
  Começa com Palestrantes, Eventos e Dashboard.

A regra vale no banco (`can_access()` em `supabase/schema.sql`), não só na
tela. Para criar outro perfil, inclua uma linha em `public.panel_roles`; ele
aparece sozinho em **Usuários**.

Excluir em Palestrantes ou no Mailing não apaga: o cadastro sai das listas e
dos envios, fica guardado com quem excluiu e quando, e pode ser restaurado. Quem
se descadastra pelo link do e-mail só volta se se inscrever de novo no site. Se
alguém pedir a remoção definitiva dos dados (LGPD), apague a linha em **Table
Editor**, no Supabase.

## 9. 👤 Chave do servidor

Cadastrar usuário exige a chave de serviço do Supabase, que dá acesso total ao
banco. Ela fica só no servidor da Vercel, usada pelas funções da pasta `api/`.
Sem ela, o site e o resto do painel funcionam; só o cadastro de usuário avisa
que falta configurar.

1. No Supabase, em **Project Settings → API Keys**, copie a **secret key**
   (`sb_secret_...`) ou, na notação antiga, a **service_role**.
2. Na Vercel, no projeto do site, em **Settings → Environment Variables**, crie
   `SUPABASE_SERVICE_ROLE_KEY` com esse valor, marcada como **Sensitive** e só
   para **Production**. Nunca use o prefixo `PUBLIC_`: ele manda a variável
   para o navegador.
3. Faça um **Redeploy**: variável nova só vale a partir do próximo deploy.

O link de criar senha vence no prazo de **Authentication → Sign In / Providers
→ Email → Email OTP Expiration** do Supabase (1 hora, se ninguém mudou).

As funções de `api/` rodam na Vercel. Em hospedagem só de arquivos, o site
funciona, mas o cadastro de usuário não.

## 10. 👤 Envio de e-mail pela conta do Gmail

Com isto ligado:

- cada proposta do Call for Papers manda uma cópia para a conta de Gmail
  do grupo (`mailingAccount`, em `src/data/group.js`) e para todos os
  Administradores do painel;
- o **Mailing** envia direto, um e-mail por pessoa, com link de descadastro;
- quem é cadastrado em **Usuários** recebe o link para criar a senha.

Sem isto, nada quebra: a proposta fica gravada, o Mailing abre o Gmail e o link
de senha aparece na tela para copiar.

É grátis. O Gmail comum aceita cerca de 500 destinatários por dia.

1. Entre em <https://myaccount.google.com> com essa conta do grupo e ligue a
   **Verificação em duas etapas**, em **Segurança**. O Google só libera senha de
   app com ela ligada.
2. Abra <https://myaccount.google.com/apppasswords>, crie uma senha de app com o
   nome "Site" e copie as 16 letras.
3. Na Vercel, crie a variável `GMAIL_APP_PASSWORD` com esse valor, **Sensitive**
   e só para **Production**. Precisa também da chave do passo 9.
4. Faça um **Redeploy**.

Trocar a senha da conta do Google cancela as senhas de app: aí é só criar outra
e atualizar a Vercel. Para enviar por outra conta de Gmail, defina também
`GMAIL_USER`. Para usar outro provedor no lugar do Gmail, defina
`SMTP_URL` (`smtps://usuario:senha@servidor`).

## 11. Checklist antes de divulgar o site

- [ ] Tema claro e escuro — logo sem faixa branca sobrando e com o texto
      ainda legível no escuro.
- [ ] Enviar uma proposta de teste pelo Call for Papers e confirmar que
      aparece em **Table Editor → speaker_submissions** no Supabase.
- [ ] Rodar o GitHub Action "Sync Meetup data" manualmente uma vez e
      confirmar que "Quem somos" e os eventos aparecem no site (próximos e
      passados, em subseções separadas).
- [ ] Trocar o navegador para outro idioma (ou `navigator.language` via
      devtools) e confirmar que o site traduz sozinho.
- [ ] Redes sociais em `site.config.ts` e e-mails em `group.js` reais (não os
      de exemplo).
- [ ] Se for usar o painel `/admin`: criar o primeiro Administrador
      (passo 8.3) e confirmar o login.

## Problemas comuns (já vistos e resolvidos nesse projeto)

- **Formulário não dá erro nem sucesso ao enviar** → variáveis
  `PUBLIC_SUPABASE_*` não configuradas na hospedagem, ou configuradas mas
  sem redeploy depois.
- **GitHub Action falha com "Could not find the table 'public.group_content'"**
  → o SQL do passo 4.2/5.1 não foi rodado (ou foi rodado antes de o projeto
  ter essa tabela — rode `supabase/schema.sql` de novo, ele usa
  `create table if not exists`, é seguro repetir).
- **Vercel avisa "Remove the public framework prefix..." ao adicionar
  `PUBLIC_SUPABASE_URL`** → esperado; essas variáveis são para o navegador
  mesmo. Marque como tipo **Config**, não **Secret**.
- **Projeto duplicado/vazio na Vercel** → se conectou o repositório mais de
  uma vez sem perceber, confira qual projeto tem deployments de verdade
  (**Deployments** não vazio) antes de configurar variáveis — é nele que
  elas precisam estar.
- **"E-mail ou senha incorretos" no `/admin`, mesmo com a senha certa** → o
  usuário não foi criado em **Authentication → Users** do Supabase (passo
  8.3), ou o provedor **Email** está desativado em **Authentication →
  Providers**.

## Forkando para outro User Group

Esse repositório foi feito para ser copiado — de preferência para uma conta
ou organização própria do grupo (não a conta pessoal de quem configurou),
assim o site não fica preso a uma pessoa específica. Dê fork, siga os passos
1 a 7 com os dados do seu grupo, e você tem um site no ar.

## Testes

O `supabase/schema.sql` tem testes de acesso (quem lê, quem grava, quem é
recusado), que rodam num PostgreSQL local descartável, nunca no Supabase:

```bash
tests/db/run.sh
```
