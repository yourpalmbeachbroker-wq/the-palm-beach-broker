// Comunidades del condado de Palm Beach que ya aparecen en src/data/sales.ts.
// La foto es de una casa vendida allí. No agregar comunidades sin confirmarlo con Dani.
import { TODO, type Lang } from '../config/site';
import { sales } from './sales';

interface Community {
  slug: string;
  name: string;
  image: string;
  /** Texto de presentación. Dani debe completarlo; mientras sea TODO no se publica. */
  description: Record<Lang, string>;
}

const pending = { en: TODO, es: TODO };
const zillow = 'https://photos.zillowstatic.com/fp/';

export const communities: Community[] = [
  { slug: 'palm-beach-gardens', name: 'Palm Beach Gardens', image: '/assets/imagen3.png', description: pending },
  { slug: 'west-palm-beach', name: 'West Palm Beach', image: '/assets/09957ffdab6abef1bd42881a777541db-cc_ft_960.webp', description: pending },
  { slug: 'wellington', name: 'Wellington', image: `${zillow}9dcd6b0735962f6e893af6a2b486f7e5-uncropped_scaled_within_1536_1152.webp`, description: pending },
  { slug: 'royal-palm-beach', name: 'Royal Palm Beach', image: `${zillow}53496c505ba2115340ecaecf7d8b07e6-cc_ft_960.webp`, description: pending },
  { slug: 'delray-beach', name: 'Delray Beach', image: `${zillow}e95e7ec5d862361c896c6dafc6d29ffb-cc_ft_960.webp`, description: pending },
  { slug: 'highland-beach', name: 'Highland Beach', image: '/assets/imagen1.webp', description: pending },
  { slug: 'lake-worth', name: 'Lake Worth', image: '/assets/casa.webp', description: pending },
  { slug: 'lake-clarke-shores', name: 'Lake Clarke Shores', image: '/assets/imagen2.webp', description: pending },
];

export const salesIn = (name: string) => sales.filter((sale) => sale.city === `${name}, FL`);
