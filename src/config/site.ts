// Datos centrales del sitio. Cambia aquí y se actualiza en todas las páginas,
// formularios, política de privacidad y correos automáticos.

/** Marca lo que Dani debe completar. No se muestra en el sitio publicado. */
export const TODO = 'TODO_CONFIRMAR';

export type Lang = 'en' | 'es';

export const site = {
  url: 'https://yourpalmbeachbroker.com',

  companyName: 'THE PALM BEACH BROKER CORP',
  companyDisplay: 'The Palm Beach Broker Corp', // mismo nombre, para usar dentro de frases
  tagline: 'Real Estate With Integrity',

  // Razón social: formularios y política de privacidad.
  legalEntity: 'The Palm Beach Broker Corp',

  ownerName: 'Danieyis Jimenez',
  // Cargo: About, encabezado, footer, metadatos y firma de los correos.
  ownerTitle: {
    en: 'Founder & Licensed Real Estate Broker',
    es: 'Fundadora y corredora de bienes raíces con licencia',
  },

  phoneDisplay: '+1 (786) 975-8002',
  phoneE164: '+17869758002',
  email: 'yourpalmbeachbroker@gmail.com',

  address: '3038 S Jog Road, Greenacres, FL 33467',
  addressConfirmed: true,

  // Sección "What We Offer" de /join. Aprobada por Dani; false la oculta.
  showBenefits: true,

  instagram: 'https://www.instagram.com/yourpalmbeachbroker/',

  // Logo provisional: la captura de WhatsApp (logo.jpeg) con el fondo quitado.
  // Para reemplazarlo, sube el original a public/logos/ y cambia estos tres datos.
  logo: { src: '/logos/logo-transparente.png', width: 1066, height: 627 },
};

export const whatsappUrl = `https://wa.me/${site.phoneE164.replace(/\D/g, '')}`;
