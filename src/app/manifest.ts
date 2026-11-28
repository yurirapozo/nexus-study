import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'NEXUS STUDY',
    short_name: 'NEXUS',
    description: 'Sua plataforma de aprendizagem inteligente.',
    lang: 'pt-BR',
    start_url: '/intelligence',
    scope: '/',
    display: 'standalone',
    background_color: '#0b1020',
    theme_color: '#0b1020',
    icons: [
      { src: '/icons/nexus-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/nexus-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/nexus-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
