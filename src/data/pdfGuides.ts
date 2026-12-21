import type { PdfToolMode } from '../types/pdf';
import type { ToolGuideContent } from './toolGuides';

export const PDF_GUIDES: Record<PdfToolMode, ToolGuideContent> = {
  'pdf-editor': {
    eyebrow: 'PDF Editor Guide',
    title: 'Annotate, Sign, Draw, and Reorganize PDFs Entirely in Your Browser',
    intro:
      'Edit everyday PDF documents locally without uploading confidential contracts, invoices, or forms to remote servers. Add crisp text labels, highlight key passages, sketch freehand notes, place your signature, rotate pages, and download a fresh PDF instantly.',
    sections: [
      {
        heading: 'Direct Client-Side Editing with Zero Uploads',
        paragraphs: [
          'Your PDF opens using a local WebAssembly/JavaScript renderer directly inside browser memory. Every annotation, rectangle, freehand stroke, and signature is composited cleanly onto the original vector PDF pages when you export.',
        ],
        bullets: [
          'Add & Drag Text: Click anywhere on the page to place editable text annotations, adjust font size, color, bold weight, or whiteout backing.',
          'Highlight & Shapes: Mark important lines with translucent highlighter strips or clean rectangular callouts.',
          'Freehand Pen: Draw arrows, circles, or quick markup strokes directly over diagrams and scanned forms.',
          'Page Management: Rotate, delete, restore, reorder, or append blank pages before exporting.',
        ],
      },
    ],
  },
  'merge-pdf': {
    eyebrow: 'Merge PDF Guide',
    title: 'Combine Multiple PDFs Into One Ordered Document',
    intro:
      'Bundle reports, receipts, slide decks, and scanned attachments into a single clean PDF file while keeping original vector text, fonts, and page dimensions intact.',
    sections: [
      {
        heading: 'How to Merge Files Cleanly',
        paragraphs: [
          'Drop two or more PDFs together or append extra files at any time using the Add PDFs button. Reorder documents up or down in the queue to control the exact final page sequence.',
        ],
        bullets: [
          'Mixed page sizes (such as A4 and US Letter) are preserved automatically per page.',
          'Click any document up or down arrow to rearrange file order before merging.',
          'Everything executes in local browser memory with zero file-count paywalls.',
        ],
      },
    ],
  },
  'split-pdf': {
    eyebrow: 'Split & Extract PDF Guide',
    title: 'Extract Specific Pages or Split a PDF Into Individual Files',
    intro:
      'Pull just the pages you need from a large manual or contract—or burst every selected page into its own standalone PDF packaged inside a neat ZIP archive.',
    sections: [
      {
        heading: 'Using Page Range Expressions',
        paragraphs: [
          'Click page thumbnails to toggle them visually, or type a comma-separated range expression directly into the selector box.',
        ],
        bullets: [
          'Single pages: enter "1, 4, 7" to select only those pages.',
          'Ranges: enter "2-5" to include pages 2 through 5 inclusive.',
          'Combined: enter "1-3, 5, 8-10" to extract multiple sections at once.',
          'Export modes: choose one combined PDF or individual PDF files downloaded together as a ZIP.',
        ],
      },
    ],
  },
  'rotate-pdf': {
    eyebrow: 'Organize & Rotate PDF Guide',
    title: 'Fix Sideways Scans, Reorder Pages, and Remove Unwanted Sheets',
    intro:
      'Straighten upside-down scanned pages, drag or nudge pages into the right reading order, remove blank sheets, and insert fresh blank pages without desktop software.',
    sections: [
      {
        heading: 'Lossless Structural Page Organization',
        paragraphs: [
          'Reordering, deleting, and rotating pages modify the PDF page tree directly without rasterizing text or blurring crisp vector graphics.',
        ],
        bullets: [
          'Rotate any single page 90° left/right or rotate the entire document in one click.',
          'Soft-delete pages and restore them anytime before exporting.',
          'Add blank US Letter or A4 pages for cover sheets or divider inserts.',
        ],
      },
    ],
  },
  'watermark-pdf': {
    eyebrow: 'Watermark & Page Numbers Guide',
    title: 'Stamp Custom Watermarks and Automatic Page Numbering',
    intro:
      'Protect drafts with semi-transparent diagonal watermarks and add consistent page numbering across multi-page packets, handouts, and legal briefs.',
    sections: [
      {
        heading: 'Best Practices for Readable Overlays',
        paragraphs: [
          'Both watermark and page-number layers update live over your page preview before export so you can tune contrast, size, and placement accurately.',
        ],
        bullets: [
          'Diagonal watermarks at 15%–25% opacity keep underlying body copy easy to read.',
          'Choose from "1", "1 / N", or "Page 1 of N" numbering styles with custom starting page numbers.',
          'Pick footer or header alignment (bottom-center, bottom-right, bottom-left, top-center, or top-right).',
        ],
      },
    ],
  },
  'sign-pdf': {
    eyebrow: 'Sign PDF Guide',
    title: 'Add a Drawn or Typed Signature to Any PDF Locally',
    intro:
      'Sign agreements, permission slips, and approval forms right inside your browser. Draw smoothly with a mouse or trackpad, or type your name in a clean handwritten style—your signature never leaves your device.',
    sections: [
      {
        heading: 'Flexible Signature Placement',
        paragraphs: [
          'Once created, your signature appears as a movable, resizable transparent PNG layer on the active page.',
        ],
        bullets: [
          'Pick ink color (classic black, navy blue, or royal blue) and stroke weight.',
          'Drag the signature box over the signature line and resize from the corner handle.',
          'Reuse the same signature across multiple pages during the same session.',
        ],
      },
    ],
  },
  'pdf-to-image': {
    eyebrow: 'PDF to Images Guide',
    title: 'Export PDF Pages as Crisp PNG, JPG, or WebP Images',
    intro:
      'Convert slides, flyers, receipts, or document pages into high-resolution image files ready for presentations, messaging apps, and websites.',
    sections: [
      {
        heading: 'Resolution & Format Selection',
        paragraphs: [
          'Pages are rendered locally onto HTML5 Canvas at your selected scale factor, then packaged individually or as one ZIP download.',
        ],
        bullets: [
          'PNG: Crisp, lossless output ideal for text-heavy documents, diagrams, and slides.',
          'JPG / WebP: Compact file sizes ideal for photos, brochures, and email sharing.',
          'Scale: 1× matches standard 72 DPI screen sizing; 2× or 3× produces sharp Retina-ready graphics.',
        ],
      },
    ],
    table: {
      caption: 'Recommended PDF-to-Image Export Presets',
      headers: ['Use Case', 'Scale', 'Format', 'Quality'],
      rows: [
        ['Quick Web Preview', '1× (72 DPI)', 'WebP / JPG', '80%'],
        ['Presentations & Docs', '2× (144 DPI)', 'PNG', 'Lossless'],
        ['High-Detail Archive', '3× (216 DPI)', 'PNG', 'Lossless'],
        ['Email Attachments', '1.5× (108 DPI)', 'JPG', '82%'],
      ],
    },
  },
  'image-to-pdf': {
    eyebrow: 'Images to PDF Guide',
    title: 'Turn JPG, PNG, and WebP Photos Into a Clean Multi-Page PDF',
    intro:
      'Combine scanned receipts, whiteboard photos, ID copies, or screenshots into a single shareable PDF with customizable paper sizes, margins, and automatic orientation.',
    sections: [
      {
        heading: 'Page Sizing & Orientation Tips',
        paragraphs: [
          'Arrange your uploaded images in exact order, pick Fit to Image, A4, or US Letter pages, and export immediately.',
        ],
        bullets: [
          'Fit to Image preserves every photo’s exact aspect ratio with zero borders.',
          'A4 and US Letter center images neatly inside printable margins with Auto orientation matching landscape or portrait shots.',
          'WebP, GIF, and BMP files are automatically converted to lossless PNG inside the PDF.',
        ],
      },
    ],
  },
};
