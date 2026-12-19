import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vita Tales — Biographical Portraits & Essays',
    short_name: 'Vita Tales',
    description:
      'Deeply researched, human-first biographical narratives tracing the crucibles, convictions, and breakthroughs of extraordinary minds.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f8f5ef',
    theme_color: '#1b3323',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
      {
        src: '/favicon.ico',
        sizes: '32x32',
        type: 'image/x-icon',
      },
    ],
  };
}
