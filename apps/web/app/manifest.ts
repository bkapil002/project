import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'OptionLens - Options strategy analyser',
    short_name: 'OptionLens',
    description:
      'Analyse NIFTY and BANKNIFTY-style multi-leg option strategies.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0B1220',
    theme_color: '#0B1220',
  };
}
