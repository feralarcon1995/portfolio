import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Fernando Alarcon — Frontend Engineer',
    short_name: 'Fernando Alarcon',
    description: 'Portfolio of Fernando Alarcon, Frontend Engineer based in Buenos Aires, Argentina.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#F1EDE0',
    theme_color: '#F1EDE0',
    lang: 'en',
    dir: 'ltr',
    categories: ['portfolio', 'technology', 'business'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
