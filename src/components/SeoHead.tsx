import { useEffect } from 'react';
import { SITE_ORIGIN } from '../utils/routing';

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  robots?: string;
}

function upsertMeta(attrName: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    el.setAttribute('id', 'canonical-link');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Lightweight React 19-compatible SEO head manager.
 * Updates document.title, meta description, canonical, robots, OpenGraph, and Twitter tags per route.
 */
export function SeoHead({
  title,
  description,
  canonicalPath,
  ogType = 'website',
  robots = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
}: SeoHeadProps) {
  useEffect(() => {
    const normalizedPath = canonicalPath === '/' ? '/' : canonicalPath.replace(/\/+$/, '');
    const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;
    const ogImageUrl = `${SITE_ORIGIN}/og-image.png`;

    document.title = title;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robots);
    upsertMeta('name', 'bingbot', robots.startsWith('noindex') ? 'noindex, follow' : 'index, follow');

    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:site_name', 'PixelFlows');
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImageUrl);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImageUrl);
  }, [title, description, canonicalPath, ogType, robots]);

  return null;
}
