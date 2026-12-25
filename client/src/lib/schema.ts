import { absoluteUrl, site } from '@/config/site';
import type { Service } from '@/data/services';

/**
 * Schema.org structured data builders. `usePageMeta` accepts these via `jsonLd`
 * and renders them as a single application/ld+json script per page.
 */

export function localBusinessSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'ProfessionalService'],
    '@id': absoluteUrl('/#business'),
    name: site.name,
    description: site.description,
    url: site.url,
    telephone: site.phone.e164 || site.phone.digits,
    email: site.email.primary,
    ...(site.address ? { address: site.address } : {}),
    ...(site.city ? { addressLocality: site.city } : {}),
    ...(site.serviceArea ? { areaServed: site.serviceArea } : {}),
    taxID: site.gstin,
    priceRange: '₹₹',
  };
}

export function serviceSchema(service: Service): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.summary,
    url: absoluteUrl(`/services/${service.slug}`),
    image: absoluteUrl(`/assets/images/${service.image}-1600.jpg`),
    provider: { '@id': absoluteUrl('/#business') },
    areaServed: site.serviceArea || undefined,
  };
}

export function breadcrumbSchema(trail: Array<{ name: string; path: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function webSiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    alternateName: 'Pioneer Enterprises — Total Digital & Printing Solution',
    url: site.url,
  };
}
