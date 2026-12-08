import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve('dist');
const base = (process.env.SITE_BASE || '/').replace(/\/+$/, '');
const indexable = process.argv.includes('--indexable');
const pages = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) await walk(file);
    else if (entry.name.endsWith('.html')) pages.push(file);
  }
}
await walk(root);
assert.equal(pages.length, 15, 'Expected 14 content/legal pages and 404');
let checked = 0;
for (const file of pages) {
  const html = await readFile(file, 'utf8');
  const excluded = file.endsWith('404.html') || file.includes(`${path.sep}privacidad${path.sep}`);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `${file}: exactly one h1`);
  assert.match(html, /<html[^>]+lang="es-VE"/);
  assert.match(html, /rel="canonical"[^>]+href="https:\/\//);
  assert.match(html, /name="description" content="[^"]+"/);
  assert.match(html, /rel="alternate" hreflang="es-VE"[^>]+href="https:\/\//);
  assert.match(html, /property="og:title" content="[^"]+"/);
  assert.match(html, /property="og:description" content="[^"]+"/);
  assert.match(
    html,
    /property="og:image" content="https:\/\/[^\"]+\/social-card-venedepositos\.png"/,
  );
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /name="twitter:title" content="[^"]+"/);
  assert.ok(
    html.includes(
      `content="${indexable && !excluded ? 'index, follow, max-image-preview:large' : 'noindex, nofollow'}"`,
    ),
    `${file}: indexing policy`,
  );
  for (const match of html.matchAll(/(?:href|src)="(\/[^"?#]*)/g)) {
    const url = decodeURIComponent(match[1]);
    assert.ok(url.startsWith(`${base}/`), `Link outside base path: ${url} in ${file}`);
    const relative = url.slice(base.length);
    const target = path.join(root, relative.endsWith('/') ? `${relative}index.html` : relative);
    assert.ok(
      (await stat(target).catch(() => null))?.isFile(),
      `Missing local resource ${relative} in ${file}`,
    );
    checked++;
  }
  if (indexable && !excluded) {
    const json = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s);
    assert.ok(json, `${file}: structured data`);
    const structuredData = JSON.parse(json[1]);
    assert.ok(structuredData['@graph'], `${file}: structured data graph`);
    assert.ok(
      structuredData['@graph'].some((item) => item['@type'] === 'Organization'),
      `${file}: Organization schema`,
    );
    assert.ok(
      structuredData['@graph'].some((item) => item['@type'] === 'WebSite'),
      `${file}: WebSite schema`,
    );
  }
}
const robots = await readFile(path.join(root, 'robots.txt'), 'utf8');
assert.ok(robots.includes('Allow: /'));
if (indexable) {
  assert.ok(robots.includes('Sitemap: https://'));
  const sitemap = await readFile(path.join(root, 'sitemap-0.xml'), 'utf8');
  assert.ok(!sitemap.includes('/privacidad/'));
  assert.ok(!sitemap.includes('/404'));
  assert.ok(sitemap.includes('/calculadora/'));
} else {
  assert.ok(!robots.includes('Sitemap:'));
  assert.equal(await stat(path.join(root, 'sitemap-index.xml')).catch(() => null), null);
}
assert.ok((await stat(path.join(root, 'social-card-venedepositos.png'))).size > 0);
const manifest = JSON.parse(await readFile(path.join(root, 'site.webmanifest'), 'utf8'));
assert.equal(manifest.lang, 'es-VE');
assert.equal(manifest.start_url, './');
assert.ok(manifest.icons.some((icon) => icon.src === 'logo.svg'));
console.log(
  `Verified ${pages.length} built pages, ${checked} local links/assets, SEO and ${indexable ? 'production' : 'mock/preview'} indexation policy.`,
);
