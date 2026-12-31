// npm test: prueba la función sin tocar Follow Up Boss ni enviar correos reales.
import test from 'node:test';
import assert from 'node:assert/strict';
import { handleLead, thankYouEmail } from '../netlify/lib/leads.mts';
import en from '../src/i18n/en.json';
import es from '../src/i18n/es.json';
import { joinQuestions } from '../src/data/join.ts';

interface Call { method: string; path: string; body: any }

function setup(people: any[] = [], fail: Record<string, number[]> = {}) {
  const calls: Call[] = [];
  const mails: any[] = [];
  const fetcher = (async (url: string, init: any) => {
    const { pathname } = new URL(url);
    const key = `${init.method} ${pathname.replace('/v1', '')}`;
    calls.push({ method: init.method, path: url.split('/v1')[1], body: init.body && JSON.parse(init.body) });
    const status = fail[key]?.shift();
    if (status) return new Response(status === 204 ? null : '{}', { status });
    return Response.json(init.method === 'GET' ? { people } : { id: 77 });
  }) as unknown as typeof fetch;
  const deps = { apiKey: 'test', fetcher, sendMail: async (m: any) => void mails.push(m), notifyEmail: 'owner@example.com' };
  return { calls, mails, deps };
}

const application = (extra = {}) => {
  const form: Record<string, string> = {
    'form-name': 'agent-application', 'bot-field': '', Language: 'English', Campaign: 'utm_source=qr',
    'Full Name': 'Ana María López', email: 'ana@example.com', 'Phone Number': '(561) 555-0100',
    'City of Residence': 'Lake Worth', 'Languages Spoken': 'English; Spanish',
  };
  for (const q of joinQuestions) form[q.field] = (en.join.questions[q.id] as any).options?.slice(0, q.kind === 'multi' ? 2 : 1).join('; ') ?? 'Free text';
  return { ...form, ...extra };
};
const valuation = {
  'form-name': 'home-valuation', 'Property Address': '1 Main St', 'Property Type': 'Condo', Bedrooms: '2', Bathrooms: '2',
  'Selling Timeline': 'ASAP', 'Full Name': 'Joe Doe', email: 'joe@example.com', 'Phone Number': '5615550101', Language: 'English',
};

test('candidato nuevo: contacto asignado, nota con las 15 respuestas y dos correos', async () => {
  const { calls, mails, deps } = setup();
  const res = await handleLead(application(), deps);
  assert.deepEqual(res.body, { saved: true, notified: true });
  const person = calls.find((c) => c.method === 'POST' && c.path.startsWith('/people'))!.body;
  assert.equal(person.source, 'Website - Agent Recruitment');
  assert.equal(person.assignedTo, 'Danieyis Jimenez');
  assert.deepEqual(person.tags, ['Agent Recruitment', 'New Agent', 'Full-Time', 'New Applicant']);
  const note = calls.find((c) => c.path === '/notes')!.body.body;
  for (let i = 1; i <= 15; i++) assert.match(note, new RegExp(`^${i}\\. `, 'm'));
  assert.ok(!calls.some((c) => c.path.startsWith('/events')), 'no debe entrar en el lead flow');
  assert.deepEqual(mails.map((m) => m.to), ['owner@example.com', 'ana@example.com']);
});

test('contacto existente: no se duplica y conserva responsable y etapa', async () => {
  const { calls, mails, deps } = setup([{ id: 5, tags: ['Buyer'] }]);
  await handleLead(application(), deps);
  assert.ok(!calls.some((c) => c.method === 'POST' && c.path.startsWith('/people')));
  const put = calls.find((c) => c.method === 'PUT')!;
  assert.equal(put.path, '/people/5?mergeTags=true');
  assert.deepEqual(Object.keys(put.body), ['tags']);
  assert.equal(mails.length, 2);
});

test('segunda solicitud: avisa a Danieyis, sin segunda confirmación ni reinicio del avance', async () => {
  const { calls, mails, deps } = setup([{ id: 5, tags: ['Agent Recruitment', 'Interview Scheduled'] }]);
  await handleLead(application(), deps);
  assert.deepEqual(mails.map((m) => m.to), ['owner@example.com']);
  assert.ok(!calls.find((c) => c.method === 'PUT')!.body.tags.includes('New Applicant'));
});

test('correo en español cuando la solicitud es en español', async () => {
  const { mails, deps } = setup();
  await handleLead(application({ Language: 'Spanish' }), deps);
  assert.match(mails[1].subject, /^Gracias por tu interés/);
  assert.match(mails[1].text, /^Hola, Ana:/);
});

test('si FUB rechaza el responsable, guarda el contacto sin asignar', async () => {
  const { calls, deps } = setup([], { 'POST /people': [400] });
  assert.equal((await handleLead(application(), deps)).body.saved, true);
  assert.equal(calls.filter((c) => c.method === 'POST' && c.path.startsWith('/people'))[1].body.assignedTo, undefined);
});

test('si FUB falla, responde error (el navegador usa Netlify Forms) y no envía correos', async () => {
  const { mails, deps } = setup([], { 'GET /people': [500] });
  const res = await handleLead(application(), deps);
  assert.equal(res.status, 502);
  assert.equal(res.body.saved, false);
  assert.equal(mails.length, 0);
});

test('sin correo configurado: guarda en FUB e indica que falta el aviso', async () => {
  const { deps } = setup();
  assert.deepEqual((await handleLead(application(), { ...deps, sendMail: null })).body, { saved: true, notified: false });
});

test('valoración: evento con la fuente correcta', async () => {
  const { calls, deps } = setup();
  assert.equal((await handleLead(valuation, deps)).body.saved, true);
  assert.equal(calls[0].path, '/events');
  assert.equal(calls[0].body.source, 'Website - Home Valuation');
  assert.equal(calls[0].body.type, 'Seller Inquiry');
});

const appointment = {
  'form-name': 'appointment-request', 'Full Name': 'Joe Doe', email: 'joe@example.com', 'Phone Number': '5615550101',
  'Preferred Date': '2027-01-15', 'Preferred Time': '14:30', Message: 'Hola', Language: 'Spanish',
};

test('cita: evento en FUB y correo con fecha y hora', async () => {
  const { calls, mails, deps } = setup();
  assert.deepEqual((await handleLead(appointment, deps)).body, { saved: true, notified: true });
  assert.equal(calls[0].path, '/events');
  assert.equal(calls[0].body.source, 'Website - Appointment Request');
  assert.match(calls[0].body.message, /Friday, January 15, 2027, 2:30 PM/);
  assert.deepEqual(mails.map((m) => [m.to, m.replyTo]), [['owner@example.com', 'joe@example.com']]);
});

test('cita: fecha u hora inválidas se rechazan, y si FUB falla se informa', async () => {
  const { deps } = setup([], { 'POST /events': [500] });
  assert.equal((await handleLead({ ...appointment, 'Preferred Date': 'mañana' }, deps)).status, 400);
  assert.equal((await handleLead({ ...appointment, 'Preferred Time': '25:00' }, deps)).status, 400);
  assert.equal((await handleLead(appointment, deps)).body.saved, false);
});

test('contacto: evento en FUB, con o sin teléfono', async () => {
  const contact = { 'form-name': 'contact', first_name: 'Joe', last_name: 'Doe', email: 'joe@example.com', phone: '', interest: 'Buying', preferred_language: 'Spanish', message: 'Hola' };
  const { calls, deps } = setup();
  assert.equal((await handleLead(contact, deps)).body.saved, true);
  assert.equal(calls[0].body.source, 'Website - Contact Form');
  assert.equal(calls[0].body.person.phones, undefined);
  await handleLead({ ...contact, phone: '5615550101' }, deps);
  assert.equal(calls[1].body.person.phones[0].value, '5615550101');
  assert.equal((await handleLead({ ...contact, email: 'x' }, deps)).status, 400);
});

test('cuestionario: comprador y vendedor, solo con sus respuestas y sin etiqueta de reclutamiento', async () => {
  const base = { 'form-name': 'questionnaire', 'First Name': 'Joe', 'Last Name': 'Doe', Email: 'joe@example.com', Phone: '5615550101', Budget: '$500,000', 'Property Address': '1 Main St', 'Roof Age': '0-5 years' };
  const { calls, deps } = setup();
  await handleLead({ ...base, 'Lead Type': 'Buyer' }, deps);
  await handleLead({ ...base, 'Lead Type': 'Seller' }, deps);
  const [buyer, seller] = calls.map((c) => c.body);
  assert.equal(buyer.type, 'General Inquiry');
  assert.match(buyer.message, /Budget: \$500,000/);
  assert.doesNotMatch(buyer.message, /Roof Age/);
  assert.equal(seller.type, 'Seller Inquiry');
  assert.match(seller.message, /Roof Age: 0-5 years/);
  assert.equal(seller.property.street, '1 Main St');
  assert.ok(!JSON.stringify(calls).includes('Agent Recruitment'));
  assert.equal((await handleLead({ ...base, 'Lead Type': 'Otro' }, deps)).status, 400);
});

test('lead flow archivado (204) cuenta como fallo', async () => {
  const { deps } = setup([], { 'POST /events': [204] });
  assert.equal((await handleLead(valuation, deps)).body.saved, false);
});

test('spam y datos inválidos no llegan a FUB', async () => {
  const { calls, deps } = setup();
  await handleLead(application({ 'bot-field': 'x' }), deps);
  assert.equal((await handleLead(application({ email: 'no' }), deps)).status, 400);
  assert.equal((await handleLead(application({ 'License Status': 'Otro' }), deps)).status, 400);
  assert.equal(calls.length, 0);
});

test('el saludo no admite enlaces', () => {
  assert.match(thankYouEmail('evil.com', 'en').text, /^Hello,/);
  assert.match(thankYouEmail('Zoë', 'en').text, /^Hi Zoë,/);
});

test('inglés y español tienen exactamente las mismas claves', () => {
  const shape = (v: any): any =>
    Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])])) : typeof v;
  const { _revisionHumana, ...rest } = es;
  assert.deepEqual(shape(rest), shape(en));
});
