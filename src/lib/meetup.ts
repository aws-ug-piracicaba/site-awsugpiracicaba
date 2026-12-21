// Busca eventos do Meetup em BUILD TIME (nunca no navegador), via GraphQL.
// Exige Meetup Pro + app OAuth2 configurado — veja SETUP.md.
// Se as credenciais não estiverem configuradas, ou a chamada falhar, o build
// não quebra: a seção de eventos cai para um estado "configure o Meetup".

export type MeetupEvent = {
  id: string;
  title: string;
  dateTime: string;
  eventUrl: string;
  venueName: string | null;
};

type FetchResult = {
  configured: boolean;
  events: MeetupEvent[];
  error: string | null;
};

const MEETUP_GRAPHQL_URL = 'https://api.meetup.com/gql-ext';

const UPCOMING_EVENTS_QUERY = /* GraphQL */ `
  query UpcomingEvents($urlname: String!) {
    groupByUrlname(urlname: $urlname) {
      upcomingEvents(input: { first: 6 }) {
        edges {
          node {
            id
            title
            dateTime
            eventUrl
            venue {
              name
            }
          }
        }
      }
    }
  }
`;

export async function fetchUpcomingMeetupEvents(urlname: string): Promise<FetchResult> {
  const accessToken = import.meta.env.MEETUP_ACCESS_TOKEN;

  if (!accessToken) {
    return { configured: false, events: [], error: null };
  }

  try {
    const response = await fetch(MEETUP_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        query: UPCOMING_EVENTS_QUERY,
        variables: { urlname },
      }),
    });

    if (!response.ok) {
      return { configured: true, events: [], error: `Meetup API respondeu ${response.status}` };
    }

    const json = await response.json();
    const edges = json?.data?.groupByUrlname?.upcomingEvents?.edges ?? [];

    const events: MeetupEvent[] = edges.map((edge: any) => ({
      id: edge.node.id,
      title: edge.node.title,
      dateTime: edge.node.dateTime,
      eventUrl: edge.node.eventUrl,
      venueName: edge.node.venue?.name ?? null,
    }));

    return { configured: true, events, error: null };
  } catch (err) {
    return {
      configured: true,
      events: [],
      error: err instanceof Error ? err.message : 'Falha ao buscar eventos do Meetup',
    };
  }
}
