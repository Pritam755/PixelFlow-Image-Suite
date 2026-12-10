import type { ToolMode } from '../types/editor';

export interface GuideSubsection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GuideTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface ToolGuideContent {
  eyebrow: string;
  title: string;
  intro: string;
  sections: GuideSubsection[];
  table?: GuideTable;
}

export const TOOL_GUIDES: Record<ToolMode, ToolGuideContent> = {
  resize: {
    eyebrow: 'Image Resizing Guide',
    title: 'Understanding Aspect Ratios, DPI vs. Pixels, and Social Standards',
    intro:
      'Resizing an image properly prevents blurry edges, awkward stretching, and oversized page loads. Whether you are preparing photos for a website, a printed flyer, or a social profile, mastering pixel geometry ensures crisp results every time.',
    sections: [
      {
        heading: 'How Aspect Ratios Prevent Image Distortion',
        paragraphs: [
          'An aspect ratio is the proportional relationship between an image’s width and height (such as 16:9 for widescreen video or 4:3 for standard photography). When the Aspect Ratio Lock is enabled, changing the width automatically recalculates the matching height so circles stay round and portraits never look stretched.',
        ],
        bullets: [
          'Keep Aspect Ratio Lock enabled whenever scaling photos down for blogs, newsletters, or online stores.',
          'Unlock the ratio—or crop first—when fitting a landscape photo into a square or vertical social media container.',
          'Enable “Do not enlarge if original is smaller” to protect small graphics from soft upscaling artifacts.',
        ],
      },
      {
        heading: 'DPI vs. Pixels: Screen vs. Print Sizing',
        paragraphs: [
          'Digital screens only care about total pixel dimensions (for example, 1280 × 720 px). Physical units like inches, centimeters, and millimeters rely on Dots Per Inch (DPI) to translate physical measurements into pixels. ImageResizer calculates physical print units using the web-standard 96 DPI scale (1 inch = 96 px, 1 cm ≈ 37.8 px).',
        ],
        bullets: [
          'For websites, email headers, and presentations, always specify exact pixels (px) or a scale percentage.',
          'For desktop office documents and quick print layouts, switch the unit selector to cm, mm, or inches.',
          'For commercial high-resolution print (300 DPI), multiply your desired inch dimensions by 300 and enter the resulting pixels directly.',
        ],
      },
    ],
    table: {
      caption: 'Recommended Social Media Dimension Standards',
      headers: ['Platform & Placement', 'Exact Dimensions', 'Aspect Ratio', 'Best Format'],
      rows: [
        ['Instagram Feed Post', '1080 × 1080 px', '1:1 (Square)', 'JPG / WebP'],
        ['Instagram Story & Reels', '1080 × 1920 px', '9:16 (Vertical)', 'JPG / PNG'],
        ['YouTube Video Thumbnail', '1280 × 720 px', '16:9 (HD)', 'JPG / WebP'],
        ['Facebook Profile Cover', '820 × 312 px', '~2.63:1', 'PNG / JPG'],
        ['Twitter / X Header Banner', '1500 × 500 px', '3:1 (Wide)', 'JPG / PNG'],
      ],
    },
  },
  crop: {
    eyebrow: 'Image Cropping Guide',
    title: 'Framing, Standard Aspect Ratios, and Lossless Browser Cropping',
    intro:
      'Cropping removes distracting borders and guides the viewer’s eye directly toward your subject. Because ImageResizer extracts the selected rectangle directly from the decoded source pixels inside your browser, there are zero round-trip uploads or intermediate re-compression artifacts.',
    sections: [
      {
        heading: 'Composition and the Rule of Thirds',
        paragraphs: [
          'When you switch to Crop mode, a 3×3 rule-of-thirds grid overlays your active selection. Positioning key visual anchors—such as a person’s eyes, a product silhouette, or a horizon line—along those intersecting lines creates more balanced, natural framing than dead-center placement.',
        ],
        bullets: [
          'Drag inside the selection box to pan the crop window while keeping your chosen dimensions locked.',
          'Drag any of the eight corner or edge handles to fine-tune framing smoothly with mouse or touch.',
          'Use the live X, Y, Width, and Height inputs for pixel-exact UI screenshots and product grids.',
        ],
      },
      {
        heading: 'Choosing the Right Aspect Ratio Preset',
        paragraphs: [
          'Locking your crop selection to a standard ratio guarantees consistent thumbnail grids across websites, portfolios, and social feeds without automatic platform trimming.',
        ],
        bullets: [
          '1:1 (Square): Ideal for avatars, e-commerce product thumbnails, and Instagram grid tiles.',
          '16:9 (Widescreen): Standard for YouTube thumbnails, hero banners, and slide decks.',
          '4:3 (Classic): Great for editorial blog illustrations, tablets, and camera stills.',
          '9:16 (Vertical): Built for mobile stories, short-form video covers, and phone wallpapers.',
        ],
      },
      {
        heading: 'Lossless Pixel Extraction in the Browser',
        paragraphs: [
          'Cropping copies the exact pixel coordinates from your original image onto a clean HTML5 Canvas surface. If you export as PNG (or Original for PNG sources), every pixel inside your crop region remains 100% lossless with full alpha transparency preserved.',
        ],
      },
    ],
  },
  compress: {
    eyebrow: 'Image Compression Guide',
    title: 'Lossy vs. Lossless Compression and Target KB Optimization',
    intro:
      'Heavy, unoptimized images are the single biggest cause of slow web pages and rejected email or portal uploads. Understanding how modern encoders trade invisible detail for smaller byte counts lets you shrink files by 50–80% while keeping visuals crisp.',
    sections: [
      {
        heading: 'Lossy vs. Lossless Compression Explained',
        paragraphs: [
          'Image formats shrink data using two fundamentally different approaches. Choosing the right one depends on whether your image is a photograph or a sharp graphic with transparency.',
        ],
        bullets: [
          'Lossy Compression (JPG & WebP): Discards subtle color variations the human eye rarely notices. Between 75% and 85% quality, photos typically drop by 60–75% in file size with virtually indistinguishable visual fidelity.',
          'Lossless Compression (PNG): Preserves every pixel bit-for-bit, including sharp text edges and transparent backgrounds. File sizes remain larger on photographs, so switching photographic PNGs to WebP or JPG yields dramatic savings.',
        ],
      },
      {
        heading: 'How Target File Size (KB) Binary-Search Optimization Works',
        paragraphs: [
          'Many government forms, job portals, and CMS uploads enforce strict limits such as “under 100 KB” or “under 250 KB.” Instead of guessing quality percentages repeatedly, entering a Target File Size (KB) runs an automated local binary-search loop.',
        ],
        bullets: [
          'The canvas first tests high quality (96%). If the image already fits under your KB target, it finishes immediately at maximum sharpness.',
          'Otherwise, the engine performs up to 9 binary-search passes across quality levels (5% to 96%) to pinpoint the highest visual quality whose encoded byte count sits at or just below your target KB.',
          'For the cleanest results on very strict KB limits (like 50 KB), combine a slight pixel dimension reduction with Target File Size compression in JPG or WebP.',
        ],
      },
    ],
  },
  convert: {
    eyebrow: 'Format Conversion Guide',
    title: 'Comparing JPG, PNG, and WebP for Web and Everyday Sharing',
    intro:
      'Picking the right file format impacts both visual clarity and page speed. ImageResizer converts between JPG, PNG, and WebP locally in milliseconds—preserving alpha transparency where supported and cleanly filling transparent regions with solid white (#FFFFFF) when exporting to JPG.',
    sections: [
      {
        heading: 'When to Convert Between Formats',
        paragraphs: [
          'No single format wins every scenario. Use the comparison table below to match your image type to the ideal export format.',
        ],
        bullets: [
          'Convert PNG to JPG when a screenshot or photograph without transparency needs a much smaller file size for email or upload limits.',
          'Convert JPG or PNG to WebP for modern websites—WebP supports both alpha transparency and 25–35% smaller files than equivalent JPGs.',
          'Convert WebP to PNG or JPG when uploading to legacy apps, print vendors, or older office tools that do not accept WebP files.',
        ],
      },
    ],
    table: {
      caption: 'JPG vs. PNG vs. WebP Feature Comparison',
      headers: ['Feature', 'JPG / JPEG', 'PNG', 'WebP'],
      rows: [
        ['Transparency (Alpha)', 'No (filled with #FFFFFF)', 'Yes (Full alpha)', 'Yes (Full alpha)'],
        ['Compression Type', 'Lossy', 'Lossless', 'Lossy & Lossless'],
        ['Typical Photo File Size', 'Small', 'Large', 'Smallest (~25–35% smaller)'],
        ['Best Used For', 'Photos & social uploads', 'Logos, UI & sharp text', 'Modern websites & blogs'],
        ['Browser Compatibility', 'Universal (100%)', 'Universal (100%)', 'All modern browsers (97%+)'],
      ],
    },
  },
  'bulk-resize': {
    eyebrow: 'Batch Processing Guide',
    title: 'How to Bulk Resize Dozens of Photos and Export a Single .ZIP',
    intro:
      'Preparing an entire product catalog, event gallery, or blog post folder one photo at a time wastes hours. ImageResizer’s local batch engine processes multiple files sequentially in browser memory and packages them into a single clean ZIP archive.',
    sections: [
      {
        heading: 'Step-by-Step Batch Workflow',
        paragraphs: [
          'Follow this repeatable workflow to normalize mixed-size photo folders cleanly without distorting portrait and landscape shots.',
        ],
        bullets: [
          'Step 1 — Select or Drop Your Folder Contents: Click “Select Images” and highlight multiple files at once, or drag an entire selection straight into the dropzone. Use “+ Add More Images” in the top strip anytime to append more files.',
          'Step 2 — Choose Proportional Scaling: Select “By Percentage” (such as 50%) to scale every photo uniformly, or enter a target Width with Aspect Ratio Lock enabled so secondary images with different orientations keep their own natural aspect ratios automatically.',
          'Step 3 — Set Unified Format & Quality: Pick WebP or JPG at 80–85% quality (or enter a Target File Size in KB) so every image in the batch follows identical web-ready export standards.',
          'Step 4 — Process & Download All as ZIP: Click “Process N Images” to render all files locally. On the results screen, inspect individual size savings and click “Download All as ZIP” to save a neatly deduplicated imageresizer-batch.zip archive.',
        ],
      },
    ],
  },
  rotate: {
    eyebrow: 'Image Orientation Guide',
    title: 'Fixing Sideways Photos with Clean 90° Rotation and Mirroring',
    intro:
      'Photos taken on phones often rely on hidden EXIF orientation tags that certain web platforms ignore, causing uploads to appear sideways or upside down. Baking rotation and flips directly into the image pixels guarantees consistent display everywhere.',
    sections: [
      {
        heading: 'Rotate vs. Flip: When to Use Each',
        paragraphs: [
          'Every transform previews instantaneously on the HTML5 Canvas and updates output pixel dimensions automatically when rotating by 90° or 270°.',
        ],
        bullets: [
          'Rotate Left / Right 90°: Corrects sideways camera captures or converts landscape shots to upright portrait orientation.',
          'Flip Horizontal: Mirrors an image left-to-right—perfect for fixing reversed front-camera selfies or balancing directional layout graphics.',
          'Flip Vertical: Mirrors an image top-to-bottom for reflection effects or inverted scanned documents.',
        ],
      },
    ],
  },
  'color-picker': {
    eyebrow: 'Color Inspection Guide',
    title: 'Sampling Accurate HEX, RGB, and HSL Values Locally',
    intro:
      'Extract exact brand colors, background hex codes, and accent shades straight from screenshots, logos, or photography without opening heavyweight desktop design software.',
    sections: [
      {
        heading: 'Understanding HEX, RGB, and HSL Color Formats',
        paragraphs: [
          'Hover over your uploaded image to preview live pixel values and click any spot to save it to your clickable swatch palette.',
        ],
        bullets: [
          'HEX (#2563EB): Six-character hexadecimal notation standard across CSS, Figma, and web design systems.',
          'RGB (rgb(37, 99, 235)): Direct Red, Green, and Blue channel intensities (0–255) used in digital displays and canvas APIs.',
          'HSL (hsl(221, 83%, 53%)): Hue, Saturation, and Lightness—ideal for creating lighter tints or darker hover states systematically.',
        ],
      },
    ],
  },
};
