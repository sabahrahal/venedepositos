import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV || 'production', process.cwd(), 'PUBLIC_');
const site = process.env.PUBLIC_SITE_URL || env.PUBLIC_SITE_URL || 'https://venedepositos.com';
const indexable =
  (process.env.PUBLIC_SITE_INDEXABLE || env.PUBLIC_SITE_INDEXABLE) === 'true' &&
  (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production');
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  integrations: indexable ? [sitemap({ filter: (page) => !page.endsWith('/privacidad/') })] : [],
  devToolbar: { enabled: false },
});
