// Lógica de los leads del sitio: valida, registra en Follow Up Boss y envía correos.
import { createFub, FubError, type Fetch } from './fub.mts';
import type { SendMail } from './mail.mts';
import { site } from '../../src/config/site.ts';
import { getDict, type Lang } from '../../src/i18n/index.ts';
import { joinQuestions, JOIN_FIELDS as J, MULTI_SEPARATOR } from '../../src/data/join.ts';
import { APPOINTMENT_FIELDS as A } from '../../src/data/appointment.ts';
import { startSteps } from '../../src/data/start.ts';
import { VALUATION_FIELDS as V } from '../../src/data/valuation.ts';

export interface Deps {
  apiKey?: string;
  fetcher: Fetch;
  sendMail: SendMail | null;
  notifyEmail: string;
  now?: Date;
}
export interface Result {
  status: number;
  body: { saved: boolean; notified: boolean; error?: string };
}

type Form = Record<string, unknown>;
const en = getDict('en');
const RECRUIT_TAG = 'Agent Recruitment';
const PROGRESS_TAGS = [
  'New Applicant', 'Contact Attempted', 'Interview Scheduled', 'Interview Completed', 'Brokerage Offer Extended',
  'Onboarding', 'Joined Brokerage', 'Future Follow-Up', 'Not a Fit',
];

const read = (form: Form, key: string, max = 200) => {
  const value = form[key];
  return typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, max) : '';
};
const isEmail = (v: string) => /^[^@\s,;<>"]+@[^@\s,;<>"]+\.[^@\s,;<>"]+$/.test(v);
const isPhone = (v: string) => v.replace(/\D/g, '').length >= 10;
const splitName = (full: string) => {
  const [firstName = '', ...rest] = full.split(/\s+/);
  return { firstName, lastName: rest.join(' ') };
};
const bad = (error: string): Result => ({ status: 400, body: { saved: false, notified: false, error } });

export async function handleLead(form: Form, deps: Deps): Promise<Result> {
  // Trampa anti-spam: responde como si todo fuera bien, sin guardar nada.
  if (read(form, 'bot-field') || read(form, '_honey')) return { status: 200, body: { saved: true, notified: true } };
  const type = read(form, 'form-name');
  const handlers = { 'agent-application': handleApplication, 'home-valuation': handleValuation, 'appointment-request': handleAppointment, contact: handleContact, questionnaire: handleQuestionnaire };
  const handler = Object.hasOwn(handlers, type) ? handlers[type as keyof typeof handlers] : null;
  if (!handler) return bad('unknown form');
  try {
    return await handler(form, deps);
  } catch (error) {
    // Sin datos personales en los registros.
    console.error(`[lead:${type}]`, error instanceof FubError ? error.message : (error as Error).name);
    return { status: 502, body: { saved: false, notified: false, error: 'crm unavailable' } };
  }
}

async function handleValuation(form: Form, deps: Deps): Promise<Result> {
  const get = (key: keyof typeof V, max?: number) => read(form, V[key], max);
  const required = ['address', 'type', 'bedrooms', 'bathrooms', 'timeline', 'name'] as const;
  if (required.some((key) => !get(key)) || !isEmail(get('email')) || !isPhone(get('phone'))) return bad('invalid fields');
  if (!deps.apiKey) throw new Error('FUB_API_KEY missing');

  const lines = [
    `Property Address: ${get('address')}`,
    `Property Type: ${get('type')}`,
    `Bedrooms: ${get('bedrooms')}`,
    `Bathrooms: ${get('bathrooms')}`,
    `Recent Renovations or Improvements: ${get('renovations', 2000) || 'Not provided'}`,
    `Estimated Selling Timeline: ${get('timeline')}`,
    `Preferred Language: ${read(form, 'Language')}`,
    ...(read(form, 'Campaign') ? [`Campaign: ${read(form, 'Campaign', 500)}`] : []),
  ];
  await createFub(deps.apiKey, deps.fetcher).sendEvent({
    source: 'Website - Home Valuation',
    system: 'ThePalmBeachBrokerWebsite',
    type: 'Seller Inquiry',
    message: lines.join('\n'),
    person: {
      ...splitName(get('name')),
      emails: [{ value: get('email') }],
      phones: [{ value: get('phone') }],
    },
    property: {
      street: get('address'),
      type: get('type'),
      bedrooms: get('bedrooms'),
      bathrooms: get('bathrooms'),
    },
  });
  // El aviso por correo de este formulario lo envía Netlify Forms.
  return { status: 200, body: { saved: true, notified: false } };
}

async function handleContact(form: Form, deps: Deps): Promise<Result> {
  const get = (key: string, max?: number) => read(form, key, max);
  const phone = get('phone', 40); // opcional en este formulario
  if (!get('first_name') || !get('last_name') || !isEmail(get('email')) || (phone && !isPhone(phone))) return bad('invalid fields');
  if (!deps.apiKey) throw new Error('FUB_API_KEY missing');

  await createFub(deps.apiKey, deps.fetcher).sendEvent({
    source: 'Website - Contact Form',
    system: 'ThePalmBeachBrokerWebsite',
    type: 'General Inquiry',
    message: [
      `Interested In: ${get('interest') || 'Not provided'}`,
      `Preferred Language: ${get('preferred_language') || get('Language')}`,
      `Message: ${get('message', 2000) || 'Not provided'}`,
      ...(get('Campaign') ? [`Campaign: ${get('Campaign', 500)}`] : []),
    ].join('\n'),
    person: {
      firstName: get('first_name'),
      lastName: get('last_name'),
      emails: [{ value: get('email') }],
      ...(phone && { phones: [{ value: phone }] }),
    },
  });
  return { status: 200, body: { saved: true, notified: false } };
}

async function handleQuestionnaire(form: Form, deps: Deps): Promise<Result> {
  const get = (key: string, max?: number) => read(form, key, max);
  const leadType = get('Lead Type');
  // /start acepta teléfonos desde 7 dígitos.
  const phoneOk = get('Phone').replace(/\D/g, '').length >= 7;
  if (!['Buyer', 'Seller'].includes(leadType) || !get('First Name') || !get('Last Name') || !isEmail(get('Email')) || !phoneOk) {
    return bad('invalid fields');
  }
  if (!deps.apiKey) throw new Error('FUB_API_KEY missing');

  const fields = startSteps
    .filter((step) => step.role === leadType.toLowerCase())
    .flatMap((step) => ('notes' in step && step.notes ? [step.field, step.notes] : [step.field]));
  await createFub(deps.apiKey, deps.fetcher).sendEvent({
    source: 'Website - Buyer & Seller Questionnaire',
    system: 'ThePalmBeachBrokerWebsite',
    type: leadType === 'Seller' ? 'Seller Inquiry' : 'General Inquiry',
    message: [
      `Lead Type: ${leadType}`,
      ...fields.map((field) => `${field}: ${get(field, 1000) || 'Not provided'}`),
      `Preferred Language: ${get('Language')}`,
    ].join('\n'),
    person: {
      firstName: get('First Name'),
      lastName: get('Last Name'),
      emails: [{ value: get('Email') }],
      phones: [{ value: get('Phone', 40) }],
    },
    ...(leadType === 'Seller' && get('Property Address') && { property: { street: get('Property Address') } }),
  });
  return { status: 200, body: { saved: true, notified: false } };
}

async function handleAppointment(form: Form, deps: Deps): Promise<Result> {
  const get = (key: keyof typeof A, max?: number) => read(form, A[key], max);
  const date = get('date');
  const time = get('time');
  const day = new Date(`${date}T12:00:00Z`);
  if (
    !get('name') || !isEmail(get('email')) || !isPhone(get('phone')) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(day.getTime()) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  ) return bad('invalid fields');
  if (!deps.apiKey) throw new Error('FUB_API_KEY missing');

  const [hour, minute] = time.split(':');
  const when = `${day.toLocaleDateString('en-US', { timeZone: 'UTC', dateStyle: 'full' })}, ${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? 'AM' : 'PM'}`;
  const summary = [
    `Preferred Date and Time: ${when}`,
    `Full Name: ${get('name')}`,
    `Email Address: ${get('email')}`,
    `Phone Number: ${get('phone')}`,
    `Message: ${get('message', 2000) || 'Not provided'}`,
    `Language: ${read(form, 'Language')}`,
    ...(read(form, 'Campaign') ? [`Campaign: ${read(form, 'Campaign', 500)}`] : []),
  ].join('\n');

  await createFub(deps.apiKey, deps.fetcher).sendEvent({
    source: 'Website - Appointment Request',
    system: 'ThePalmBeachBrokerWebsite',
    type: 'General Inquiry',
    message: `Appointment request\n${summary}`,
    person: { ...splitName(get('name')), emails: [{ value: get('email') }], phones: [{ value: get('phone') }] },
  });
  const notified = await trySend(deps.sendMail, {
    to: deps.notifyEmail,
    replyTo: get('email'),
    subject: `Appointment request: ${get('name')}`,
    text: `${summary}\n\nThis request was also saved in Follow Up Boss.`,
  });
  return { status: 200, body: { saved: true, notified } };
}

export function recruitmentTags(license: string, experience: string, commitment: string): string[] {
  const [, , inSchool, applying] = en.join.questions.q1.options;
  const [newlyLicensed, underOneYear] = en.join.questions.q2.options;
  const [fullTime, partTime] = en.join.questions.q4.options;
  const level =
    license === inSchool || license === applying ? 'Pre-License'
    : experience === newlyLicensed || experience === underOneYear ? 'New Agent'
    : 'Experienced Agent';
  const time = commitment === fullTime ? 'Full-Time' : commitment === partTime ? 'Part-Time' : 'Transitioning to Full-Time';
  return [RECRUIT_TAG, level, time];
}

async function handleApplication(form: Form, deps: Deps): Promise<Result> {
  const contact = {
    name: read(form, J.name, 100),
    email: read(form, J.email),
    phone: read(form, J.phone, 40),
    city: read(form, J.city),
    languages: read(form, J.languages),
    website: read(form, J.website),
    brokerage: read(form, J.brokerage),
  };
  if (!contact.name || !contact.city || !contact.languages || !isEmail(contact.email) || !isPhone(contact.phone)) {
    return bad('invalid contact');
  }

  const answers: Record<string, string> = {};
  for (const q of joinQuestions) {
    const value = read(form, q.field, q.kind === 'single' ? 200 : 2000);
    const options = (en.join.questions[q.id] as { options?: string[] }).options;
    const parts = q.kind === 'multi' ? value.split(MULTI_SEPARATOR) : [value];
    if (!value || (options && parts.some((part) => !options.includes(part)))) return bad(`invalid ${q.id}`);
    answers[q.id] = value;
  }
  if (!deps.apiKey) throw new Error('FUB_API_KEY missing');

  const lang: Lang = read(form, 'Language') === 'Spanish' ? 'es' : 'en';
  const date = (deps.now ?? new Date()).toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'long', timeStyle: 'short' });
  const summary = [
    `Date: ${date} (ET)`,
    `Full Name: ${contact.name}`,
    `Email Address: ${contact.email}`,
    `Phone Number: ${contact.phone}`,
    `City of Residence: ${contact.city}`,
    `Languages Spoken: ${contact.languages}`,
    `Instagram or Professional Website: ${contact.website || 'Not provided'}`,
    `Application Language: ${lang === 'es' ? 'Spanish' : 'English'}`,
    ...(read(form, 'Campaign') ? [`Campaign: ${read(form, 'Campaign', 500)}`] : []),
    '',
    ...joinQuestions.flatMap((q, i) => [
      `${i + 1}. ${en.join.questions[q.id].title}`,
      `${answers[q.id]}${q.id === 'q3' && contact.brokerage ? ` (${contact.brokerage})` : ''}`,
      '',
    ]),
  ].join('\n').trim();

  const fub = createFub(deps.apiKey, deps.fetcher);
  const tags = recruitmentTags(answers.q1, answers.q2, answers.q4);
  const existing = await fub.findPerson(contact.email, contact.phone);
  const alreadyApplied = existing?.tags?.includes(RECRUIT_TAG) ?? false;
  const name = splitName(contact.name);

  let personId: number;
  if (existing) {
    personId = existing.id;
  } else {
    const person = {
      ...name,
      emails: [{ value: contact.email }],
      phones: [{ value: contact.phone }],
      source: 'Website - Agent Recruitment',
      tags: [...tags, 'New Applicant'],
    };
    try {
      personId = (await fub.createPerson({ ...person, assignedTo: site.ownerName })).id;
    } catch (error) {
      if (!(error instanceof FubError) || error.status !== 400) throw error;
      // El nombre del responsable debe coincidir con un usuario de FUB: mejor guardar sin asignar que perderlo.
      console.error(`[lead:agent-application] FUB no aceptó assignedTo "${site.ownerName}"`);
      personId = (await fub.createPerson(person)).id;
    }
  }
  await fub.addNote(personId, 'Website - Agent Recruitment', summary);
  if (existing) {
    const inProgress = existing.tags?.some((tag) => PROGRESS_TAGS.includes(tag));
    await fub.addTags(personId, inProgress ? tags : [...tags, 'New Applicant']);
  }

  const [notified] = await Promise.all([
    trySend(deps.sendMail, {
      to: deps.notifyEmail,
      replyTo: contact.email,
      subject: `${alreadyApplied ? 'Repeat' : 'New'} agent application: ${contact.name}`,
      text: `${existing ? 'This person was already in Follow Up Boss. The application was added as a note.' : 'New contact created in Follow Up Boss.'}\nhttps://app.followupboss.com/2/people/view/${personId}\n\n${summary}`,
    }),
    // Una sola confirmación por candidato.
    alreadyApplied ? true : trySend(deps.sendMail, { to: contact.email, replyTo: site.email, ...thankYouEmail(name.firstName, lang) }),
  ]);
  return { status: 200, body: { saved: true, notified } };
}

async function trySend(sendMail: SendMail | null, mail: Parameters<SendMail>[0]): Promise<boolean> {
  if (!sendMail) return false;
  try {
    await sendMail(mail);
    return true;
  } catch (error) {
    console.error('[lead:mail]', (error as Error).name, (error as { code?: string }).code ?? '');
    return false;
  }
}

export function thankYouEmail(firstName: string, lang: Lang) {
  const t = getDict(lang).email;
  // Solo nombres normales: evita que alguien use el formulario para enviar enlaces a terceros.
  const safe = /^[\p{L}\p{M}'’.-]{1,40}$/u.test(firstName) && !/\.\p{L}/u.test(firstName);
  return {
    subject: t.subject,
    text: [
      safe ? t.greeting.replace('{firstName}', firstName) : t.greetingNoName,
      ...t.body,
      `${t.closing}\n${site.ownerName}\n${site.ownerTitle[lang]}\n${site.companyDisplay}`,
    ].join('\n\n'),
  };
}
