import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const irctcApiKey = env.IRCTC_API_KEY || '';
  const railradarApiKey = env.RAILRADAR_API_KEY || '';
  const googleMapsApiKey = env.GOOGLE_MAPS_API_KEY || '';

  const apiProxy = {
    '/api/railradar': {
      target: 'https://api.railradar.in',
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api\/railradar/, '/v1'),
      headers: railradarApiKey ? { 'X-Api-Key': railradarApiKey } : {},
    },
    '/api/irctc': {
      target: 'https://api.irctc.dev',
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api\/irctc/, '/api/v1'),
      headers: irctcApiKey ? { 'x-api-key': irctcApiKey } : {},
    },
    '/api/gmaps': {
      target: 'https://places.googleapis.com',
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api\/gmaps/, '/v1'),
      headers: googleMapsApiKey ? { 'X-Goog-Api-Key': googleMapsApiKey } : {},
    },
  };

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: apiProxy,
    },
    preview: {
      proxy: apiProxy,
    },
  };
});
