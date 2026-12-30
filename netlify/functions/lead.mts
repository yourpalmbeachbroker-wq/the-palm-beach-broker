// POST /api/lead: recibe /join, Home Valuation y las solicitudes de cita, y los registra en Follow Up Boss.
import { handleLead } from '../lib/leads.mts';
import { createMailer } from '../lib/mail.mts';
import { site } from '../../src/config/site.ts';

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const fail = (status: number, error: string) => json(status, { saved: false, notified: false, error });

export default async (req: Request) => {
  if (req.method !== 'POST') return fail(405, 'method not allowed');
  // Solo acepta envíos hechos desde el propio sitio.
  let originHost = '';
  try {
    originHost = new URL(req.headers.get('origin') ?? '').host;
  } catch {}
  if (originHost !== new URL(req.url).host && originHost !== new URL(site.url).host) return fail(403, 'forbidden');

  const raw = await req.text();
  if (raw.length > 20_000) return fail(413, 'too large');
  let form: unknown;
  try {
    form = JSON.parse(raw);
  } catch {
    return fail(400, 'invalid json');
  }
  if (!form || typeof form !== 'object' || Array.isArray(form)) return fail(400, 'invalid json');

  const { status, body } = await handleLead(form as Record<string, unknown>, {
    apiKey: process.env.FUB_API_KEY,
    fetcher: fetch,
    sendMail: createMailer(process.env, site.companyDisplay),
    notifyEmail: process.env.NOTIFY_EMAIL || site.email,
  });
  return json(status, body);
};

export const config = {
  path: '/api/lead',
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
