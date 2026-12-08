import { business, faqs, locations, services } from './site';

export type SeoPageType = 'WebPage' | 'CollectionPage' | 'ContactPage' | 'FAQPage';

interface StructuredDataOptions {
  canonical: URL;
  /** Raíz pública de la web, con slash final (incluye el subdirectorio si lo hay). */
  site: URL;
  title: string;
  description: string;
  pageType: SeoPageType;
  pathname: string;
}

const routeNames: Record<string, string> = {
  depositos: 'Depósitos',
  ubicaciones: 'Ubicaciones',
  calculadora: 'Calculadora',
  cotizar: 'Cotizar',
  'preguntas-frecuentes': 'Preguntas frecuentes',
  contacto: 'Contacto',
  ...Object.fromEntries(services.map((service) => [service.slug, service.title])),
  ...Object.fromEntries(locations.map((location) => [location.id, location.name])),
};

export function normalizePathname(pathname: string) {
  if (pathname === '/') return pathname;
  return `${pathname.replace(/\/+$/, '')}/`;
}

export function pageTypeForPath(pathname: string): SeoPageType {
  if (pathname === '/preguntas-frecuentes/') return 'FAQPage';
  if (pathname === '/contacto/') return 'ContactPage';
  if (pathname === '/depositos/' || pathname === '/ubicaciones/') return 'CollectionPage';
  return 'WebPage';
}

export function buildStructuredData({
  canonical,
  site,
  title,
  description,
  pageType,
  pathname,
}: StructuredDataOptions) {
  const organizationId = new URL('#organization', site).href;
  const websiteId = new URL('#website', site).href;
  const webpageId = `${canonical.href}#webpage`;
  const segments = pathname.split('/').filter(Boolean);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: business.name,
      url: site.href,
      logo: {
        '@type': 'ImageObject',
        url: new URL('logo.svg', site).href,
      },
      email: business.email,
      telephone: business.phone,
      sameAs: [business.instagram],
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: business.name,
      url: site.href,
      inLanguage: 'es-VE',
      publisher: { '@id': organizationId },
    },
    {
      '@type': pageType,
      '@id': webpageId,
      name: title,
      description,
      url: canonical.href,
      inLanguage: 'es-VE',
      isPartOf: { '@id': websiteId },
      about: { '@id': organizationId },
    },
  ];

  if (segments.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${canonical.href}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: site.href },
        ...segments.map((segment, index) => ({
          '@type': 'ListItem',
          position: index + 2,
          name: routeNames[segment] || title,
          item: new URL(`${segments.slice(0, index + 1).join('/')}/`, site).href,
        })),
      ],
    });
  }

  if (pathname === '/preguntas-frecuentes/') {
    Object.assign(graph[2], {
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    });
  }

  const service = services.find((item) => pathname === `/depositos/${item.slug}/`);
  if (service) {
    const serviceId = `${canonical.href}#service`;
    Object.assign(graph[2], { mainEntity: { '@id': serviceId } });
    graph.push({
      '@type': 'Service',
      '@id': serviceId,
      name: service.title,
      description: service.intro,
      areaServed: { '@type': 'City', name: 'Caracas' },
      provider: { '@id': organizationId },
      url: canonical.href,
    });
  }

  const location = locations.find((item) => pathname === `/ubicaciones/${item.id}/`);
  if (location) {
    const placeId = `${canonical.href}#place`;
    Object.assign(graph[2], { mainEntity: { '@id': placeId } });
    graph.push({
      '@type': 'Place',
      '@id': placeId,
      name: location.name,
      description: location.description,
      url: canonical.href,
      geo: {
        '@type': 'GeoCoordinates',
        latitude: location.lat,
        longitude: location.lng,
      },
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
