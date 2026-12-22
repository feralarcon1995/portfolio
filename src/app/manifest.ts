import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Fernando Alarcón — Frontend & Fullstack Developer',
    short_name: 'Fernando Alarcón',
    description: 'Portfolio of Fernando Alarcón, frontend and fullstack developer based in Buenos Aires, Argentina.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F2E5BF',
    theme_color: '#F2E5BF',
    lang: 'en',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
