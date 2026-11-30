import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Jackson Metrics',
    short_name: 'JXN Metrics',
    description: 'Civic Intelligence & Automated Municipal Code Routing',
    start_url: '/',
    display: 'standalone',
    background_color: '#020617',
    theme_color: '#10b981',
  };
}