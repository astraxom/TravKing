import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const irctcApiKey = env.IRCTC_API_KEY || '';
  const railradarApiKey = env.RAILRADAR_API_KEY || '';
  const googleMapsApiKey = env.GOOGLE_MAPS_API_KEY || '';
  const serpApiKey = env.SERPAPI_API_KEY || '';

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

  const liveHotelRatePlugin = {
    name: 'travking-live-hotel-rates',
    configureServer(server: {
      middlewares: {
        use: (
          path: string,
          handler: (
            req: { url?: string },
            res: {
              statusCode: number;
              setHeader: (k: string, v: string) => void;
              end: (body: string) => void;
            }
          ) => void | Promise<void>
        ) => void;
      };
    }) {
      server.middlewares.use('/api/live-hotel-rates', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        if (!serpApiKey) {
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              live: false,
              reason: 'missing_serpapi_key',
              rates: [],
            })
          );
          return;
        }
        try {
          const queryPart = (req.url || '').split('?')[1] || '';
          const params: Record<string, string> = {};
          queryPart.split('&').forEach((pair) => {
            const [k, v] = pair.split('=');
            if (k) {
              params[decodeURIComponent(k)] = decodeURIComponent(
                (v || '').replace(/\+/g, ' ')
              );
            }
          });
          const city = params.city || '';
          const checkIn = params.checkIn || '';
          const checkOut = params.checkOut || '';
          const adults = params.adults || '2';
          if (!city || !checkIn || !checkOut) {
            res.statusCode = 200;
            res.end(JSON.stringify({ live: false, reason: 'invalid_params', rates: [] }));
            return;
          }
          const qs = [
            'engine=google_hotels',
            `q=${encodeURIComponent(`OYO hotels in ${city}, India`)}`,
            `check_in_date=${encodeURIComponent(checkIn)}`,
            `check_out_date=${encodeURIComponent(checkOut)}`,
            `adults=${encodeURIComponent(adults)}`,
            'currency=INR',
            'gl=in',
            'hl=en',
            `api_key=${encodeURIComponent(serpApiKey)}`,
          ].join('&');
          const hostFetch = (
            globalThis as unknown as {
              fetch?: (u: string) => Promise<{
                ok: boolean;
                json: () => Promise<unknown>;
              }>;
            }
          ).fetch;
          if (!hostFetch) {
            res.statusCode = 200;
            res.end(JSON.stringify({ live: false, reason: 'no_fetch', rates: [] }));
            return;
          }
          const upstream = await hostFetch(`https://serpapi.com/search.json?${qs}`);
          if (!upstream.ok) {
            res.statusCode = 200;
            res.end(JSON.stringify({ live: false, reason: 'upstream_error', rates: [] }));
            return;
          }
          const json = (await upstream.json()) as {
            properties?: {
              name?: string;
              rate_per_night?: { extracted_lowest?: number };
              total_rate?: { extracted_lowest?: number };
              link?: string;
            }[];
          };
          const rates = (json.properties || [])
            .filter(
              (p) =>
                p.name &&
                typeof p.rate_per_night?.extracted_lowest === 'number' &&
                p.rate_per_night.extracted_lowest > 0
            )
            .map((p) => ({
              name: p.name!,
              pricePerNightINR: Math.round(p.rate_per_night!.extracted_lowest!),
              provider: 'Google Hotels · SerpApi',
              link: p.link,
            }));
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              configured: true,
              live: rates.length > 0,
              rates,
            })
          );
        } catch {
          res.statusCode = 200;
          res.end(JSON.stringify({ live: false, reason: 'network_error', rates: [] }));
        }
      });
    },
  };

  return {
    plugins: [react(), tailwindcss(), liveHotelRatePlugin],
    define: {
      __HOTEL_SUPPLIER_CONFIGURED__: JSON.stringify(Boolean(serpApiKey)),
    },
    server: {
      proxy: apiProxy,
    },
    preview: {
      proxy: apiProxy,
    },
  };
});
