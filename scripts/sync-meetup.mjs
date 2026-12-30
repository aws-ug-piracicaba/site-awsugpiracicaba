// Sincroniza dados públicos do grupo no Meetup (descrição + eventos) para o
// Supabase. Não usa a API oficial (que exige Meetup Pro) — lê o JSON de
// estado (__NEXT_DATA__ / Apollo) já embutido na página pública do grupo,
// o mesmo formato da GraphQL API oficial, só que sem precisar de token.
//
// Rodado localmente (`node scripts/sync-meetup.mjs`) ou pelo GitHub Action
// em .github/workflows/sync-meetup.yml, com SUPABASE_URL e
// SUPABASE_SERVICE_ROLE_KEY como secrets (nunca a anon key: só a service
// role tem permissão de escrever nessa tabela).
//
// Se o Meetup mudar a estrutura interna da página, este script passa a
// falhar (exit code != 0) sem sobrescrever o cache existente no Supabase —
// o site continua mostrando os últimos dados bons conhecidos.

import { createClient } from '@supabase/supabase-js';

const MEETUP_URLNAME = process.env.MEETUP_URLNAME || 'aws-ug-regiao-metropolitana-de-piracicaba';
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function fail(message) {
  console.error(`[sync-meetup] ${message}`);
  process.exit(1);
}

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  fail('SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios.');
}

function resolveRef(state, value) {
  if (value && typeof value === 'object' && typeof value.__ref === 'string') {
    return state[value.__ref] ?? null;
  }
  return value ?? null;
}

function extractEventConnection(groupEntity, statusMarker) {
  const key = Object.keys(groupEntity).find(
    (k) => k.startsWith('events(') && k.includes(statusMarker),
  );
  return key ? groupEntity[key] : null;
}

// O total de membros fica em stats.memberCounts.all (visto na página pública
// em 30/12/2026). Os formatos seguintes são reserva, para o caso de o Meetup
// mudar o campo: uma conexão "memberships(...)" com contagem (mesmo padrão
// usado para eventos) e alguns nomes de campo escalar. Se nada bater, retorna
// null e a captura de métricas é só pulada (não derruba o resto do sync).
function extractMemberCount(state, groupEntity) {
  const stats = resolveRef(state, groupEntity.stats);
  const memberCounts = resolveRef(state, stats?.memberCounts);
  if (typeof memberCounts?.all === 'number') return memberCounts.all;

  for (const [key, value] of Object.entries(groupEntity)) {
    if (/^memberships\(/i.test(key) && value && typeof value === 'object') {
      if (typeof value.count === 'number') return value.count;
      if (typeof value.totalCount === 'number') return value.totalCount;
    }
  }
  for (const key of ['memberCount', 'totalMemberCount', 'membersCount']) {
    if (typeof groupEntity[key] === 'number') return groupEntity[key];
  }
  return null;
}

function mapEvents(state, connection) {
  const edges = connection?.edges ?? [];
  return edges
    .map((edge) => resolveRef(state, edge.node))
    .filter(Boolean)
    .map((event) => {
      const venue = resolveRef(state, event.venue);
      const photo = resolveRef(state, event.displayPhoto);
      return {
        id: event.id,
        title: event.title,
        eventUrl: event.eventUrl,
        dateTime: event.dateTime,
        venueName: venue?.name ?? (event.isOnline ? 'Online' : null),
        photoUrl: photo?.highResUrl ?? null,
        source: 'Meetup',
      };
    });
}

async function main() {
  const pageUrl = `https://www.meetup.com/pt-br/${MEETUP_URLNAME}/`;

  const response = await fetch(pageUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; site-awsugpiracicaba-sync/1.0)',
      'Accept-Language': 'pt-BR,pt;q=0.9',
    },
  });

  if (!response.ok) {
    fail(`Falha ao buscar a página do Meetup: HTTP ${response.status}`);
  }

  const html = await response.text();
  const match = html.match(
    /<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s,
  );

  if (!match) {
    fail('Não encontrei o bloco __NEXT_DATA__ na página — o layout do Meetup pode ter mudado.');
  }

  let nextData;
  try {
    nextData = JSON.parse(match[1]);
  } catch {
    fail('__NEXT_DATA__ encontrado, mas não é um JSON válido.');
  }

  const state = nextData?.props?.pageProps?.__APOLLO_STATE__;
  if (!state) {
    fail('Estado Apollo (__APOLLO_STATE__) ausente — o layout do Meetup pode ter mudado.');
  }

  const groupKey = Object.keys(state).find((k) => k.startsWith('Group:'));
  if (!groupKey) {
    fail('Nenhuma entidade "Group" encontrada no estado da página.');
  }

  const group = state[groupKey];
  const aboutText = group.description ?? null;

  const upcoming = mapEvents(state, extractEventConnection(group, '"ACTIVE"'));
  const past = mapEvents(state, extractEventConnection(group, '"PAST"'));

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  const { error } = await supabase.from('group_content').upsert({
    id: 'main',
    about_text: aboutText,
    events: { upcoming, past },
    synced_at: new Date().toISOString(),
  });

  if (error) {
    fail(`Erro ao gravar no Supabase: ${error.message}`);
  }

  console.log(
    `[sync-meetup] OK — about: ${aboutText ? 'sim' : 'não'}, eventos ativos: ${upcoming.length}, passados: ${past.length}`,
  );

  // Métrica secundária e best-effort: se não achar ou não conseguir gravar,
  // só avisa — não falha o sync principal (about + eventos), que já rodou
  // com sucesso acima.
  const memberCount = extractMemberCount(state, group);
  if (memberCount == null) {
    console.warn('[sync-meetup] Aviso: não encontrei o total de membros na página — pulando captura de métricas.');
    return;
  }

  const today = new Date().toISOString().slice(0, 10);
  const { error: memberError } = await supabase.from('member_count_history').upsert({
    date: today,
    member_count: memberCount,
    captured_at: new Date().toISOString(),
  });

  if (memberError) {
    console.warn(`[sync-meetup] Aviso: falha ao gravar o total de membros: ${memberError.message}`);
  } else {
    console.log(`[sync-meetup] OK — total de membros hoje: ${memberCount}`);
  }
}

main().catch((err) => fail(err?.message ?? String(err)));
