// Cuestionario de compradores y vendedores. Los valores (values) se envían siempre
// en inglés; las etiquetas visibles están en src/i18n/*.json (start.steps).
type Step =
  | { key: string; role: 'buyer' | 'seller'; kind: 'options'; field: string; values: string[]; notes?: string }
  | { key: string; role: 'buyer' | 'seller'; kind: 'text' | 'textarea'; field: string };

const contactTimes = ['Morning', 'Afternoon', 'Evening', 'Anytime'];
const contactModes = ['Text', 'Call', 'Either'];

export const startSteps = [
  { key: 'b1', role: 'buyer', kind: 'options', field: 'Property Type', values: ['Single Family Home', 'Condo', 'Townhouse', 'Open / Not Sure'] },
  { key: 'b2', role: 'buyer', kind: 'options', field: 'Credit Score', values: ['740+', '700-739', '660-699', '620-659', 'Below 620', 'Not Sure'] },
  { key: 'b3', role: 'buyer', kind: 'text', field: 'Budget' },
  { key: 'b4', role: 'buyer', kind: 'textarea', field: 'Areas of Interest' },
  { key: 'b5', role: 'buyer', kind: 'text', field: 'Down Payment' },
  { key: 'b6', role: 'buyer', kind: 'options', field: 'Working With Realtor', values: ['No', 'Yes'] },
  { key: 'b7', role: 'buyer', kind: 'options', field: 'Best Time To Contact', values: contactTimes },
  { key: 'b8', role: 'buyer', kind: 'options', field: 'Contact Preference', values: contactModes },
  { key: 's1', role: 'seller', kind: 'text', field: 'Property Address' },
  { key: 's2', role: 'seller', kind: 'options', field: 'Timeline', values: ['ASAP', '1-3 months', '3-6 months', '6-12 months', 'Just exploring'] },
  { key: 's3', role: 'seller', kind: 'text', field: 'Mortgage Balance' },
  { key: 's4', role: 'seller', kind: 'options', field: 'Roof Age', values: ['0-5 years', '6-10 years', '11-15 years', '16+ years', 'Not sure'] },
  { key: 's5', role: 'seller', kind: 'options', field: 'Liens or Legal Issues', values: ['No', 'Yes', 'Not sure'], notes: 'Liens Notes' },
  { key: 's6', role: 'seller', kind: 'options', field: 'Occupancy', values: ['Owner Occupied', 'Rented', 'Vacant'] },
  { key: 's7', role: 'seller', kind: 'text', field: 'Move Plan' },
  { key: 's8', role: 'seller', kind: 'options', field: 'Best Time To Contact', values: contactTimes },
  { key: 's9', role: 'seller', kind: 'options', field: 'Contact Preference', values: contactModes },
] satisfies Step[];
