import {
  ALL_NAV_PRESETS,
  getNavPresetById,
  type NavToolPreset,
} from './navPresets';

export type InfoPageId = 'about' | 'privacy' | 'terms' | 'contact';

export type AppRoute =
  | { kind: 'tool'; presetId: string }
  | { kind: 'page'; pageId: InfoPageId };

export interface PageMetadata {
  title: string;
  description: string;
}

const INFO_PAGES: Set<string> = new Set(['about', 'privacy', 'terms', 'contact']);

const PRESET_TO_SLUG: Record<string, string> = {
  'image-resizer': 'resize',
  'crop-image': 'crop',
  'image-compressor': 'compress',
  'image-converter': 'convert',
  'bulk-resize': 'bulk-resize',
  'rotate-image': 'rotate',
  'color-picker': 'color-picker',
  'pdf-editor': 'pdf-editor',
  'merge-pdf': 'merge-pdf',
  'split-pdf': 'split-pdf',
  'rotate-pdf': 'rotate-pdf',
  'watermark-pdf': 'watermark-pdf',
  'sign-pdf': 'sign-pdf',
  'pdf-to-image': 'pdf-to-image',
  'image-to-pdf': 'image-to-pdf',
  'resume-builder': 'resume-builder',
};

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
  rotate: 'rotate-image',
  'rotate-flip': 'rotate-image',
  'rotate-image': 'rotate-image',
  'flip-image': 'flip-image',
  'color-picker': 'color-picker',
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

export function buildHashForPreset(presetId: string): string {
  const slug = PRESET_TO_SLUG[presetId] ?? presetId;
  return `#/${slug}`;
}

export function buildHashForPage(pageId: InfoPageId): string {
  return `#/${pageId}`;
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

const TOOL_SEO_METADATA: Record<string, PageMetadata> = {
  'image-resizer': {
    title: 'Resize Image Online Free - Fast Browser Image Resizer',
    description:
      'Resize images online for free by exact pixels, 96 DPI print units, percentage, or social presets. 100% browser-based processing with zero uploads.',
  },
  'bulk-resize': {
    title: 'Bulk Image Resizer Online - Batch Resize & Export ZIP',
    description:
      'Resize dozens of JPG, PNG, and WebP photos at once locally in your browser and download the entire resized batch as a single ZIP archive.',
  },
  'crop-image': {
    title: 'Crop Image Online Free - Exact Aspect Ratio Photo Cropper',
    description:
      'Crop JPG, PNG, and WebP images online with freeform drag handles, rule-of-thirds guides, and 1:1, 16:9, 4:3, and 9:16 aspect ratio presets.',
  },
  'image-compressor': {
    title: 'Compress Image Online - Reduce JPG, PNG & WebP File Size',
    description:
      'Compress images locally in your browser using custom quality controls or binary-search target KB optimization with zero quality guesswork.',
  },
  'image-converter': {
    title: 'Image Converter Online - Convert JPG, PNG & WebP Free',
    description:
      'Convert images between JPG, PNG, and WebP instantly inside your browser. Preserves alpha transparency for PNG/WebP and clean white fills for JPG.',
  },
  'rotate-image': {
    title: 'Rotate & Flip Image Online Free - Browser Photo Transform',
    description:
      'Rotate photos left or right in crisp 90° increments or mirror horizontally and vertically directly inside your browser with zero uploads.',
  },
  'flip-image': {
    title: 'Flip Image Horizontally or Vertically Online Free',
    description:
      'Mirror any JPG, PNG, or WebP photo horizontally or vertically in milliseconds directly inside your browser.',
  },
  'color-picker': {
    title: 'Image Color Picker Online - Extract HEX, RGB & HSL Values',
    description:
      'Inspect any pixel locally from an uploaded image to copy accurate HEX, RGB, and HSL color codes and build a custom swatch palette.',
  },
  'pdf-editor': {
    title: 'Free PDF Editor Online - Annotate, Sign & Edit PDF Locally',
    description:
      'Edit PDF files directly in your browser. Add text, highlights, shapes, freehand drawings, signatures, and reorganize pages with zero uploads.',
  },
  'merge-pdf': {
    title: 'Merge PDF Online Free - Combine Multiple PDFs Locally',
    description:
      'Combine multiple PDF documents in any order into one clean file directly inside your browser without uploading a single byte.',
  },
  'split-pdf': {
    title: 'Split & Extract PDF Pages Online Free - Private Browser Tool',
    description:
      'Extract selected pages or split a PDF into individual files packaged as a ZIP archive locally inside your browser.',
  },
  'rotate-pdf': {
    title: 'Rotate & Organize PDF Pages Online Free',
    description:
      'Rotate individual or all PDF pages 90°, reorder pages, remove blank sheets, and insert blank pages locally in your browser.',
  },
  'watermark-pdf': {
    title: 'Add Watermark & Page Numbers to PDF Online Free',
    description:
      'Stamp custom text watermarks and automatic page numbers across multi-page PDF documents privately inside your browser.',
  },
  'sign-pdf': {
    title: 'Sign PDF Online Free - Draw or Type Your Signature Locally',
    description:
      'Add a drawn or typed signature to any PDF document directly in your browser. Zero uploads, zero accounts.',
  },
  'pdf-to-image': {
    title: 'PDF to Images Converter - Export PDF to PNG, JPG & WebP',
    description:
      'Convert PDF pages to high-resolution PNG, JPG, or WebP images locally and download individually or as a ZIP archive.',
  },
  'image-to-pdf': {
    title: 'Images to PDF Converter - JPG, PNG & WebP to PDF Free',
    description:
      'Combine JPG, PNG, and WebP images into a clean A4, US Letter, or fit-to-image PDF document locally inside your browser.',
  },
  'resume-builder': {
    title: 'Free Resume Builder - Create ATS-Friendly PDF Resumes | PixelFlows',
    description:
      'Build clean, modern, ATS-friendly resumes directly inside your browser. Choose templates, customize colors, auto-save drafts locally, and download crisp vector PDFs.',
  },
};

const PAGE_SEO_METADATA: Record<InfoPageId, PageMetadata> = {
  about: {
    title: 'About Us - PixelFlows Browser Utility Suite',
    description:
      'Learn about PixelFlows’ mission to deliver fast, private, free image editing, PDF tools, and resume building powered 100% locally in your browser.',
  },
  privacy: {
    title: 'Privacy Policy - PixelFlows Local Browser Processing',
    description:
      'Read how PixelFlows keeps your files 100% private in local browser memory, plus transparent disclosures on analytics, storage, and ad cookies.',
  },
  terms: {
    title: 'Terms of Service - PixelFlows',
    description:
      'Review PixelFlows’ acceptable use terms, user intellectual property ownership rights, warranty disclaimers, and limitation of liability.',
  },
  contact: {
    title: 'Contact Support - PixelFlows',
    description:
      'Get in touch with the PixelFlows team for support, bug reports, or feature feedback. Direct email support and fast response times.',
  },
};

export function getMetadataForRoute(route: AppRoute): PageMetadata {
  if (route.kind === 'page') {
    return PAGE_SEO_METADATA[route.pageId];
  }

  const exact = TOOL_SEO_METADATA[route.presetId];
  if (exact) return exact;

  const preset: NavToolPreset = getNavPresetById(route.presetId);
  return {
    title: `${preset.label} Online Free - PixelFlows`,
    description: preset.subtitle,
  };
}
