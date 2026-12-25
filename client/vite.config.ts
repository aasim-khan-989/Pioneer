import { writeFileSync } from 'node:fs';
import { URL, fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { services } from './src/data/services';
import { ROUTES, SITE_URL } from './src/config/site';

/** Emits dist/sitemap.xml from the single list of public routes. */
function sitemapPlugin(): Plugin {
  return {
    name: 'pioneer:sitemap',
    apply: 'build',
    closeBundle() {
      const paths = [
        ...ROUTES.map((route) => route.path),
        ...services.map((service) => `/services/${service.slug}`),
      ];
      const rows = paths.map((path) => `  <url><loc>${SITE_URL}${path === '/' ? '' : path}/</loc></url>`);
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...rows,
        '</urlset>',
        '',
      ].join('\n');
      writeFileSync(fileURLToPath(new URL('./dist/sitemap.xml', import.meta.url)), xml);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sitemapPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
  },
});
