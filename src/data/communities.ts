// Comunidades del condado de Palm Beach que ya aparecen en src/data/sales.ts.
// La foto es de una casa vendida allí. No agregar comunidades sin confirmarlo con Dani.
import type { Lang } from '../config/site';
import { sales } from './sales';

interface Community {
  slug: string;
  name: string;
  image: string;
  /** Texto de las tarjetas del Home y de /communities. Borrador del 31/12/2026: falta la aprobación de Dani. */
  description: Record<Lang, string>;
}

const zillow = 'https://photos.zillowstatic.com/fp/';

export const communities: Community[] = [
  {
    slug: 'palm-beach-gardens',
    name: 'Palm Beach Gardens',
    image: '/assets/imagen3.png',
    description: {
      en: "Golf communities, tree-lined neighborhoods, and shopping and dining close at hand. A well-planned city in northern Palm Beach County, a short drive from the beach.",
      es: "Comunidades de golf, vecindarios arbolados, y tiendas y restaurantes cerca. Una ciudad bien planificada en el norte del condado de Palm Beach, a poca distancia de la playa.",
    },
  },
  {
    slug: 'west-palm-beach',
    name: 'West Palm Beach',
    image: '/assets/09957ffdab6abef1bd42881a777541db-cc_ft_960.webp',
    description: {
      en: "A lively waterfront downtown with restaurants, arts and culture. From historic neighborhoods to modern condos, it offers many ways to enjoy city living near the water.",
      es: "Un centro animado frente al agua, con restaurantes, arte y cultura. Desde vecindarios históricos hasta condominios modernos, ofrece muchas formas de vivir la ciudad cerca del agua.",
    },
  },
  {
    slug: 'wellington',
    name: 'Wellington',
    image: `${zillow}9dcd6b0735962f6e893af6a2b486f7e5-uncropped_scaled_within_1536_1152.webp`,
    description: {
      en: "Known for its equestrian tradition, with parks, trails and open green spaces. Homes range from townhouses to properties with room for horses.",
      es: "Conocida por su tradición ecuestre, con parques, senderos y amplias áreas verdes. Hay desde townhouses hasta propiedades con espacio para caballos.",
    },
  },
  {
    slug: 'royal-palm-beach',
    name: 'Royal Palm Beach',
    image: `${zillow}53496c505ba2115340ecaecf7d8b07e6-cc_ft_960.webp`,
    description: {
      en: "A relaxed community in the western part of the county, with parks, lakes and everyday conveniences nearby. A comfortable setting with a neighborhood feel.",
      es: "Una comunidad tranquila en el oeste del condado, con parques, lagos y todo lo necesario para el día a día cerca. Un entorno cómodo, con ambiente de vecindario.",
    },
  },
  {
    slug: 'delray-beach',
    name: 'Delray Beach',
    image: `${zillow}e95e7ec5d862361c896c6dafc6d29ffb-cc_ft_960.webp`,
    description: {
      en: "Beaches, a walkable downtown and the shops and restaurants of Atlantic Avenue. A coastal city with an active, welcoming atmosphere.",
      es: "Playas, un centro para recorrer a pie y las tiendas y restaurantes de Atlantic Avenue. Una ciudad costera de ambiente activo y acogedor.",
    },
  },
  {
    slug: 'highland-beach',
    name: 'Highland Beach',
    image: '/assets/imagen1.webp',
    description: {
      en: "A small, quiet oceanfront town between Delray Beach and Boca Raton. Condos and homes near the ocean and the Intracoastal Waterway.",
      es: "Un pueblo pequeño y tranquilo frente al mar, entre Delray Beach y Boca Raton. Condominios y casas cerca del océano y del Intracoastal Waterway.",
    },
  },
  {
    slug: 'lake-worth',
    name: 'Lake Worth',
    image: '/assets/casa.webp',
    description: {
      en: "A coastal community with a creative spirit, charming cottages and a colorful downtown. The beach and the lagoon are part of everyday life.",
      es: "Una comunidad costera de espíritu creativo, con casas tipo cottage llenas de encanto y un centro lleno de color. La playa y la laguna son parte del día a día.",
    },
  },
  {
    slug: 'lake-clarke-shores',
    name: 'Lake Clarke Shores',
    image: '/assets/imagen2.webp',
    description: {
      en: "A small residential town set around lakes and canals. A peaceful place for boating and fishing, close to West Palm Beach.",
      es: "Un pueblo residencial pequeño, rodeado de lagos y canales. Un lugar apacible para pasear en bote y pescar, cerca de West Palm Beach.",
    },
  },
];

export const salesIn = (name: string) => sales.filter((sale) => sale.city === `${name}, FL`);
