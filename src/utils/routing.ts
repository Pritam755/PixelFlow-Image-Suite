import canonicalRoutesData from '../data/canonicalRoutes.json';
import {
  ALL_NAV_PRESETS,
  getNavPresetById,
  type NavToolPreset,
} from './navPresets';

export const SITE_ORIGIN = canonicalRoutesData.siteOrigin;
export const SITEMAP_LASTMOD = canonicalRoutesData.lastmod;

export type InfoPageId = 'about' | 'privacy' | 'terms' | 'contact';

export type AppRoute =
  | { kind: 'tool'; presetId: string }
  | { kind: 'page'; pageId: InfoPageId };

export interface PageMetadata {
  title: string;
  description: string;
}

export interface CanonicalRouteEntry {
  path: string;
  route: AppRoute;
  title: string;
  description: string;
  priority: string;
  changefreq: 'weekly' | 'monthly';
  h1?: string;
  summary?: string;
}

const INFO_PAGES: Set<string> = new Set(['about', 'privacy', 'terms', 'contact']);

export function normalizeRoutePath(rawPath: string): string {
  const cleaned = rawPath.trim().replace(/\/+$/, '').toLowerCase();
  if (!cleaned || cleaned === '/') return '/';
  const withLeading = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return `${withLeading}/`;
}

export const PRESET_TO_PATH: Record<string, string> = {
  'image-resizer': '/',
  'bulk-resize': '/bulk-resize/',
  'bulk-batch-resize': '/bulk-resize/',
  'crop-image': '/crop/',
  'image-compressor': '/compress/',
  'image-converter': '/convert/',
  'rotate-image': '/rotate/',
  'flip-image': '/flip-image/',
  'color-picker': '/color-picker/',
  'image-enlarger': '/image-enlarger/',
  'pdf-editor': '/pdf-editor/',
  'merge-pdf': '/merge-pdf/',
  'split-pdf': '/split-pdf/',
  'rotate-pdf': '/rotate-pdf/',
  'watermark-pdf': '/watermark-pdf/',
  'sign-pdf': '/sign-pdf/',
  'pdf-to-image': '/pdf-to-image/',
  'image-to-pdf': '/image-to-pdf/',
  'resume-builder': '/resume-builder/',
};

export const LEGACY_REDIRECTS: Record<string, string> = {
  '/resize': '/',
  '/image-resizer': '/',
  '/crop-image': '/crop/',
  '/image-compressor': '/compress/',
  '/image-converter': '/convert/',
  '/rotate-flip': '/rotate/',
  '/rotate-image': '/rotate/',
  '/bulk-batch-resize': '/bulk-resize/',
  '/pdf': '/pdf-editor/',
  '/edit-pdf': '/pdf-editor/',
  '/organize-pdf': '/rotate-pdf/',
  '/pdf-to-jpg': '/pdf-to-image/',
  '/pdf-to-png': '/pdf-to-image/',
  '/jpg-to-pdf': '/image-to-pdf/',
  '/resume': '/resume-builder/',
  '/cv': '/resume-builder/',
};

export const PUBLIC_CANONICAL_ROUTES: CanonicalRouteEntry[] =
  canonicalRoutesData.routes as CanonicalRouteEntry[];

const SLUG_TO_PRESET: Record<string, string> = {
  '': 'image-resizer',
  resize: 'image-resizer',
  'image-resizer': 'image-resizer',
  crop: 'crop-image',
  'crop-image': 'crop-image',
  compress: 'image-compressor',
  'image-compressor': 'image-compressor',
  convert: 'image-converter',
  'image-converter': 'image-converter',
  'bulk-resize': 'bulk-resize',
  'bulk-batch-resize': 'bulk-resize',
  rotate: 'rotate-image',
  'rotate-flip': 'rotate-image',
  'rotate-image': 'rotate-image',
  'flip-image': 'flip-image',
  'color-picker': 'color-picker',
  'image-enlarger': 'image-enlarger',
  pdf: 'pdf-editor',
  'edit-pdf': 'pdf-editor',
  'pdf-editor': 'pdf-editor',
  'merge-pdf': 'merge-pdf',
  'split-pdf': 'split-pdf',
  'rotate-pdf': 'rotate-pdf',
  'organize-pdf': 'rotate-pdf',
  'watermark-pdf': 'watermark-pdf',
  'sign-pdf': 'sign-pdf',
  'pdf-to-image': 'pdf-to-image',
  'pdf-to-jpg': 'pdf-to-image',
  'pdf-to-png': 'pdf-to-image',
  'image-to-pdf': 'image-to-pdf',
  'jpg-to-pdf': 'image-to-pdf',
  resume: 'resume-builder',
  'resume-builder': 'resume-builder',
  cv: 'resume-builder',
};

for (const preset of ALL_NAV_PRESETS) {
  if (!SLUG_TO_PRESET[preset.id]) {
    SLUG_TO_PRESET[preset.id] = preset.id;
  }
}

const ROUTE_BY_PRESET = new Map<string, CanonicalRouteEntry>();
const ROUTE_BY_PAGE = new Map<InfoPageId, CanonicalRouteEntry>();
for (const entry of PUBLIC_CANONICAL_ROUTES) {
  if (entry.route.kind === 'tool') {
    ROUTE_BY_PRESET.set(entry.route.presetId, entry);
  } else {
    ROUTE_BY_PAGE.set(entry.route.pageId, entry);
  }
}

export function buildPathForPreset(presetId: string): string {
  const mapped = PRESET_TO_PATH[presetId];
  if (mapped) return mapped;
  const entry = ROUTE_BY_PRESET.get(presetId);
  if (entry) return entry.path;
  return normalizeRoutePath(`/${presetId}`);
}

export function buildPathForPage(pageId: InfoPageId): string {
  return normalizeRoutePath(`/${pageId}`);
}

export function buildHashForPreset(presetId: string): string {
  const slug =
    presetId === 'image-resizer'
      ? 'resize'
      : buildPathForPreset(presetId).replace(/^\/+|\/+$/g, '');
  return `#/${slug}`;
}

export function buildHashForPage(pageId: InfoPageId): string {
  return `#/${pageId}`;
}

export function resolveLegacyHashToPath(rawHash: string): string | null {
  if (!rawHash || !rawHash.startsWith('#/')) return null;
  const cleaned = rawHash.replace(/^#/, '').replace(/^\/+/, '').replace(/\/+$/, '').toLowerCase();
  if (!cleaned) return '/';
  if (INFO_PAGES.has(cleaned)) return normalizeRoutePath(`/${cleaned}`);
  const presetId = SLUG_TO_PRESET[cleaned];
  if (presetId) return buildPathForPreset(presetId);
  return null;
}

export function parseHashRoute(rawHash: string): AppRoute {
  const cleaned = rawHash
    .replace(/^#/, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .toLowerCase();

  if (INFO_PAGES.has(cleaned)) {
    return { kind: 'page', pageId: cleaned as InfoPageId };
  }

  const mappedPresetId = SLUG_TO_PRESET[cleaned];
  if (mappedPresetId) {
    return { kind: 'tool', presetId: mappedPresetId };
  }

  return { kind: 'tool', presetId: 'image-resizer' };
}

export function getMetadataForRoute(route: AppRoute): PageMetadata {
  if (route.kind === 'page') {
    const pageEntry = ROUTE_BY_PAGE.get(route.pageId);
    if (pageEntry) {
      return { title: pageEntry.title, description: pageEntry.description };
    }
  } else {
    const toolEntry = ROUTE_BY_PRESET.get(route.presetId);
    if (toolEntry) {
      return { title: toolEntry.title, description: toolEntry.description };
    }
  }

  const preset: NavToolPreset = getNavPresetById(route.kind === 'tool' ? route.presetId : 'image-resizer');
  return {
    title: `${preset.label} Online Free | PixelFlows`,
    description: preset.subtitle,
  };
}
