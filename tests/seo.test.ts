import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildStructuredData, normalizePathname, pageTypeForPath } from '../src/data/seo';

const site = new URL('https://venedepositos.com/');

describe('SEO', () => {
  it('normaliza rutas canónicas con slash final', () => {
    assert.equal(normalizePathname('/depositos'), '/depositos/');
    assert.equal(normalizePathname('/depositos/'), '/depositos/');
    assert.equal(normalizePathname('/'), '/');
  });

  it('asigna tipos de página semánticos', () => {
    assert.equal(pageTypeForPath('/depositos/'), 'CollectionPage');
    assert.equal(pageTypeForPath('/ubicaciones/'), 'CollectionPage');
    assert.equal(pageTypeForPath('/contacto/'), 'ContactPage');
    assert.equal(pageTypeForPath('/preguntas-frecuentes/'), 'FAQPage');
  });

  it('genera un grafo enlazado para páginas de servicio', () => {
    const canonical = new URL('/depositos/minidepositos/', site);
    const data = buildStructuredData({
      canonical,
      site,
      title: 'Minidepósitos en Caracas | Venedepósitos',
      description: 'Espacios de almacenamiento en Caracas.',
      pageType: 'WebPage',
      pathname: canonical.pathname,
    });

    assert.equal(data['@context'], 'https://schema.org');
    assert.ok(data['@graph'].some((item) => item['@type'] === 'Organization'));
    assert.ok(data['@graph'].some((item) => item['@type'] === 'Service'));
    const breadcrumbs = data['@graph'].find((item) => item['@type'] === 'BreadcrumbList');
    assert.equal((breadcrumbs?.itemListElement as unknown[]).length, 3);
  });

  it('solo usa las preguntas visibles en la página de preguntas frecuentes', () => {
    const canonical = new URL('/preguntas-frecuentes/', site);
    const data = buildStructuredData({
      canonical,
      site,
      title: 'Preguntas frecuentes | Venedepósitos',
      description: 'Preguntas frecuentes sobre depósitos.',
      pageType: 'FAQPage',
      pathname: canonical.pathname,
    });
    const page = data['@graph'].find((item) => item['@type'] === 'FAQPage');
    assert.ok(Array.isArray(page?.mainEntity));
    assert.ok((page?.mainEntity as unknown[]).length > 0);
  });
});
