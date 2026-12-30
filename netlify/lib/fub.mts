// Cliente mínimo de Follow Up Boss (https://docs.followupboss.com).
// La clave se lee solo de process.env.FUB_API_KEY.
const API = 'https://api.followupboss.com/v1';
export type Fetch = typeof fetch;

export interface FubPerson {
  id: number;
  tags?: string[];
}

export class FubError extends Error {
  constructor(public status: number, path: string) {
    super(`Follow Up Boss respondió ${status} en ${path}`);
  }
}

export function createFub(apiKey: string, fetcher: Fetch) {
  async function call<T>(method: string, path: string, body?: unknown): Promise<{ status: number; data: T | null }> {
    const res = await fetcher(`${API}${path}`, {
      method,
      headers: {
        Authorization: `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-System': 'ThePalmBeachBrokerWebsite',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new FubError(res.status, path.split('?')[0]);
    return { status: res.status, data: res.status === 204 ? null : ((await res.json()) as T) };
  }

  const search = async (key: 'email' | 'phone', value: string) => {
    const query = new URLSearchParams({ [key]: value, limit: '1', fields: 'allFields' });
    const { data } = await call<{ people?: FubPerson[] }>('GET', `/people?${query}`);
    return data?.people?.[0] ?? null;
  };

  return {
    /** Busca por correo y, si no aparece, por teléfono. */
    findPerson: async (email: string, phone: string) => (await search('email', email)) ?? (await search('phone', phone)),

    // POST /people no activa automatizaciones ni planes de acción, a diferencia de /events.
    createPerson: async (person: Record<string, unknown>) =>
      (await call<FubPerson>('POST', '/people?deduplicate=true', person)).data!,

    /** Agrega etiquetas sin tocar las existentes, ni el responsable, ni la etapa. */
    addTags: (id: number, tags: string[]) => call('PUT', `/people/${id}?mergeTags=true`, { tags }),

    addNote: (personId: number, subject: string, body: string) => call('POST', '/notes', { personId, subject, body }),

    /** Entrada normal de leads: aplica el lead flow de FUB y evita duplicados. */
    sendEvent: async (event: Record<string, unknown>) => {
      const { status } = await call('POST', '/events', event);
      if (status === 204) throw new FubError(204, '/events (lead flow archivado para esta fuente)');
    },
  };
}
