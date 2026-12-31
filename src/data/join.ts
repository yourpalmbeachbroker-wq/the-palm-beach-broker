// Cuestionario de agentes (15 preguntas de la guía). Los textos y las opciones están en
// src/i18n/*.json (join.questions). El valor que se envía es siempre la opción en inglés.
export type JoinKind = 'single' | 'multi' | 'text';
export interface JoinQuestion {
  id: 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7' | 'q8' | 'q9' | 'q10' | 'q11' | 'q12' | 'q13' | 'q14' | 'q15';
  step: 2 | 3 | 4;
  kind: JoinKind;
  field: string;
}

export const joinQuestions: JoinQuestion[] = [
  { id: 'q1', step: 2, kind: 'single', field: 'License Status' },
  { id: 'q2', step: 2, kind: 'single', field: 'Real Estate Experience' },
  { id: 'q3', step: 2, kind: 'single', field: 'Affiliated With Brokerage' },
  { id: 'q4', step: 2, kind: 'single', field: 'Work Commitment' },
  { id: 'q5', step: 3, kind: 'single', field: 'Transactions Past 12 Months' },
  { id: 'q6', step: 3, kind: 'single', field: 'Sales Volume Past 12 Months' },
  { id: 'q7', step: 3, kind: 'single', field: 'Annual Income Goal' },
  { id: 'q8', step: 3, kind: 'multi', field: 'Current Business Sources' },
  { id: 'q9', step: 4, kind: 'multi', field: 'Looking For In Brokerage' },
  { id: 'q10', step: 4, kind: 'multi', field: 'Areas Of Real Estate' },
  { id: 'q11', step: 4, kind: 'single', field: 'Hours Per Week' },
  { id: 'q12', step: 4, kind: 'single', field: 'CRM Comfort' },
  { id: 'q13', step: 4, kind: 'text', field: 'Biggest Challenge' },
  { id: 'q14', step: 4, kind: 'text', field: 'Why Join' },
  { id: 'q15', step: 4, kind: 'single', field: 'When Looking To Join' },
];

export const JOIN_FIELDS = {
  name: 'Full Name',
  email: 'email', // en minúscula: Netlify lo usa como Reply-To
  phone: 'Phone Number',
  city: 'City of Residence',
  languages: 'Languages Spoken',
  website: 'Instagram or Website',
  brokerage: 'Current Brokerage Name',
} as const;

/** Separador de respuestas múltiples. Ninguna opción contiene punto y coma. */
export const MULTI_SEPARATOR = '; ';
