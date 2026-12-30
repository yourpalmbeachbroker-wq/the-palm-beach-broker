// Datos centrales del sitio. Cambia aquí y se actualiza en todas las páginas,
// formularios, política de privacidad y correos automáticos.
export const TODO = 'TODO_CONFIRMAR';

export type Lang = 'en' | 'es';

export const site = {
  url: 'https://yourpalmbeachbroker.com',

  companyName: 'THE PALM BEACH BROKER CORP',
  companyDisplay: 'The Palm Beach Broker Corp', // mismo nombre, para usar dentro de frases
  tagline: 'Real Estate With Integrity',

  // Razón social pendiente de confirmar.
  // Mientras sea TODO, los textos legales muestran companyName (ver legalEntityText).
  legalEntity: TODO as string,

  ownerName: 'Danieyis Jimenez',
  // Cargo completo (About y footer).
  ownerTitle: {
    en: 'Founder, CEO & Licensed Real Estate Broker',
    es: 'Fundadora, CEO y corredora de bienes raíces con licencia',
  },
  // Cargo corto (encabezado, metadatos y firma del correo a candidatos).
  ownerShortTitle: {
    en: 'Founder & Licensed Real Estate Broker',
    es: 'Fundadora y corredora de bienes raíces con licencia',
  },

  phoneDisplay: '+1 (786) 975-8002',
  phoneE164: '+17869758002',
  email: 'yourpalmbeachbroker@gmail.com',

  address: '3038 S Jog Road, Greenacres, FL 33467',
  addressConfirmed: false, // cambia a true cuando Danieyis la confirme

  // Enlace del calendario. Mientras sea TODO, los botones de agendar quedan ocultos.
  calendarUrl: TODO as string,

  instagram: 'https://www.instagram.com/yourpalmbeachbroker/',

  // Logo provisional (captura de WhatsApp). Para reemplazarlo, sube un PNG/SVG a
  // public/logos/, cambia `src` y pon `padded: false` si viene sin margen alrededor.
  logo: { src: '/logos/logo.jpeg', padded: true },
};

export const isSet = (value: string) => value !== '' && value !== TODO;

export const legalEntityText = isSet(site.legalEntity) ? site.legalEntity : site.companyName;
export const calendarUrl = isSet(site.calendarUrl) ? site.calendarUrl : null;
export const whatsappUrl = `https://wa.me/${site.phoneE164.replace(/\D/g, '')}`;

export const pendingItems = (): string[] => {
  const out: string[] = [];
  if (!isSet(site.legalEntity)) out.push('legalEntity (razón social)');
  if (!site.addressConfirmed) out.push('address (dirección sin confirmar)');
  if (!isSet(site.calendarUrl)) out.push('calendarUrl (enlace del calendario)');
  return out;
};
