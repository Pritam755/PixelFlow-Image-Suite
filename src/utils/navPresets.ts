import type { ExportFormat, ToolMode } from '../types/editor';
import type { PdfToolMode } from '../types/pdf';

export type NavCategoryId =
  | 'resize'
  | 'crop'
  | 'compress'
  | 'convert'
  | 'pdf'
  | 'resume'
  | 'more';

export interface NavToolPreset {
  id: string;
  label: string;
  category: NavCategoryId;
  toolMode: ToolMode;
  workspaceKind?: 'image' | 'pdf' | 'resume';
  pdfMode?: PdfToolMode;
  heading: string;
  subtitle: string;
  defaultFormat?: ExportFormat;
  defaultQuality?: number;
  defaultPercentage?: number;
  socialPresetId?: string;
  forceAllowEnlarge?: boolean;
}

export interface NavMenuColumn {
  heading?: string;
  items: NavToolPreset[];
}

export interface NavMenuCategory {
  id: NavCategoryId;
  label: string;
  layout: 'single' | 'two-column';
  columns: NavMenuColumn[];
  directPreset?: NavToolPreset;
}

export const NAV_MENUS: NavMenuCategory[] = [
  {
    id: 'resize',
    label: 'Resize',
    layout: 'single',
    columns: [
      {
        items: [
          {
            id: 'image-resizer',
            label: 'Image Resizer',
            category: 'resize',
            toolMode: 'resize',
            heading: 'Easily resize images online for free.',
            subtitle:
              'Scale photos by exact pixels, print units, percentages, or social media presets directly inside your browser — zero uploads required.',
            defaultFormat: 'original',
          },
          {
            id: 'bulk-resize',
            label: 'Bulk Resize',
            category: 'resize',
            toolMode: 'bulk-resize',
            heading: 'Bulk resize multiple images at once.',
            subtitle:
              'Drop dozens of images together, apply consistent dimensions or percentage scaling, and download everything in one ZIP archive.',
            defaultFormat: 'original',
          },
          {
            id: 'resize-png',
            label: 'Resize PNG',
            category: 'resize',
            toolMode: 'resize',
            heading: 'Resize PNG images online for free.',
            subtitle:
              'Resize transparent PNG graphics locally in your browser while preserving crisp edges and full alpha transparency.',
            defaultFormat: 'image/png',
          },
          {
            id: 'resize-jpg',
            label: 'Resize JPG',
            category: 'resize',
            toolMode: 'resize',
            heading: 'Resize JPG images online for free.',
            subtitle:
              'Resize JPEG photos to exact dimensions or percentages with customizable quality — processed 100% locally.',
            defaultFormat: 'image/jpeg',
            defaultQuality: 85,
          },
          {
            id: 'resize-webp',
            label: 'Resize WebP',
            category: 'resize',
            toolMode: 'resize',
            heading: 'Resize WebP images online for free.',
            subtitle:
              'Scale modern WebP images cleanly inside your browser with full transparency and quality control.',
            defaultFormat: 'image/webp',
            defaultQuality: 85,
          },
        ],
      },
    ],
  },
  {
    id: 'crop',
    label: 'Crop',
    layout: 'single',
    columns: [
      {
        items: [
          {
            id: 'crop-image',
            label: 'Crop Image',
            category: 'crop',
            toolMode: 'crop',
            heading: 'Crop images online for free.',
            subtitle:
              'Frame your images with freeform selection, rule-of-thirds guides, and aspect ratio presets locally on your device.',
            defaultFormat: 'original',
          },
          {
            id: 'crop-png',
            label: 'Crop PNG',
            category: 'crop',
            toolMode: 'crop',
            heading: 'Crop PNG images online for free.',
            subtitle:
              'Trim PNG images to exact pixel bounds or square/widescreen ratios while keeping full alpha transparency.',
            defaultFormat: 'image/png',
          },
          {
            id: 'crop-webp',
            label: 'Crop WebP',
            category: 'crop',
            toolMode: 'crop',
            heading: 'Crop WebP images online for free.',
            subtitle:
              'Cut and frame WebP graphics right in your browser with interactive drag handles and instant export.',
            defaultFormat: 'image/webp',
            defaultQuality: 85,
          },
          {
            id: 'crop-jpg',
            label: 'Crop JPG',
            category: 'crop',
            toolMode: 'crop',
            heading: 'Crop JPG images online for free.',
            subtitle:
              'Crop JPEG photos with precision X/Y coordinates and aspect ratio locks without uploading a single byte.',
            defaultFormat: 'image/jpeg',
            defaultQuality: 88,
          },
        ],
      },
    ],
  },
  {
    id: 'compress',
    label: 'Compress',
    layout: 'single',
    columns: [
      {
        items: [
          {
            id: 'image-compressor',
            label: 'Image Compressor',
            category: 'compress',
            toolMode: 'compress',
            heading: 'Compress images online for free.',
            subtitle:
              'Shrink JPG, PNG, and WebP file sizes using adjustable quality or an exact target KB limit locally in your browser.',
            defaultQuality: 78,
          },
          {
            id: 'compress-jpeg',
            label: 'Compress JPEG',
            category: 'compress',
            toolMode: 'compress',
            heading: 'Compress JPEG images online for free.',
            subtitle:
              'Reduce JPG photo file sizes dramatically with custom quality or binary-search target KB compression.',
            defaultFormat: 'image/jpeg',
            defaultQuality: 75,
          },
          {
            id: 'png-compressor',
            label: 'PNG Compressor',
            category: 'compress',
            toolMode: 'compress',
            heading: 'Optimize PNG images online for free.',
            subtitle:
              'Optimize PNG images locally or convert to smaller WebP/JPG output with full visual preview.',
            defaultFormat: 'image/png',
          },
          {
            id: 'webp-compressor',
            label: 'WebP Compressor',
            category: 'compress',
            toolMode: 'compress',
            heading: 'Compress WebP images online for free.',
            subtitle:
              'Dial in WebP quality or hit an exact KB file size target while preserving transparency.',
            defaultFormat: 'image/webp',
            defaultQuality: 75,
          },
        ],
      },
    ],
  },
  {
    id: 'convert',
    label: 'Convert',
    layout: 'two-column',
    columns: [
      {
        items: [
          {
            id: 'image-converter',
            label: 'Image Converter',
            category: 'convert',
            toolMode: 'convert',
            heading: 'Convert image formats online for free.',
            subtitle:
              'Instantly convert between JPG, PNG, and WebP locally with alpha transparency preservation or clean white backgrounds.',
            defaultFormat: 'original',
          },
          {
            id: 'png-converter',
            label: 'PNG Converter',
            category: 'convert',
            toolMode: 'convert',
            heading: 'Convert images to PNG online for free.',
            subtitle:
              'Turn JPG, WebP, GIF, or BMP files into lossless PNG images directly in your browser.',
            defaultFormat: 'image/png',
          },
          {
            id: 'jpg-converter',
            label: 'JPG Converter',
            category: 'convert',
            toolMode: 'convert',
            heading: 'Convert images to JPG online for free.',
            subtitle:
              'Convert PNG, WebP, GIF, or BMP files into universal JPG format with crisp white background fill.',
            defaultFormat: 'image/jpeg',
            defaultQuality: 88,
          },
          {
            id: 'webp-converter',
            label: 'WebP Converter',
            category: 'convert',
            toolMode: 'convert',
            heading: 'Convert images to WebP online for free.',
            subtitle:
              'Convert images into lightweight modern WebP format for faster websites — processed locally.',
            defaultFormat: 'image/webp',
            defaultQuality: 85,
          },
          {
            id: 'gif-converter',
            label: 'GIF Converter',
            category: 'convert',
            toolMode: 'convert',
            heading: 'Convert GIF images online for free.',
            subtitle:
              'Convert static GIF frames to crisp PNG, JPG, or WebP files instantly inside your browser.',
            defaultFormat: 'image/png',
          },
        ],
      },
      {
        items: [
          {
            id: 'webp-to-png',
            label: 'WebP to PNG',
            category: 'convert',
            toolMode: 'convert',
            heading: 'Convert WebP to PNG online for free.',
            subtitle:
              'Export WebP images as universally compatible lossless PNG files with alpha transparency intact.',
            defaultFormat: 'image/png',
          },
          {
            id: 'webp-to-jpg',
            label: 'WebP to JPG',
            category: 'convert',
            toolMode: 'convert',
            heading: 'Convert WebP to JPG online for free.',
            subtitle:
              'Convert WebP images into high-compatibility JPG files with solid white background handling.',
            defaultFormat: 'image/jpeg',
            defaultQuality: 88,
          },
          {
            id: 'png-to-jpg',
            label: 'PNG to JPG',
            category: 'convert',
            toolMode: 'convert',
            heading: 'Convert PNG to JPG online for free.',
            subtitle:
              'Convert PNG files to smaller JPG images locally, automatically filling transparent regions with solid white.',
            defaultFormat: 'image/jpeg',
            defaultQuality: 88,
          },
          {
            id: 'jpg-to-png',
            label: 'JPG to PNG',
            category: 'convert',
            toolMode: 'convert',
            heading: 'Convert JPG to PNG online for free.',
            subtitle:
              'Convert JPEG photos into lossless PNG files instantaneously inside your browser.',
            defaultFormat: 'image/png',
          },
          {
            id: 'jpg-to-webp',
            label: 'JPG to WebP',
            category: 'convert',
            toolMode: 'convert',
            heading: 'Convert JPG to WebP online for free.',
            subtitle:
              'Shrink JPEG photos into fast-loading WebP files with adjustable quality — zero uploads required.',
            defaultFormat: 'image/webp',
            defaultQuality: 82,
          },
        ],
      },
    ],
  },
  {
    id: 'pdf',
    label: 'PDF',
    layout: 'two-column',
    columns: [
      {
        heading: 'Edit & Sign',
        items: [
          {
            id: 'pdf-editor',
            label: 'PDF Editor',
            category: 'pdf',
            toolMode: 'resize',
            workspaceKind: 'pdf',
            pdfMode: 'pdf-editor',
            heading: 'Edit PDF files online for free.',
            subtitle:
              'Add text, highlights, shapes, drawings, and signatures or rotate, delete, and reorder pages directly inside your browser — zero uploads required.',
          },
          {
            id: 'sign-pdf',
            label: 'Sign PDF',
            category: 'pdf',
            toolMode: 'resize',
            workspaceKind: 'pdf',
            pdfMode: 'sign-pdf',
            heading: 'Sign PDF documents online for free.',
            subtitle:
              'Draw or type your signature locally and place it anywhere on your PDF pages with complete privacy.',
          },
          {
            id: 'watermark-pdf',
            label: 'Watermark & Numbers',
            category: 'pdf',
            toolMode: 'resize',
            workspaceKind: 'pdf',
            pdfMode: 'watermark-pdf',
            heading: 'Add watermarks and page numbers to PDF.',
            subtitle:
              'Stamp custom diagonal watermarks and automatic page numbering across every page locally in your browser.',
          },
          {
            id: 'rotate-pdf',
            label: 'Rotate & Organize PDF',
            category: 'pdf',
            toolMode: 'resize',
            workspaceKind: 'pdf',
            pdfMode: 'rotate-pdf',
            heading: 'Rotate, reorder, and delete PDF pages.',
            subtitle:
              'Fix sideways scans, rearrange page order, remove blank sheets, or insert blank pages without leaving your browser.',
          },
        ],
      },
      {
        heading: 'Combine & Convert',
        items: [
          {
            id: 'merge-pdf',
            label: 'Merge PDF',
            category: 'pdf',
            toolMode: 'resize',
            workspaceKind: 'pdf',
            pdfMode: 'merge-pdf',
            heading: 'Merge multiple PDF files into one.',
            subtitle:
              'Combine reports, invoices, and scanned PDFs in any order into a single clean document locally in your browser.',
          },
          {
            id: 'split-pdf',
            label: 'Split & Extract PDF',
            category: 'pdf',
            toolMode: 'resize',
            workspaceKind: 'pdf',
            pdfMode: 'split-pdf',
            heading: 'Split PDF or extract specific pages.',
            subtitle:
              'Select pages visually or enter ranges like 1-3, 5 to export one new PDF or individual files inside a ZIP archive.',
          },
          {
            id: 'pdf-to-image',
            label: 'PDF to Images',
            category: 'pdf',
            toolMode: 'resize',
            workspaceKind: 'pdf',
            pdfMode: 'pdf-to-image',
            heading: 'Convert PDF pages to PNG, JPG, or WebP.',
            subtitle:
              'Render every or selected PDF pages locally at up to 3× crisp resolution and download individually or as a ZIP.',
          },
          {
            id: 'image-to-pdf',
            label: 'Images to PDF',
            category: 'pdf',
            toolMode: 'resize',
            workspaceKind: 'pdf',
            pdfMode: 'image-to-pdf',
            heading: 'Convert images to a multi-page PDF.',
            subtitle:
              'Turn JPG, PNG, and WebP photos into a neatly formatted PDF with custom paper size, orientation, and margins.',
          },
        ],
      },
    ],
  },
  {
    id: 'resume',
    label: 'Resume',
    layout: 'single',
    directPreset: {
      id: 'resume-builder',
      label: 'Resume Builder',
      category: 'resume',
      toolMode: 'resize',
      workspaceKind: 'resume',
      heading: 'Build an ATS-friendly resume in minutes.',
      subtitle:
        'Create, preview, and export crisp vector PDF resumes directly in your browser — auto-saved locally with zero sign-ups.',
    },
    columns: [
      {
        items: [
          {
            id: 'resume-builder',
            label: 'Resume Builder',
            category: 'resume',
            toolMode: 'resize',
            workspaceKind: 'resume',
            heading: 'Build an ATS-friendly resume in minutes.',
            subtitle:
              'Create, preview, and export crisp vector PDF resumes directly in your browser — auto-saved locally with zero sign-ups.',
          },
        ],
      },
    ],
  },
  {
    id: 'more',
    label: 'More',
    layout: 'two-column',
    columns: [
      {
        heading: 'Utility Tools',
        items: [
          {
            id: 'color-picker',
            label: 'Color Picker',
            category: 'more',
            toolMode: 'color-picker',
            heading: 'Pick exact colors from any image.',
            subtitle:
              'Inspect any pixel locally to copy accurate HEX, RGB, and HSL values and build a custom color palette in seconds.',
          },
          {
            id: 'rotate-image',
            label: 'Rotate Image',
            category: 'more',
            toolMode: 'rotate',
            heading: 'Rotate images online for free.',
            subtitle:
              'Turn photos left or right in crisp 90° increments with instant local canvas rendering.',
          },
          {
            id: 'flip-image',
            label: 'Flip Image',
            category: 'more',
            toolMode: 'rotate',
            heading: 'Flip images horizontally or vertically.',
            subtitle:
              'Mirror any image horizontally or vertically inside your browser with zero quality loss.',
          },
          {
            id: 'image-enlarger',
            label: 'Image Enlarger',
            category: 'more',
            toolMode: 'resize',
            heading: 'Enlarge images online for free.',
            subtitle:
              'Scale images up cleanly to 150% or custom pixel dimensions using high-precision browser canvas smoothing.',
            defaultPercentage: 150,
            forceAllowEnlarge: true,
          },
          {
            id: 'bulk-batch-resize',
            label: 'Bulk Image Resizer',
            category: 'more',
            toolMode: 'bulk-resize',
            heading: 'Bulk resize multiple images at once.',
            subtitle:
              'Process an entire folder of images in one batch and download them together as a ZIP file.',
          },
        ],
      },
      {
        heading: 'Social Presets',
        items: [
          {
            id: 'preset-instagram-post',
            label: 'Instagram Post',
            category: 'more',
            toolMode: 'resize',
            heading: 'Resize for Instagram Post (1080 × 1080).',
            subtitle:
              'Pre-configured square 1080 × 1080 px dimensions for crisp Instagram feed uploads.',
            socialPresetId: 'instagram-post',
          },
          {
            id: 'preset-instagram-story',
            label: 'Instagram Story',
            category: 'more',
            toolMode: 'resize',
            heading: 'Resize for Instagram Story (1080 × 1920).',
            subtitle:
              'Pre-configured 9:16 vertical 1080 × 1920 px dimensions for Instagram Stories and Reels covers.',
            socialPresetId: 'instagram-story',
          },
          {
            id: 'preset-youtube-thumbnail',
            label: 'YouTube Thumbnail',
            category: 'more',
            toolMode: 'resize',
            heading: 'Resize for YouTube Thumbnail (1280 × 720).',
            subtitle:
              'Pre-configured 16:9 HD 1280 × 720 px dimensions ready for YouTube video thumbnails.',
            socialPresetId: 'youtube-thumbnail',
          },
          {
            id: 'preset-facebook-cover',
            label: 'Facebook Cover',
            category: 'more',
            toolMode: 'resize',
            heading: 'Resize for Facebook Cover (820 × 312).',
            subtitle:
              'Pre-configured 820 × 312 px banner dimensions tailored for Facebook profile covers.',
            socialPresetId: 'facebook-cover',
          },
          {
            id: 'preset-twitter-header',
            label: 'Twitter/X Header',
            category: 'more',
            toolMode: 'resize',
            heading: 'Resize for Twitter/X Header (1500 × 500).',
            subtitle:
              'Pre-configured 3:1 widescreen 1500 × 500 px banner dimensions for X / Twitter headers.',
            socialPresetId: 'twitter-header',
          },
        ],
      },
    ],
  },
];

export const ALL_NAV_PRESETS: NavToolPreset[] = NAV_MENUS.flatMap((cat) =>
  cat.columns.flatMap((col) => col.items)
);

export function getNavPresetById(id: string): NavToolPreset {
  return ALL_NAV_PRESETS.find((p) => p.id === id) ?? ALL_NAV_PRESETS[0];
}

export function getDefaultPresetForTool(tool: ToolMode): NavToolPreset {
  switch (tool) {
    case 'resize':
      return getNavPresetById('image-resizer');
    case 'bulk-resize':
      return getNavPresetById('bulk-resize');
    case 'crop':
      return getNavPresetById('crop-image');
    case 'compress':
      return getNavPresetById('image-compressor');
    case 'convert':
      return getNavPresetById('image-converter');
    case 'rotate':
      return getNavPresetById('rotate-image');
    case 'color-picker':
      return getNavPresetById('color-picker');
  }
}
