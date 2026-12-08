import { link } from '../utils/paths';
import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) =>
  new Response(
    import.meta.env.PUBLIC_SITE_INDEXABLE === 'true' &&
      (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
      ? `User-agent: *\nAllow: /\nSitemap: ${new URL(link('/sitemap-index.xml'), site)}\n`
      : 'User-agent: *\nAllow: /\n',
    {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    },
  );
