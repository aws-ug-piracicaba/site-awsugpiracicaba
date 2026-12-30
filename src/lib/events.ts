// Leitura única dos eventos (Meetup + cadastrados à mão no painel), usada pelo
// carrossel do topo e pela seção "Eventos no Meetup".
import { supabase } from './supabase';

export type SiteEvent = {
  title: string;
  eventUrl: string | null;
  /** Início do evento em ISO 8601, já com fuso. Null se veio sem data válida. */
  dateTime: string | null;
  venueName: string | null;
  photoUrl: string | null;
  source: string | null;
};

export type SplitEvents = { upcoming: SiteEvent[]; past: SiteEvent[] };

/** Os eventos são presenciais na região: o horário exibido é sempre o daqui. */
export const EVENT_TIME_ZONE = 'America/Sao_Paulo';

// O Meetup já manda o fuso ("2026-11-28T09:00:00-03:00") e o banco devolve em
// UTC, então a data tem que chegar aqui completa.
function toIso(value: unknown): string | null {
  if (typeof value !== 'string' || !value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function safeUrl(value: unknown): string | null {
  return typeof value === 'string' && /^https?:\/\//i.test(value) ? value : null;
}

function normalize(raw: Record<string, unknown>): SiteEvent {
  return {
    title: String(raw.title ?? ''),
    eventUrl: safeUrl(raw.eventUrl),
    dateTime: toIso(raw.dateTime),
    venueName: (raw.venueName as string) || null,
    photoUrl: safeUrl(raw.photoUrl),
    source: (raw.source as string) || null,
  };
}

const startOf = (event: SiteEvent) => (event.dateTime ? new Date(event.dateTime).getTime() : 0);

/**
 * Separa pelo relógio de quem está vendo, e não pela divisão gravada no banco:
 * a sincronização roda 3x por dia, então um evento que já começou pode ficar
 * horas marcado como "próximo" lá.
 */
function splitEvents(events: SiteEvent[], now = Date.now()): SplitEvents {
  return {
    upcoming: events.filter((e) => startOf(e) > now).sort((a, b) => startOf(a) - startOf(b)),
    past: events.filter((e) => startOf(e) <= now).sort((a, b) => startOf(b) - startOf(a)),
  };
}

async function fetchEvents(): Promise<SiteEvent[] | null> {
  const [{ data, error }, manualResult] = await Promise.all([
    supabase.from('group_content').select('events').eq('id', 'main').maybeSingle(),
    supabase.from('manual_events').select('*'),
  ]);

  // Eventos cadastrados à mão valem mesmo se a sincronização ainda não gravou nada.
  if ((error || !data) && !manualResult.data?.length) return null;

  const synced = [...(data?.events?.upcoming ?? []), ...(data?.events?.past ?? [])];
  const manual = (manualResult.data ?? []).map((row) => ({
    title: row.title,
    eventUrl: row.event_url,
    dateTime: row.date_time,
    venueName: row.venue_name,
    photoUrl: row.photo_url,
    source: row.source,
  }));

  return [...synced, ...manual].map(normalize);
}

let request: Promise<SiteEvent[] | null> | undefined;

// setTimeout estoura (e dispara na hora) acima deste valor, uns 24 dias.
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

/**
 * Entrega os eventos já separados e entrega de novo quando o próximo começa,
 * para uma página que ficou aberta não anunciar o que já passou. Null = nada
 * sincronizado. A busca é uma só, dividida entre os componentes.
 */
export async function watchEvents(onChange: (events: SplitEvents | null) => void): Promise<void> {
  request ??= fetchEvents();
  const events = await request;
  if (!events) {
    onChange(null);
    return;
  }

  const emit = () => {
    const split = splitEvents(events);
    onChange(split);
    if (split.upcoming.length === 0) return;
    const wait = startOf(split.upcoming[0]) - Date.now() + 1000;
    if (wait <= MAX_TIMEOUT_MS) window.setTimeout(emit, wait);
  };
  emit();
}
