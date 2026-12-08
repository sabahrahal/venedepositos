import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV || 'production', process.cwd(), 'PUBLIC_');
const vercelSite = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const site =
  process.env.PUBLIC_SITE_URL ||
  env.PUBLIC_SITE_URL ||
  (vercelSite ? `https://${vercelSite}` : 'https://venedepositos.com');
const indexable =
  (process.env.PUBLIC_SITE_INDEXABLE || env.PUBLIC_SITE_INDEXABLE) === 'true' &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production');
// Subdirectorio de despliegue; GitHub Pages lo define en el workflow (p. ej. /venedepositos).
const base = process.env.SITE_BASE || '/';
export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  integrations: indexable ? [sitemap({ filter: (page) => !page.endsWith('/privacidad/') })] : [],
  devToolbar: { enabled: false },
});
