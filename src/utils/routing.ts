import {
  ALL_NAV_PRESETS,
  getNavPresetById,
  type NavToolPreset,
} from './navPresets';

export const SITE_ORIGIN = 'https://pixelflows.xyz';
export const SITEMAP_LASTMOD = '2026-12-22';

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
}

const INFO_PAGES: Set<string> = new Set(['about', 'privacy', 'terms', 'contact']);

export const PRESET_TO_PATH: Record<string, string> = {
  'image-resizer': '/',
  'bulk-resize': '/bulk-resize',
  'bulk-batch-resize': '/bulk-resize',
  'crop-image': '/crop',
  'image-compressor': '/compress',
  'image-converter': '/convert',
  'rotate-image': '/rotate',
  'flip-image': '/flip-image',
  'color-picker': '/color-picker',
  'image-enlarger': '/image-enlarger',
  'pdf-editor': '/pdf-editor',
  'merge-pdf': '/merge-pdf',
  'split-pdf': '/split-pdf',
  'rotate-pdf': '/rotate-pdf',
  'watermark-pdf': '/watermark-pdf',
  'sign-pdf': '/sign-pdf',
  'pdf-to-image': '/pdf-to-image',
  'image-to-pdf': '/image-to-pdf',
  'resume-builder': '/resume-builder',
};

export const LEGACY_REDIRECTS: Record<string, string> = {
  '/resize': '/',
  '/image-resizer': '/',
  '/crop-image': '/crop',
  '/image-compressor': '/compress',
  '/image-converter': '/convert',
  '/rotate-flip': '/rotate',
  '/rotate-image': '/rotate',
  '/bulk-batch-resize': '/bulk-resize',
  '/pdf': '/pdf-editor',
  '/edit-pdf': '/pdf-editor',
  '/organize-pdf': '/rotate-pdf',
  '/pdf-to-jpg': '/pdf-to-image',
  '/pdf-to-png': '/pdf-to-image',
  '/jpg-to-pdf': '/image-to-pdf',
  '/resume': '/resume-builder',
  '/cv': '/resume-builder',
};

export const PUBLIC_CANONICAL_ROUTES: CanonicalRouteEntry[] = [
  // Homepage (1.0)
  {
    path: '/',
    route: { kind: 'tool', presetId: 'image-resizer' },
    title: 'PixelFlows – Free Image, PDF & Resume Builder Suite',
    description:
      'Resize, crop, compress, and convert images, edit PDFs, and build ATS-friendly resumes privately in your browser with PixelFlows. Free, no uploads.',
    priority: '1.0',
    changefreq: 'weekly',
  },

  // Core Image Tools (0.8)
  {
    path: '/bulk-resize',
    route: { kind: 'tool', presetId: 'bulk-resize' },
    title: 'Bulk Image Resizer – Batch Resize & ZIP | PixelFlows',
    description:
      'Resize dozens of JPG, PNG, and WebP photos at once directly in your browser and download the entire resized batch in one clean ZIP archive for free.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/crop',
    route: { kind: 'tool', presetId: 'crop-image' },
    title: 'Crop Image Online Free – Exact Ratio Tool | PixelFlows',
    description:
      'Crop JPG, PNG, and WebP photos online with freeform drag handles, rule-of-thirds guides, and 1:1, 16:9, 4:3, and 9:16 presets locally with zero uploads.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/compress',
    route: { kind: 'tool', presetId: 'image-compressor' },
    title: 'Compress Image Online – Target KB Tool | PixelFlows',
    description:
      'Shrink JPG, PNG, and WebP file sizes privately in your browser using adjustable quality sliders or exact target KB optimization with zero server uploads.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/convert',
    route: { kind: 'tool', presetId: 'image-converter' },
    title: 'Image Converter – JPG, PNG & WebP Free | PixelFlows',
    description:
      'Convert images between JPG, PNG, and WebP instantly in your browser. Preserves alpha transparency for PNG and WebP with clean white backgrounds for JPG.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/rotate',
    route: { kind: 'tool', presetId: 'rotate-image' },
    title: 'Rotate & Flip Image Online Free Locally | PixelFlows',
    description:
      'Rotate photos left or right in sharp 90-degree increments and mirror horizontally or vertically directly in your browser with fast local processing.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/flip-image',
    route: { kind: 'tool', presetId: 'flip-image' },
    title: 'Flip Image Horizontally or Vertically | PixelFlows',
    description:
      'Mirror any JPG, PNG, or WebP image horizontally or vertically in milliseconds directly inside your browser with crisp quality and zero file uploads.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/color-picker',
    route: { kind: 'tool', presetId: 'color-picker' },
    title: 'Image Color Picker – HEX, RGB & HSL Codes | PixelFlows',
    description:
      'Inspect any pixel locally from an uploaded photo to copy exact HEX, RGB, and HSL color values and build a reusable swatch palette with zero uploads.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/image-enlarger',
    route: { kind: 'tool', presetId: 'image-enlarger' },
    title: 'Free Image Enlarger – Upscale Photos Locally | PixelFlows',
    description:
      'Enlarge small JPG, PNG, and WebP graphics to 150% or custom pixel sizes using smooth high-precision browser canvas resampling without any server uploads.',
    priority: '0.8',
    changefreq: 'weekly',
  },

  // PDF Suite (0.8)
  {
    path: '/pdf-editor',
    route: { kind: 'tool', presetId: 'pdf-editor' },
    title: 'Free PDF Editor – Annotate & Sign Locally | PixelFlows',
    description:
      'Edit PDF documents directly in your browser. Add text, highlights, shapes, freehand drawings, signatures, and reorganize pages privately with no uploads.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/merge-pdf',
    route: { kind: 'tool', presetId: 'merge-pdf' },
    title: 'Merge PDF Online Free – Combine PDFs Fast | PixelFlows',
    description:
      'Combine multiple PDF reports, invoices, and scanned files in any order into one clean document directly inside your browser without uploading a single byte.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/split-pdf',
    route: { kind: 'tool', presetId: 'split-pdf' },
    title: 'Split & Extract PDF Pages Free Locally | PixelFlows',
    description:
      'Select PDF pages visually or type page ranges like 1-3, 5 to export a single clean PDF or split every page into a ZIP archive right in your browser.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/rotate-pdf',
    route: { kind: 'tool', presetId: 'rotate-pdf' },
    title: 'Rotate & Organize PDF Pages Online Free | PixelFlows',
    description:
      'Fix sideways PDF scans, rotate single or all pages 90 degrees, drag to reorder, delete unwanted sheets, and add blank pages privately in your browser.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/watermark-pdf',
    route: { kind: 'tool', presetId: 'watermark-pdf' },
    title: 'Watermark & Number PDF Pages Online Free | PixelFlows',
    description:
      'Stamp custom diagonal text watermarks and automatic page numbering across multi-page PDF documents privately inside your browser with zero file uploads.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/sign-pdf',
    route: { kind: 'tool', presetId: 'sign-pdf' },
    title: 'Sign PDF Online Free – Draw or Type Name | PixelFlows',
    description:
      'Create a crisp drawn or typed signature and place it anywhere on your PDF document directly in your browser. Zero uploads, zero sign-ups, 100% private.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/pdf-to-image',
    route: { kind: 'tool', presetId: 'pdf-to-image' },
    title: 'PDF to Images – Export PNG, JPG & WebP | PixelFlows',
    description:
      'Convert selected or all PDF pages into crisp high-resolution PNG, JPG, or WebP images locally and download individually or together inside a ZIP file.',
    priority: '0.8',
    changefreq: 'weekly',
  },
  {
    path: '/image-to-pdf',
    route: { kind: 'tool', presetId: 'image-to-pdf' },
    title: 'Images to PDF Converter – Free Local Tool | PixelFlows',
    description:
      'Turn JPG, PNG, and WebP photos into a neatly formatted multi-page PDF with custom US Letter, A4, orientation, and margin controls right in your browser.',
    priority: '0.8',
    changefreq: 'weekly',
  },

  // Resume Builder (0.8)
  {
    path: '/resume-builder',
    route: { kind: 'tool', presetId: 'resume-builder' },
    title: 'Free Resume Builder – ATS PDF Resumes | PixelFlows',
    description:
      'Build clean, modern, ATS-friendly resumes directly inside your browser. Choose templates, customize colors, auto-save drafts locally, and export vector PDFs.',
    priority: '0.8',
    changefreq: 'weekly',
  },

  // Format & Converter Presets (0.7)
  {
    path: '/resize-png',
    route: { kind: 'tool', presetId: 'resize-png' },
    title: 'Resize PNG Online Free – Keep Transparency | PixelFlows',
    description:
      'Resize transparent PNG graphics and screenshots to exact pixel dimensions or percentages locally in your browser while preserving crisp edges and alpha.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/resize-jpg',
    route: { kind: 'tool', presetId: 'resize-jpg' },
    title: 'Resize JPG Online Free – Fast Photo Tool | PixelFlows',
    description:
      'Resize JPEG photographs to exact pixel widths, heights, print units, or percentages with adjustable quality directly in your browser with zero uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/resize-webp',
    route: { kind: 'tool', presetId: 'resize-webp' },
    title: 'Resize WebP Online Free – Browser Tool | PixelFlows',
    description:
      'Scale modern WebP images to exact dimensions or percentages privately in your browser with full alpha transparency preservation and quality adjustments.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/crop-png',
    route: { kind: 'tool', presetId: 'crop-png' },
    title: 'Crop PNG Online Free – Transparent Export | PixelFlows',
    description:
      'Trim PNG graphics to exact pixel bounds or square and widescreen ratios inside your browser while keeping full alpha transparency and zero uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/crop-jpg',
    route: { kind: 'tool', presetId: 'crop-jpg' },
    title: 'Crop JPG Online Free – Precision Cropper | PixelFlows',
    description:
      'Crop JPEG photographs with exact X and Y pixel coordinates, drag handles, and aspect ratio locks locally in your browser without uploading your files.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/crop-webp',
    route: { kind: 'tool', presetId: 'crop-webp' },
    title: 'Crop WebP Online Free – Exact Framing Tool | PixelFlows',
    description:
      'Frame and cut WebP graphics directly in your browser with interactive crop handles, aspect ratio presets, and crisp instant export with zero uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/compress-jpeg',
    route: { kind: 'tool', presetId: 'compress-jpeg' },
    title: 'Compress JPEG Online – Reduce JPG Size | PixelFlows',
    description:
      'Reduce JPEG photo file sizes dramatically in your browser with live quality sliders or binary-search target KB optimization and instant file preview.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/png-compressor',
    route: { kind: 'tool', presetId: 'png-compressor' },
    title: 'PNG Compressor Online – Optimize PNG Files | PixelFlows',
    description:
      'Optimize PNG graphics locally in your browser or convert to smaller WebP and JPG files with instant side-by-side size preview and zero server uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/webp-compressor',
    route: { kind: 'tool', presetId: 'webp-compressor' },
    title: 'WebP Compressor Online – Shrink WebP Size | PixelFlows',
    description:
      'Dial in WebP compression quality or target an exact KB file size locally in your browser while preserving alpha transparency and crisp visual detail.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/png-converter',
    route: { kind: 'tool', presetId: 'png-converter' },
    title: 'PNG Converter Online – Export Lossless PNG | PixelFlows',
    description:
      'Convert JPG, WebP, GIF, and BMP files into crisp lossless PNG images instantaneously inside your browser with full privacy and zero file uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/jpg-converter',
    route: { kind: 'tool', presetId: 'jpg-converter' },
    title: 'JPG Converter Online – Export Clean JPEG | PixelFlows',
    description:
      'Convert PNG, WebP, GIF, and BMP files into universal JPG images in your browser with clean white background fill for transparent pixels and no uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/webp-converter',
    route: { kind: 'tool', presetId: 'webp-converter' },
    title: 'WebP Converter Online – Fast Web Images | PixelFlows',
    description:
      'Convert images into lightweight modern WebP format for faster website loading directly inside your browser with adjustable quality and zero uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/gif-converter',
    route: { kind: 'tool', presetId: 'gif-converter' },
    title: 'GIF Converter – Export PNG, JPG or WebP | PixelFlows',
    description:
      'Convert static GIF frames into crisp PNG, JPG, or WebP image files instantly in your browser with local processing and zero external server uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/webp-to-png',
    route: { kind: 'tool', presetId: 'webp-to-png' },
    title: 'WebP to PNG Converter – Free Local Export | PixelFlows',
    description:
      'Export WebP images as universally compatible lossless PNG files directly inside your browser while keeping alpha transparency intact and zero uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/webp-to-jpg',
    route: { kind: 'tool', presetId: 'webp-to-jpg' },
    title: 'WebP to JPG Converter – Fast Browser Tool | PixelFlows',
    description:
      'Convert WebP images into high-compatibility JPG photos privately in your browser with solid white background handling for transparent regions.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/png-to-jpg',
    route: { kind: 'tool', presetId: 'png-to-jpg' },
    title: 'PNG to JPG Converter – Clean White Fill | PixelFlows',
    description:
      'Convert PNG files into smaller JPG images locally in your browser. Transparent pixels are cleanly filled with solid white instead of turning black.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/jpg-to-png',
    route: { kind: 'tool', presetId: 'jpg-to-png' },
    title: 'JPG to PNG Converter – Free Lossless Tool | PixelFlows',
    description:
      'Convert JPEG photographs into lossless PNG files instantaneously inside your browser with full privacy, zero watermarks, and zero server uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/jpg-to-webp',
    route: { kind: 'tool', presetId: 'jpg-to-webp' },
    title: 'JPG to WebP Converter – Shrink Photos Fast | PixelFlows',
    description:
      'Shrink JPEG photos into fast-loading modern WebP files with adjustable quality sliders directly inside your browser without uploading a single file.',
    priority: '0.7',
    changefreq: 'monthly',
  },

  // Social Media Presets (0.7)
  {
    path: '/preset-instagram-post',
    route: { kind: 'tool', presetId: 'preset-instagram-post' },
    title: 'Instagram Post Resizer (1080×1080) Free | PixelFlows',
    description:
      'Resize photos to exact 1080×1080 square pixels for crisp Instagram feed posts directly inside your browser with instant download and zero uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/preset-instagram-story',
    route: { kind: 'tool', presetId: 'preset-instagram-story' },
    title: 'Instagram Story Resizer (1080×1920) Free | PixelFlows',
    description:
      'Resize images to exact 9:16 vertical 1080×1920 pixels for Instagram Stories and Reels covers locally in your browser with fast private export.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/preset-youtube-thumbnail',
    route: { kind: 'tool', presetId: 'preset-youtube-thumbnail' },
    title: 'YouTube Thumbnail Resizer (1280×720) Free | PixelFlows',
    description:
      'Resize video thumbnails to exact 16:9 HD 1280×720 pixels for YouTube uploads locally in your browser with target KB compression and zero uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/preset-facebook-cover',
    route: { kind: 'tool', presetId: 'preset-facebook-cover' },
    title: 'Facebook Cover Resizer (820×312) Free | PixelFlows',
    description:
      'Resize banners to exact 820×312 pixels tailored for sharp Facebook profile covers right inside your browser with fast, private local processing.',
    priority: '0.7',
    changefreq: 'monthly',
  },
  {
    path: '/preset-twitter-header',
    route: { kind: 'tool', presetId: 'preset-twitter-header' },
    title: 'Twitter / X Header Resizer (1500×500) | PixelFlows',
    description:
      'Resize banner images to exact 3:1 widescreen 1500×500 pixels for Twitter and X headers directly in your browser with zero account sign-ups or uploads.',
    priority: '0.7',
    changefreq: 'monthly',
  },

  // Legal & Info Pages (0.6)
  {
    path: '/about',
    route: { kind: 'page', pageId: 'about' },
    title: 'About Us – Free Local Browser Tool Suite | PixelFlows',
    description:
      'Learn about PixelFlows and our mission to deliver fast, free, and genuinely private image editing, PDF tools, and resume building inside your browser.',
    priority: '0.6',
    changefreq: 'monthly',
  },
  {
    path: '/privacy',
    route: { kind: 'page', pageId: 'privacy' },
    title: 'Privacy Policy – Local File Processing | PixelFlows',
    description:
      'Read how PixelFlows processes your images and PDFs strictly in local browser memory with zero uploads, plus disclosures on storage and ad cookies.',
    priority: '0.6',
    changefreq: 'monthly',
  },
  {
    path: '/terms',
    route: { kind: 'page', pageId: 'terms' },
    title: 'Terms of Service & User Ownership Rights | PixelFlows',
    description:
      'Review PixelFlows acceptable use guidelines, full user intellectual property ownership rights, warranty disclaimers, and limitation of liability terms.',
    priority: '0.6',
    changefreq: 'monthly',
  },
  {
    path: '/contact',
    route: { kind: 'page', pageId: 'contact' },
    title: 'Contact Support & Send Feedback Today | PixelFlows',
    description:
      'Get in touch with the PixelFlows team for support, bug reports, or feature feedback via direct email support with typical 1–2 business day replies.',
    priority: '0.6',
    changefreq: 'monthly',
  },
];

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
  return `/${presetId}`;
}

export function buildPathForPage(pageId: InfoPageId): string {
  return `/${pageId}`;
}

export function buildHashForPreset(presetId: string): string {
  const slug = presetId === 'image-resizer' ? 'resize' : buildPathForPreset(presetId).replace(/^\//, '');
  return `#/${slug}`;
}

export function buildHashForPage(pageId: InfoPageId): string {
  return `#/${pageId}`;
}

export function resolveLegacyHashToPath(rawHash: string): string | null {
  if (!rawHash || !rawHash.startsWith('#/')) return null;
  const cleaned = rawHash.replace(/^#/, '').replace(/^\/+/, '').replace(/\/+$/, '').toLowerCase();
  if (!cleaned) return '/';
  if (INFO_PAGES.has(cleaned)) return `/${cleaned}`;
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
