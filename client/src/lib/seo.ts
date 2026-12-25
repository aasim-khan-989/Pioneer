import { useEffect } from 'react';
import { absoluteUrl } from '@/config/site';

export interface PageMeta {
  /** Page name without the site name suffix. */
  title: string;
  description: string;
  /** Site path beginning with "/", used for the canonical URL. */
  path: string;
  /** Site-relative image used for social sharing. */
  image?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
  /** Schema.org structured data for this page. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

const DEFAULT_IMAGE = '/assets/images/og/og-default.jpg';

function setMeta(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setLink(rel: string, href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', rel);
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Updates <title>, the description, the canonical link, Open Graph / Twitter
 * tags and JSON-LD whenever a page mounts or its metadata changes.
 */
export function usePageMeta({ title, description, path, image, type = 'website', noIndex = false, jsonLd }: PageMeta): void {
  // Serialising keeps the effect stable across re-renders when callers build
  // their structured data inline.
  const json = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const url = absoluteUrl(path);
    const imageUrl = absoluteUrl(image ?? DEFAULT_IMAGE);
    const fullTitle = `${title} | Pioneer Enterprises`;

    document.title = fullTitle;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    setLink('canonical', url);

    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:site_name', 'Pioneer Enterprises');
    setMeta('property', 'og:image', imageUrl);
    setMeta('property', 'og:image:width', '1200');
    setMeta('property', 'og:image:height', '630');

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', imageUrl);

    let script = document.head.querySelector<HTMLScriptElement>('script[data-jsonld]');
    if (!json) {
      script?.remove();
      return;
    }
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-jsonld', '');
      document.head.appendChild(script);
    }
    script.textContent = json;
  }, [title, description, path, image, type, noIndex, json]);
}
