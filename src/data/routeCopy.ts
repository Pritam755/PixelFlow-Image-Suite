export interface HowToStep {
  number: '1' | '2' | '3';
  title: string;
  description: string;
}

export interface HowToGuide {
  heading: string;
  subtitle: string;
  steps: [HowToStep, HowToStep, HowToStep];
}

export type FeatureIconKey =
  | 'sparkles'
  | 'zap'
  | 'sliders'
  | 'globe'
  | 'shield'
  | 'user';

export interface FeatureCardCopy {
  icon: FeatureIconKey;
  title: string;
  description: string;
}

export interface FeatureSectionCopy {
  heading: string;
  subtitle: string;
  cards: [
    FeatureCardCopy,
    FeatureCardCopy,
    FeatureCardCopy,
    FeatureCardCopy,
    FeatureCardCopy,
    FeatureCardCopy,
  ];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqSectionCopy {
  heading: string;
  subtitle: string;
  items: FaqItem[];
}

export interface RouteCopyEntry {
  howTo: HowToGuide;
  features: FeatureSectionCopy;
  faq: FaqSectionCopy;
}

const IMAGE_FEATURES: FeatureSectionCopy = {
  heading: 'Built for Speed, Quality, and Privacy',
  subtitle:
    'Everything you need for everyday image preparation without leaving your browser.',
  cards: [
    {
      icon: 'sparkles',
      title: 'Perfect Quality',
      description:
        'High-precision progressive HTML5 canvas smoothing keeps edges sharp and colors faithful at every dimension.',
    },
    {
      icon: 'zap',
      title: 'Lightning Fast',
      description:
        'Zero server uploads or queue wait times. Every resize, crop, and compression finishes locally in milliseconds.',
    },
    {
      icon: 'sliders',
      title: 'Easy To Use',
      description:
        'Intuitive controls for pixels, centimeters, inches, percentages, aspect-ratio locking, and social media presets.',
    },
    {
      icon: 'globe',
      title: 'Works Anywhere',
      description:
        'Runs smoothly across modern desktop, tablet, and mobile browsers on macOS, Windows, Linux, iOS, and Android.',
    },
    {
      icon: 'shield',
      title: 'Privacy Guaranteed',
      description:
        'Your images never leave your device. All decoding, editing, and ZIP packaging happen strictly inside your browser memory.',
    },
    {
      icon: 'user',
      title: 'No Account Needed',
      description:
        'Unlimited single and batch processing with zero sign-ups, zero watermarks, and zero paywalls.',
    },
  ],
};

const PDF_FEATURES: FeatureSectionCopy = {
  heading: 'Built for Fast, Private PDF Workflows',
  subtitle:
    'Handle contracts, forms, and multi-page documents directly inside your browser with zero uploads.',
  cards: [
    {
      icon: 'sparkles',
      title: 'Vector Fidelity',
      description:
        'Structural page operations preserve crisp text, embedded fonts, and original page dimensions without blurring.',
    },
    {
      icon: 'zap',
      title: 'Instant Processing',
      description:
        'No waiting in upload queues. Open, edit, combine, and export multi-page PDFs locally in seconds.',
    },
    {
      icon: 'sliders',
      title: 'Precise Page Controls',
      description:
        'Reorder pages, rotate individual sheets, apply clean overlays, and dial in ranges with immediate live preview.',
    },
    {
      icon: 'globe',
      title: 'Works Anywhere',
      description:
        'Runs smoothly across modern desktop, tablet, and mobile browsers on macOS, Windows, Linux, iOS, and Android.',
    },
    {
      icon: 'shield',
      title: 'Complete Confidentiality',
      description:
        'Your PDF documents never leave your device. Every page operation runs strictly inside local browser memory.',
    },
    {
      icon: 'user',
      title: 'No Account or Limits',
      description:
        'Process as many PDF files as you need with zero sign-ups, zero forced watermarks, and zero paywalls.',
    },
  ],
};

const PDF_IMAGE_FEATURES: FeatureSectionCopy = {
  heading: 'Built for Clean PDF and Image Conversions',
  subtitle:
    'Convert between PDF documents and JPG, PNG, or WebP files locally without uploading a single byte.',
  cards: [
    {
      icon: 'sparkles',
      title: 'Crisp Resolution',
      description:
        'Export sharp PNG, JPG, or WebP pages at up to 3× scale, or embed photos cleanly with matched orientation and margins.',
    },
    {
      icon: 'zap',
      title: 'Lightning Fast',
      description:
        'Zero server uploads or queue delays. Rendering and multi-page PDF packaging happen locally in milliseconds.',
    },
    {
      icon: 'sliders',
      title: 'Flexible Layout Controls',
      description:
        'Pick exact export formats, quality settings, paper sizes (A4, US Letter, or Fit to Image), and page ordering.',
    },
    {
      icon: 'globe',
      title: 'Works Anywhere',
      description:
        'Runs smoothly across modern desktop, tablet, and mobile browsers on macOS, Windows, Linux, iOS, and Android.',
    },
    {
      icon: 'shield',
      title: 'Privacy Guaranteed',
      description:
        'Your documents and images never leave your device. All rendering and ZIP packaging stay inside browser memory.',
    },
    {
      icon: 'user',
      title: 'No Account Needed',
      description:
        'Unlimited conversions with zero sign-ups, zero watermarks, and zero paywalls.',
    },
  ],
};

const IMAGE_DEFAULT_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about formats, transparency, target file size compression, and privacy.',
  items: [
    {
      question: 'Which image formats are supported?',
      answer:
        'You can open JPG/JPEG, PNG, WebP, GIF, and BMP images directly from your device. You can export your edited images in their original format or convert them to JPG, PNG, or WebP.',
    },
    {
      question: 'Are my photos uploaded to a server?',
      answer:
        'No. Every operation runs 100% locally inside your browser using HTML5 Canvas APIs and in-memory file blobs. Your files never leave your computer or phone.',
    },
    {
      question: 'How is transparency handled when resizing or converting?',
      answer:
        'Alpha transparency is fully preserved when exporting to PNG or WebP. When exporting a transparent image to JPG (which does not support transparency), transparent areas are cleanly filled with solid white (#FFFFFF) instead of turning black.',
    },
    {
      question: 'How does the Target File Size (KB) feature work?',
      answer:
        'When you enter a target KB size for JPG or WebP exports, the editor runs a fast binary-search quality optimization loop on the canvas to find the highest visual quality that fits at or just under your target file size.',
    },
    {
      question: 'Can I resize or convert multiple images at the same time?',
      answer:
        'Yes. Select or drop multiple files at once to open them in the batch workspace strip. Once processed, you can download each image individually or click "Download All as ZIP" to get all files together.',
    },
  ],
};

const BULK_RESIZE_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about batch sizing, aspect ratio locking, output formats, and ZIP exports.',
  items: [
    {
      question: 'How many images can I resize in a single batch?',
      answer:
        'You can select or drop dozens of JPG, PNG, WebP, GIF, and BMP files together and append more anytime with the Add More Images button. Because processing runs locally, speed depends only on your device memory.',
    },
    {
      question: 'Will mixed portrait and landscape photos get stretched?',
      answer:
        'No. Keep Aspect Ratio Lock enabled or scale by percentage so every photo preserves its own natural orientation and proportions without distortion.',
    },
    {
      question: 'How are the resized files downloaded?',
      answer:
        'Once the batch finishes, you can review individual size savings, download single files, or click "Download All as ZIP" to save everything inside one deduplicated ZIP archive.',
    },
    {
      question: 'Are my batch files uploaded anywhere?',
      answer:
        'No. Every resize and ZIP archive is created strictly inside your browser memory with zero server uploads or cloud storage.',
    },
  ],
};

const CROP_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about aspect ratio locks, pixel-exact coordinates, transparency, and privacy.',
  items: [
    {
      question: 'Can I lock my crop to a specific aspect ratio?',
      answer:
        'Yes. Switch between Freeform and preset ratios including 1:1, 16:9, 4:3, and 9:16, or drag the eight corner and edge handles while keeping your framing guided by the rule-of-thirds overlay.',
    },
    {
      question: 'Can I enter exact pixel coordinates for my crop?',
      answer:
        'Yes. Type precise X, Y, Width, and Height values to isolate UI screenshots, product thumbnails, or uniform grid assets down to the single pixel.',
    },
    {
      question: 'Does cropping keep PNG or WebP transparency?',
      answer:
        'Yes. Exporting as PNG or WebP preserves full alpha transparency. Exporting to JPG fills any transparent regions with solid white (#FFFFFF).',
    },
    {
      question: 'Are my images uploaded to a server when cropping?',
      answer:
        'No. Your selected region is extracted locally on an HTML5 Canvas inside your browser, so your files never leave your device.',
    },
  ],
};

const COMPRESS_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about quality sliders, target KB limits, lossless PNG handling, and privacy.',
  items: [
    {
      question: 'How does the Target File Size (KB) setting work?',
      answer:
        'For JPG and WebP exports, the compressor runs a fast local binary-search loop across quality levels to find the highest visual quality that fits at or just under your target KB limit.',
    },
    {
      question: 'Why are compressed PNG files sometimes still large?',
      answer:
        'PNG uses lossless compression to preserve sharp text and transparency bit-for-bit. For photographs, switching the output format to JPG or WebP usually cuts file size by 60–80% while looking nearly identical.',
    },
    {
      question: 'Can I preview file size savings before downloading?',
      answer:
        'Yes. The workspace displays the original and estimated output sizes side by side so you can dial in quality or target KB before exporting.',
    },
    {
      question: 'Are my files uploaded for compression?',
      answer:
        'No. All encoding and byte-size optimization run locally in your browser with zero server uploads or watermarks.',
    },
  ],
};

const CONVERT_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about supported formats, transparency handling, quality settings, and privacy.',
  items: [
    {
      question: 'Which formats can I convert from and to?',
      answer:
        'You can open JPG/JPEG, PNG, WebP, GIF (static frame), and BMP files directly from your device and export them as JPG, PNG, or WebP.',
    },
    {
      question: 'What happens to transparent areas when converting to JPG?',
      answer:
        'JPG does not support transparency, so any transparent pixels are automatically filled with a clean solid white (#FFFFFF) background instead of turning black.',
    },
    {
      question: 'When should I pick WebP instead of PNG or JPG?',
      answer:
        'WebP combines alpha transparency with files that are typically 25–35% smaller than equivalent JPGs, making it ideal for modern websites and faster page loads.',
    },
    {
      question: 'Can I convert several files at once?',
      answer:
        'Yes. Drop multiple images together to convert them as a batch and save all outputs individually or together inside a single ZIP download.',
    },
  ],
};

const ROTATE_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about 90° rotation, mirroring, EXIF orientation, and privacy.',
  items: [
    {
      question: 'Why do sideways photos stay fixed after exporting here?',
      answer:
        'Many phones store orientation as metadata that older apps ignore. PixelFlows bakes your rotation and flips directly into the exported pixels so the orientation matches everywhere.',
    },
    {
      question: 'Can I combine rotation and flipping on the same image?',
      answer:
        'Yes. Rotate left or right in 90° increments and mirror horizontally or vertically in any order with instant live canvas preview.',
    },
    {
      question: 'Does rotating or flipping reduce image sharpness?',
      answer:
        'Orthogonal 90° rotations and horizontal/vertical mirrors preserve crisp pixel alignment. Choose PNG output if you want strictly lossless export.',
    },
    {
      question: 'Are my photos uploaded to a server?',
      answer:
        'No. Every transform executes locally inside your browser memory with zero file uploads.',
    },
  ],
};

const COLOR_PICKER_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about pixel sampling, HEX/RGB/HSL formats, swatch palettes, and privacy.',
  items: [
    {
      question: 'Which color formats can I copy?',
      answer:
        'Click any pixel in your image to inspect and copy exact HEX, RGB, and HSL values ready for CSS, design tools, and presentation decks.',
    },
    {
      question: 'Can I save multiple colors from the same image?',
      answer:
        'Yes. Every clicked spot is added to your session swatch palette so you can compare tones and copy codes without re-sampling.',
    },
    {
      question: 'Does the color picker work with transparent PNG and WebP files?',
      answer:
        'Yes. Pixel values are read straight from the local HTML5 Canvas decoded inside your browser without altering your original file.',
    },
    {
      question: 'Are uploaded screenshots or brand assets sent to a server?',
      answer:
        'No. Sampling happens 100% locally on your device with zero uploads or account requirements.',
    },
  ],
};

const ENLARGER_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about upscaling limits, aspect ratios, smoothing quality, and privacy.',
  items: [
    {
      question: 'How does enlarging work in the browser?',
      answer:
        'PixelFlows uses high-precision progressive HTML5 Canvas resampling with enlargement unlocked (pre-set to 150%) so you can scale small graphics to custom pixel widths or percentages smoothly.',
    },
    {
      question: 'Will enlarging keep my image proportions intact?',
      answer:
        'Yes. With Aspect Ratio Lock enabled, raising either the width, height, or percentage scales the matching dimension proportionally so shapes never stretch.',
    },
    {
      question: 'Which output format preserves enlarged edges best?',
      answer:
        'For icons, screenshots, and graphics with sharp text, choose PNG to avoid lossy compression artifacts. For larger photographs, JPG or WebP keeps file sizes manageable.',
    },
    {
      question: 'Are my files uploaded when enlarging?',
      answer:
        'No. Every upscale runs strictly inside local browser memory with zero server uploads.',
    },
  ],
};

const PDF_EDITOR_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about local PDF annotations, signatures, page edits, and document privacy.',
  items: [
    {
      question: 'What edits can I make inside the PDF Editor?',
      answer:
        'You can add and drag text labels (with optional whiteout backing), highlight passages, draw rectangles or freehand pen strokes, place a signature, and rotate, reorder, delete, or insert blank pages.',
    },
    {
      question: 'Are my PDF documents uploaded to a server?',
      answer:
        'No. Every PDF opens, renders, and exports locally inside your browser memory. Confidential contracts, invoices, and forms never leave your device.',
    },
    {
      question: 'Are edited pages kept sharp and readable?',
      answer:
        'Yes. Annotations and signatures are layered cleanly onto the original vector PDF pages when exported, keeping existing text crisp.',
    },
    {
      question: 'Do I need an account or paid plan to export?',
      answer:
        'No. You can edit and download as many PDFs as you need with zero sign-ups, zero forced watermarks, and zero paywalls.',
    },
  ],
};

const MERGE_PDF_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about combining PDF files, mixed page sizes, ordering, and document privacy.',
  items: [
    {
      question: 'Can I merge PDFs that have different page sizes?',
      answer:
        'Yes. Mixed dimensions—such as US Letter and A4—are preserved per page in the combined PDF instead of being cropped or rescaled.',
    },
    {
      question: 'How do I change the order of documents before merging?',
      answer:
        'Use the up and down arrow controls on each queued PDF file to arrange the exact sequence, or click Add PDFs to append additional documents anytime.',
    },
    {
      question: 'Does merging flatten or blur existing PDF text?',
      answer:
        'No. Pages are copied directly at the PDF document level, preserving original vector text, fonts, and crisp layouts.',
    },
    {
      question: 'Are my PDFs uploaded anywhere when combining them?',
      answer:
        'No. All files are combined locally inside your browser memory with zero server uploads.',
    },
  ],
};

const SPLIT_PDF_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about page range syntax, single vs. ZIP exports, and document privacy.',
  items: [
    {
      question: 'What page range syntax can I type?',
      answer:
        'Enter single pages like "1, 4, 7", contiguous ranges like "2-5", or combined expressions like "1-3, 5, 8-10" to highlight the exact pages you want to extract.',
    },
    {
      question: 'Can I export every extracted page as its own PDF?',
      answer:
        'Yes. Choose between saving all selected pages together as one clean PDF or splitting each selected page into a separate PDF packaged inside a single ZIP download.',
    },
    {
      question: 'Does splitting keep original text selectable?',
      answer:
        'Yes. Extracted pages are copied structurally from the source PDF, preserving original selectable text and crisp vector layout.',
    },
    {
      question: 'Are my files uploaded to split a PDF?',
      answer:
        'No. Page extraction and ZIP packaging execute strictly inside local browser memory.',
    },
  ],
};

const ROTATE_PDF_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about rotating scans, reordering sheets, deleting pages, and document privacy.',
  items: [
    {
      question: 'Can I rotate just one sideways page instead of the whole PDF?',
      answer:
        'Yes. Rotate any individual page 90° left or right directly from its thumbnail, or rotate every page in the document together in a single click.',
    },
    {
      question: 'What happens if I delete a page by mistake?',
      answer:
        'Deletions are soft-toggled inside the workspace, so you can restore any removed page immediately before exporting your final PDF.',
    },
    {
      question: 'Can I insert blank pages as dividers or cover sheets?',
      answer:
        'Yes. Insert blank US Letter or A4 pages and drag or nudge them into any position before downloading.',
    },
    {
      question: 'Does rotating or reordering reduce PDF quality?',
      answer:
        'No. Structural changes update the PDF page tree directly without rasterizing text or blurring crisp graphics.',
    },
  ],
};

const WATERMARK_PDF_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about diagonal watermarks, page numbering styles, placement, and privacy.',
  items: [
    {
      question: 'Which page numbering formats are available?',
      answer:
        'Choose from "1", "1 / N", or "Page 1 of N" numbering styles, set a custom starting page number, and align them to the footer or header.',
    },
    {
      question: 'Will my watermark make the underlying PDF text hard to read?',
      answer:
        'No. Adjust text opacity (15%–25% works well for diagonal drafts), size, and position while checking the live preview before exporting.',
    },
    {
      question: 'Can I apply both a watermark and page numbers at the same time?',
      answer:
        'Yes. Both overlay layers update live together over your document preview and export cleanly onto every included page.',
    },
    {
      question: 'Are confidential drafts uploaded to a server?',
      answer:
        'No. Watermarking and numbering run 100% locally inside your browser memory with zero uploads.',
    },
  ],
};

const SIGN_PDF_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about drawn or typed signatures, placement, privacy, and exports.',
  items: [
    {
      question: 'Can I draw my signature or type my name?',
      answer:
        'Yes. Draw smoothly with a mouse, trackpad, or touch screen, or type your name in a handwritten script style. Pick black, navy blue, or royal blue ink before placing it.',
    },
    {
      question: 'Can I reposition, resize, or reuse my signature?',
      answer:
        'Yes. Drag the signature anywhere on the page, resize it from the corner handle to fit the signature line, and reuse the same signature across multiple pages in your session.',
    },
    {
      question: 'Does my signature leave my computer or phone?',
      answer:
        'No. Signature creation and PDF embedding happen strictly inside your browser memory. Nothing is saved to a remote server.',
    },
    {
      question: 'Do I need to create an account to sign a document?',
      answer:
        'No. Sign and download unlimited PDF files with zero sign-ups, zero watermarks, and zero paywalls.',
    },
  ],
};

const PDF_TO_IMAGE_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about PNG/JPG/WebP output, scale resolution, ZIP downloads, and privacy.',
  items: [
    {
      question: 'Which image format should I choose when exporting PDF pages?',
      answer:
        'Choose PNG for crisp text-heavy documents, diagrams, and slides. Choose JPG or WebP for smaller file sizes suited to email attachments and web previews.',
    },
    {
      question: 'What does the 1×, 2×, or 3× scale option do?',
      answer:
        '1× renders at standard 72 DPI screen sizing, while 2× (144 DPI) and 3× (216 DPI) produce sharper Retina-ready images ideal for presentations and archives.',
    },
    {
      question: 'Can I convert specific pages instead of the entire PDF?',
      answer:
        'Yes. Select only the pages you need, then download each rendered image individually or save them all together inside a single ZIP archive.',
    },
    {
      question: 'Are my PDF pages uploaded to a server?',
      answer:
        'No. Pages are rendered locally onto HTML5 Canvas inside your browser memory with zero uploads.',
    },
  ],
};

const IMAGE_TO_PDF_FAQ: FaqSectionCopy = {
  heading: 'Frequently Asked Questions',
  subtitle:
    'Answers about paper sizes, orientation, supported image formats, and privacy.',
  items: [
    {
      question: 'Which image formats can I turn into a PDF?',
      answer:
        'You can add JPG/JPEG, PNG, WebP, GIF, and BMP files. WebP, GIF, and BMP images are automatically embedded cleanly as lossless PNG pages inside the PDF.',
    },
    {
      question: 'How do Fit to Image, A4, and US Letter sizing differ?',
      answer:
        'Fit to Image matches each page to the exact aspect ratio of its photo with zero borders. A4 and US Letter center images neatly inside printable margins with automatic portrait or landscape orientation.',
    },
    {
      question: 'Can I rearrange photos before exporting the PDF?',
      answer:
        'Yes. Reorder your queued images in the workspace until the page sequence looks right, then export your multi-page PDF immediately.',
    },
    {
      question: 'Are my photos uploaded to a server?',
      answer:
        'No. PDF assembly runs 100% locally inside your browser memory with zero server uploads.',
    },
  ],
};

const SOCIAL_PRESET_FAQ = (platform: string, dims: string, ratio: string): FaqSectionCopy => ({
  heading: 'Frequently Asked Questions',
  subtitle: `Answers about ${platform} dimensions (${dims}), cropping vs. scaling, and privacy.`,
  items: [
    {
      question: `Why does ${platform} recommend ${dims}?`,
      answer: `Uploading at exact ${dims} (${ratio}) prevents automatic platform resizing or heavy re-compression, keeping text, faces, and focal details crisp.`,
    },
    {
      question: 'Can I adjust quality or hit a target KB size after resizing?',
      answer:
        'Yes. After loading your image, adjust the JPG or WebP quality slider or enter a target file size in KB inside the right-hand controls panel.',
    },
    {
      question: 'What if my photo has a different aspect ratio?',
      answer:
        'Switch to Crop mode inside the workspace to frame your subject cleanly before exporting at exact pixel dimensions so nothing gets stretched.',
    },
    {
      question: 'Are my images uploaded to a server?',
      answer:
        'No. Resizing, optional cropping, and export happen strictly inside your browser memory with zero uploads.',
    },
  ],
});

export const ROUTE_HOW_TO_GUIDES: Record<string, HowToGuide> = {
  // Homepage
  '/': {
    heading: 'How to Edit Your Images in 3 Steps',
    subtitle: 'Fast, predictable local processing from selection to download.',
    steps: [
      {
        number: '1',
        title: 'Select your images',
        description:
          'Click "Select Images" or drag and drop one or multiple JPG, PNG, WebP, GIF, or BMP files straight from your computer.',
      },
      {
        number: '2',
        title: 'Choose size & settings',
        description:
          'Adjust pixel dimensions, percentages, crop bounds, rotation, format, quality, or an exact target file size in KB.',
      },
      {
        number: '3',
        title: 'Download instantly',
        description:
          'Export individual edited images or save your entire processed batch in one click as a clean ZIP archive.',
      },
    ],
  },

  // Core Image Tools
  '/bulk-resize': {
    heading: 'How to Bulk Resize Images in 3 Steps',
    subtitle: 'Normalize an entire folder of photos locally and save one ZIP file.',
    steps: [
      {
        number: '1',
        title: 'Add multiple images',
        description:
          'Click "Select Images" or drag a batch of JPG, PNG, WebP, GIF, or BMP files into the dropzone at once.',
      },
      {
        number: '2',
        title: 'Set shared dimensions',
        description:
          'Pick a uniform percentage scale or target width with Aspect Ratio Lock on so portrait and landscape shots stay proportional.',
      },
      {
        number: '3',
        title: 'Process & download ZIP',
        description:
          'Run the local batch processor, check individual file savings, and download everything together in one clean ZIP archive.',
      },
    ],
  },
  '/crop': {
    heading: 'How to Crop an Image in 3 Steps',
    subtitle: 'Trim borders and lock standard aspect ratios right in your browser.',
    steps: [
      {
        number: '1',
        title: 'Open your image',
        description:
          'Drop a JPG, PNG, WebP, GIF, or BMP file into the workspace or paste directly from your clipboard.',
      },
      {
        number: '2',
        title: 'Frame the selection',
        description:
          'Drag the crop handles with the rule-of-thirds grid, choose 1:1, 16:9, 4:3, or 9:16, or type exact X, Y, width, and height pixels.',
      },
      {
        number: '3',
        title: 'Export the cropped file',
        description:
          'Download your trimmed image in its original format or export as crisp PNG, JPG, or WebP with zero uploads.',
      },
    ],
  },
  '/compress': {
    heading: 'How to Compress Images in 3 Steps',
    subtitle: 'Cut file sizes quickly using quality sliders or an exact KB target.',
    steps: [
      {
        number: '1',
        title: 'Select images to shrink',
        description:
          'Upload one or multiple JPG, PNG, WebP, GIF, or BMP files directly into local browser memory.',
      },
      {
        number: '2',
        title: 'Dial in quality or KB',
        description:
          'Move the quality slider or enter a Target File Size (KB) for automatic binary-search optimization in JPG or WebP.',
      },
      {
        number: '3',
        title: 'Compare & download',
        description:
          'Review the before-and-after byte savings, then save individual files or export your whole batch as a ZIP.',
      },
    ],
  },
  '/convert': {
    heading: 'How to Convert Image Formats in 3 Steps',
    subtitle: 'Switch between JPG, PNG, and WebP locally with clean transparency handling.',
    steps: [
      {
        number: '1',
        title: 'Load source images',
        description:
          'Drop one or several JPG, PNG, WebP, GIF, or BMP files from your device or paste from clipboard.',
      },
      {
        number: '2',
        title: 'Pick target format',
        description:
          'Choose JPG (with clean white background fill), lossless PNG, or lightweight WebP and tune quality if needed.',
      },
      {
        number: '3',
        title: 'Save converted files',
        description:
          'Download each converted image immediately or package the complete batch into one ZIP archive.',
      },
    ],
  },
  '/rotate': {
    heading: 'How to Rotate & Flip Images in 3 Steps',
    subtitle: 'Straighten sideways captures and bake orientation into the pixels.',
    steps: [
      {
        number: '1',
        title: 'Select your photo',
        description:
          'Open a JPG, PNG, WebP, GIF, or BMP file straight from your computer or mobile gallery.',
      },
      {
        number: '2',
        title: 'Rotate or mirror',
        description:
          'Turn the image 90° left or right and apply horizontal or vertical flips while checking the live preview.',
      },
      {
        number: '3',
        title: 'Download upright copy',
        description:
          'Export the corrected image in your preferred format with orientation permanently baked into the pixel data.',
      },
    ],
  },
  '/flip-image': {
    heading: 'How to Flip an Image in 3 Steps',
    subtitle: 'Mirror graphics horizontally or vertically in seconds locally.',
    steps: [
      {
        number: '1',
        title: 'Choose your image',
        description:
          'Click "Select Images" or drop a JPG, PNG, WebP, GIF, or BMP file into the workspace.',
      },
      {
        number: '2',
        title: 'Mirror the orientation',
        description:
          'Click Flip Horizontal to reverse left-to-right or Flip Vertical to invert top-to-bottom—combine both if needed.',
      },
      {
        number: '3',
        title: 'Save the mirrored file',
        description:
          'Download your flipped image instantly with full clarity and zero server uploads.',
      },
    ],
  },
  '/color-picker': {
    heading: 'How to Pick Colors from an Image in 3 Steps',
    subtitle: 'Sample exact HEX, RGB, and HSL codes straight from any local file.',
    steps: [
      {
        number: '1',
        title: 'Upload an image',
        description:
          'Open a screenshot, logo, or photograph from your device or paste directly from your clipboard.',
      },
      {
        number: '2',
        title: 'Click any pixel',
        description:
          'Hover to inspect live tones and click exact points to pin them into your reusable swatch palette.',
      },
      {
        number: '3',
        title: 'Copy color codes',
        description:
          'Copy HEX, RGB, or HSL values in one click for your CSS stylesheets, slides, or design files.',
      },
    ],
  },
  '/image-enlarger': {
    heading: 'How to Enlarge an Image in 3 Steps',
    subtitle: 'Scale small graphics up smoothly using local canvas resampling.',
    steps: [
      {
        number: '1',
        title: 'Select your small image',
        description:
          'Drop a JPG, PNG, WebP, GIF, or BMP graphic into the enlarger workspace with zero uploads.',
      },
      {
        number: '2',
        title: 'Choose target scale',
        description:
          'Start from the pre-set 150% enlargement or type exact pixel dimensions while Aspect Ratio Lock prevents distortion.',
      },
      {
        number: '3',
        title: 'Export enlarged copy',
        description:
          'Download as lossless PNG for crisp graphics or JPG/WebP for balanced photo file sizes.',
      },
    ],
  },

  // PDF Suite — strictly NO "image/photo" wording on PDF-only routes
  '/pdf-editor': {
    heading: 'How to Edit a PDF in 3 Steps',
    subtitle: 'Annotate, draw, sign, and organize pages directly in your browser.',
    steps: [
      {
        number: '1',
        title: 'Open your PDF',
        description:
          'Click "Select PDF" or drag and drop your document straight into local browser memory—nothing is uploaded.',
      },
      {
        number: '2',
        title: 'Annotate or organize pages',
        description:
          'Add text labels, highlights, rectangles, freehand strokes, or signatures, and rotate, delete, or reorder pages.',
      },
      {
        number: '3',
        title: 'Download edited PDF',
        description:
          'Export a fresh, clean PDF with all annotations and page changes applied right on your device.',
      },
    ],
  },
  '/merge-pdf': {
    heading: 'How to Merge PDF Files in 3 Steps',
    subtitle: 'Combine multiple reports, forms, and invoices into one clean document.',
    steps: [
      {
        number: '1',
        title: 'Select your PDF files',
        description:
          'Click "Select PDF Files" or drop two or more PDF documents into the merge queue at once.',
      },
      {
        number: '2',
        title: 'Arrange document order',
        description:
          'Use the up and down controls to place files in your exact sequence, or add more PDFs anytime.',
      },
      {
        number: '3',
        title: 'Download merged PDF',
        description:
          'Combine everything locally while preserving mixed page sizes and original vector text, then save your single PDF.',
      },
    ],
  },
  '/split-pdf': {
    heading: 'How to Split a PDF in 3 Steps',
    subtitle: 'Extract chosen pages or burst a document into individual PDF files.',
    steps: [
      {
        number: '1',
        title: 'Load your PDF',
        description:
          'Drop the PDF document you want to split into the workspace; all pages render locally for preview.',
      },
      {
        number: '2',
        title: 'Choose pages or ranges',
        description:
          'Click page thumbnails visually or enter expressions like "1-3, 5, 8-10" to pick exact pages.',
      },
      {
        number: '3',
        title: 'Export PDF or ZIP',
        description:
          'Save your selection as one new combined PDF or download each extracted page individually inside a ZIP archive.',
      },
    ],
  },
  '/rotate-pdf': {
    heading: 'How to Rotate & Organize PDF Pages in 3 Steps',
    subtitle: 'Fix sideways scans, reorder sheets, and remove blank pages locally.',
    steps: [
      {
        number: '1',
        title: 'Open your PDF document',
        description:
          'Select or drag your PDF into the organizer to inspect every page thumbnail inside your browser.',
      },
      {
        number: '2',
        title: 'Rotate, reorder, or clean up',
        description:
          'Rotate single pages or the whole file 90°, rearrange sequence, soft-delete blank sheets, or insert blank pages.',
      },
      {
        number: '3',
        title: 'Download organized PDF',
        description:
          'Export your updated PDF immediately with vector text preserved and zero server uploads.',
      },
    ],
  },
  '/watermark-pdf': {
    heading: 'How to Watermark a PDF in 3 Steps',
    subtitle: 'Stamp diagonal watermarks and automatic page numbers across your file.',
    steps: [
      {
        number: '1',
        title: 'Select your PDF file',
        description:
          'Open any PDF contract, draft, or packet directly inside browser memory with full privacy.',
      },
      {
        number: '2',
        title: 'Customize text & numbering',
        description:
          'Type watermark copy, tune opacity and size, and pick "1", "1 / N", or "Page 1 of N" numbering in the header or footer.',
      },
      {
        number: '3',
        title: 'Export stamped PDF',
        description:
          'Verify legibility in the live preview and download your watermarked, numbered PDF in one click.',
      },
    ],
  },
  '/sign-pdf': {
    heading: 'How to Sign a PDF Online in 3 Steps',
    subtitle: 'Create a drawn or typed signature and place it privately on any page.',
    steps: [
      {
        number: '1',
        title: 'Open the document',
        description:
          'Click "Select PDF" or drop the form or agreement into the browser—your file stays strictly on your device.',
      },
      {
        number: '2',
        title: 'Create & place signature',
        description:
          'Draw with your mouse or touch screen or type your name, pick ink color, then drag and resize it over the signature line.',
      },
      {
        number: '3',
        title: 'Download signed PDF',
        description:
          'Save your signed document immediately with crisp output and zero account sign-ups.',
      },
    ],
  },
  '/pdf-to-image': {
    heading: 'How to Convert PDF to Images in 3 Steps',
    subtitle: 'Render selected or all PDF pages as sharp PNG, JPG, or WebP files.',
    steps: [
      {
        number: '1',
        title: 'Select your PDF',
        description:
          'Drop a PDF document into the workspace to preview each page locally before exporting.',
      },
      {
        number: '2',
        title: 'Pick format & resolution',
        description:
          'Choose PNG for crisp text or JPG/WebP for compact sharing, then select 1×, 2×, or 3× export scale.',
      },
      {
        number: '3',
        title: 'Download images or ZIP',
        description:
          'Save rendered pages one by one or export every selected page together inside a single ZIP archive.',
      },
    ],
  },
  '/image-to-pdf': {
    heading: 'How to Convert Images to PDF in 3 Steps',
    subtitle: 'Arrange JPG, PNG, and WebP photos into a clean multi-page PDF.',
    steps: [
      {
        number: '1',
        title: 'Select your images',
        description:
          'Upload JPG, PNG, WebP, GIF, or BMP files together—drop receipts, scans, or screenshots in one go.',
      },
      {
        number: '2',
        title: 'Order pages & layout',
        description:
          'Arrange sequence order and choose Fit to Image, A4, or US Letter sizing with margin and auto-orientation controls.',
      },
      {
        number: '3',
        title: 'Export your PDF',
        description:
          'Generate and download one neatly formatted multi-page PDF directly from your browser.',
      },
    ],
  },

  // Resume Builder
  '/resume-builder': {
    heading: 'How to Build Your Resume in 3 Steps',
    subtitle: 'Draft privately with local auto-save and export a selectable vector PDF.',
    steps: [
      {
        number: '1',
        title: 'Enter your details',
        description:
          'Fill out Profile, Work Experience, Education, Projects, and Skills—or load the sample draft to customize faster.',
      },
      {
        number: '2',
        title: 'Customize layout & style',
        description:
          'Switch between Modern, Classic, and Minimal templates, choose an accent color, and pick US Letter or A4 paper size.',
      },
      {
        number: '3',
        title: 'Export your PDF resume',
        description:
          'Check the live preview, then click "Download PDF" for a crisp, ATS-friendly vector PDF or use Print anytime.',
      },
    ],
  },

  // Format Resize Presets
  '/resize-png': {
    heading: 'How to Resize a PNG in 3 Steps',
    subtitle: 'Scale transparent PNG graphics and screenshots while keeping crisp edges.',
    steps: [
      {
        number: '1',
        title: 'Select your PNG files',
        description:
          'Click "Select Images" or drop transparent PNG icons, logos, or UI screenshots straight into the workspace.',
      },
      {
        number: '2',
        title: 'Enter target dimensions',
        description:
          'Set exact pixels, print units, or a percentage scale with Aspect Ratio Lock on and PNG output pre-selected.',
      },
      {
        number: '3',
        title: 'Download crisp PNG',
        description:
          'Save your resized PNG locally with full alpha transparency preserved and zero server uploads.',
      },
    ],
  },
  '/resize-jpg': {
    heading: 'How to Resize a JPG in 3 Steps',
    subtitle: 'Scale JPEG photos to exact dimensions with adjustable export quality.',
    steps: [
      {
        number: '1',
        title: 'Open your JPG photos',
        description:
          'Drop one or several JPEG photographs into the resizer or choose files from your device.',
      },
      {
        number: '2',
        title: 'Choose size & JPG quality',
        description:
          'Enter pixels, print units, or a percentage scale, and tune the JPG quality slider (default 85%) or target KB limit.',
      },
      {
        number: '3',
        title: 'Download resized JPG',
        description:
          'Export single photos or save the full batch as a ZIP archive directly from browser memory.',
      },
    ],
  },
  '/resize-webp': {
    heading: 'How to Resize a WebP in 3 Steps',
    subtitle: 'Resize modern WebP assets locally while preserving alpha transparency.',
    steps: [
      {
        number: '1',
        title: 'Select your WebP files',
        description:
          'Drag and drop one or multiple WebP images into the workspace straight from your computer.',
      },
      {
        number: '2',
        title: 'Adjust size & quality',
        description:
          'Set pixel dimensions or percentage scaling with WebP output (85% quality) and Aspect Ratio Lock pre-configured.',
      },
      {
        number: '3',
        title: 'Save resized WebP',
        description:
          'Download crisp, lightweight WebP files immediately with transparency intact and zero uploads.',
      },
    ],
  },

  // Format Crop Presets
  '/crop-png': {
    heading: 'How to Crop a PNG in 3 Steps',
    subtitle: 'Trim transparent PNG graphics cleanly without losing alpha channels.',
    steps: [
      {
        number: '1',
        title: 'Load your PNG file',
        description:
          'Select or drop a PNG screenshot, logo, or cutout graphic into the cropper workspace.',
      },
      {
        number: '2',
        title: 'Frame the PNG bounds',
        description:
          'Drag the crop handles, lock to 1:1, 16:9, 4:3, or 9:16, or enter exact X, Y, width, and height pixels.',
      },
      {
        number: '3',
        title: 'Export transparent PNG',
        description:
          'Download your cropped PNG with crisp lossless edges and intact transparency.',
      },
    ],
  },
  '/crop-jpg': {
    heading: 'How to Crop a JPG in 3 Steps',
    subtitle: 'Cut JPEG photographs with precision framing and aspect ratio locks.',
    steps: [
      {
        number: '1',
        title: 'Open your JPG photo',
        description:
          'Drop a JPEG file straight into the browser cropper or paste from your clipboard.',
      },
      {
        number: '2',
        title: 'Adjust crop handles',
        description:
          'Frame subjects along the rule-of-thirds overlay, apply a preset ratio, or type exact pixel coordinates.',
      },
      {
        number: '3',
        title: 'Download cropped JPG',
        description:
          'Save your cropped JPEG locally with crisp quality (88% default) and zero uploads.',
      },
    ],
  },
  '/crop-webp': {
    heading: 'How to Crop a WebP in 3 Steps',
    subtitle: 'Trim WebP web graphics to exact dimensions right in your browser.',
    steps: [
      {
        number: '1',
        title: 'Select your WebP image',
        description:
          'Upload a WebP graphic from your device directly into local browser memory.',
      },
      {
        number: '2',
        title: 'Position the crop box',
        description:
          'Drag edges or corners with freeform or locked ratios, or dial in exact X, Y, width, and height values.',
      },
      {
        number: '3',
        title: 'Save cropped WebP',
        description:
          'Export your trimmed WebP file immediately with transparency preserved and compact sizing.',
      },
    ],
  },

  // Format Compress Presets
  '/compress-jpeg': {
    heading: 'How to Compress a JPEG in 3 Steps',
    subtitle: 'Reduce JPG photo weight with quality tuning or an exact KB cap.',
    steps: [
      {
        number: '1',
        title: 'Select your JPEG files',
        description:
          'Drop one or several large JPG photos into the compressor without uploading them anywhere.',
      },
      {
        number: '2',
        title: 'Tune quality or target KB',
        description:
          'Adjust the JPEG quality slider (75% default) or enter an exact KB target for automatic optimization.',
      },
      {
        number: '3',
        title: 'Download smaller JPG',
        description:
          'Check the byte savings preview and download single photos or a combined ZIP archive.',
      },
    ],
  },
  '/png-compressor': {
    heading: 'How to Compress a PNG in 3 Steps',
    subtitle: 'Optimize PNG graphics locally or export smaller WebP and JPG copies.',
    steps: [
      {
        number: '1',
        title: 'Upload your PNG files',
        description:
          'Select one or multiple PNG screenshots, icons, or photos straight from your computer.',
      },
      {
        number: '2',
        title: 'Pick optimization options',
        description:
          'Keep lossless PNG to protect sharp text and transparency, or switch to WebP/JPG for dramatic photo size cuts.',
      },
      {
        number: '3',
        title: 'Compare & save files',
        description:
          'Preview before-and-after file sizes, then download optimized images individually or as a ZIP.',
      },
    ],
  },
  '/webp-compressor': {
    heading: 'How to Compress a WebP in 3 Steps',
    subtitle: 'Shrink WebP file sizes while keeping crisp detail and transparency.',
    steps: [
      {
        number: '1',
        title: 'Open your WebP files',
        description:
          'Drop WebP images straight into browser memory with zero server queues or uploads.',
      },
      {
        number: '2',
        title: 'Set quality or KB limit',
        description:
          'Slide WebP quality (75% default) or enter a Target File Size (KB) to dial in the tightest crisp export.',
      },
      {
        number: '3',
        title: 'Download optimized WebP',
        description:
          'Inspect saved bytes and export your compressed WebP files individually or bundled in a ZIP.',
      },
    ],
  },

  // Generic Target Format Converters
  '/png-converter': {
    heading: 'How to Convert Images to PNG in 3 Steps',
    subtitle: 'Turn JPG, WebP, GIF, or BMP files into crisp lossless PNG output.',
    steps: [
      {
        number: '1',
        title: 'Select source files',
        description:
          'Drop JPG, WebP, GIF, or BMP images into the workspace—single files or full batches work seamlessly.',
      },
      {
        number: '2',
        title: 'Confirm PNG settings',
        description:
          'Lossless PNG output is pre-selected to preserve sharp edges and any source alpha transparency.',
      },
      {
        number: '3',
        title: 'Download PNG output',
        description:
          'Save each converted PNG immediately or download your entire batch in one ZIP archive.',
      },
    ],
  },
  '/jpg-converter': {
    heading: 'How to Convert Images to JPG in 3 Steps',
    subtitle: 'Export universal JPEG files with clean solid white background fill.',
    steps: [
      {
        number: '1',
        title: 'Select source files',
        description:
          'Upload PNG, WebP, GIF, or BMP images directly from your device with zero uploads.',
      },
      {
        number: '2',
        title: 'Tune JPG quality',
        description:
          'JPG output (88% quality) is pre-selected, and transparent areas automatically fill with clean solid white (#FFFFFF).',
      },
      {
        number: '3',
        title: 'Download JPG output',
        description:
          'Export individual JPEG files or grab the complete converted batch as a single ZIP.',
      },
    ],
  },
  '/webp-converter': {
    heading: 'How to Convert Images to WebP in 3 Steps',
    subtitle: 'Generate lightweight modern WebP assets for faster web pages.',
    steps: [
      {
        number: '1',
        title: 'Add source images',
        description:
          'Drop JPG, PNG, GIF, or BMP files straight into your browser to process locally.',
      },
      {
        number: '2',
        title: 'Adjust WebP quality',
        description:
          'WebP output (85% quality) is pre-selected with optional Target KB tuning and alpha transparency preservation.',
      },
      {
        number: '3',
        title: 'Download WebP files',
        description:
          'Review file size savings and download converted WebP images individually or in a ZIP archive.',
      },
    ],
  },
  '/gif-converter': {
    heading: 'How to Convert a GIF in 3 Steps',
    subtitle: 'Export static GIF frames as crisp PNG, JPG, or WebP files locally.',
    steps: [
      {
        number: '1',
        title: 'Select your GIF file',
        description:
          'Drop one or more GIF images into the converter directly inside browser memory.',
      },
      {
        number: '2',
        title: 'Choose PNG, JPG, or WebP',
        description:
          'PNG is pre-selected for crisp edges; switch to JPG or WebP anytime for smaller sharing files.',
      },
      {
        number: '3',
        title: 'Save converted frame',
        description:
          'Download your converted static image instantly with zero watermarks or server uploads.',
      },
    ],
  },

  // Pair-Specific Converters
  '/webp-to-png': {
    heading: 'How to Convert WebP to PNG in 3 Steps',
    subtitle: 'Export WebP graphics as universal lossless PNGs with alpha intact.',
    steps: [
      {
        number: '1',
        title: 'Select WebP files',
        description:
          'Click "Select Images" or drop one or several WebP files straight from your computer.',
      },
      {
        number: '2',
        title: 'Keep lossless PNG output',
        description:
          'PNG format is already selected to keep full transparency and crisp pixels—resize or crop first if needed.',
      },
      {
        number: '3',
        title: 'Download PNG files',
        description:
          'Save each converted PNG immediately or export the entire WebP-to-PNG batch in one ZIP archive.',
      },
    ],
  },
  '/webp-to-jpg': {
    heading: 'How to Convert WebP to JPG in 3 Steps',
    subtitle: 'Turn WebP files into widely supported JPEGs with clean white fill.',
    steps: [
      {
        number: '1',
        title: 'Select WebP files',
        description:
          'Drop one or multiple WebP images into the workspace without uploading a single byte.',
      },
      {
        number: '2',
        title: 'Adjust JPG quality',
        description:
          'JPG output (88% default) is pre-selected; transparent WebP areas are cleanly filled with solid white (#FFFFFF).',
      },
      {
        number: '3',
        title: 'Download JPG files',
        description:
          'Save your compatible JPG photos individually or download all converted files together as a ZIP.',
      },
    ],
  },
  '/png-to-jpg': {
    heading: 'How to Convert PNG to JPG in 3 Steps',
    subtitle: 'Shrink PNG screenshots and photos into compact JPGs with white fill.',
    steps: [
      {
        number: '1',
        title: 'Select PNG files',
        description:
          'Drop one or several PNG images directly into local browser memory.',
      },
      {
        number: '2',
        title: 'Set quality & verify fill',
        description:
          'JPG output (88% default) is pre-selected, and transparent regions automatically convert to solid white instead of black.',
      },
      {
        number: '3',
        title: 'Download JPG files',
        description:
          'Preview the size savings and export individual JPGs or one clean ZIP archive.',
      },
    ],
  },
  '/jpg-to-png': {
    heading: 'How to Convert JPG to PNG in 3 Steps',
    subtitle: 'Export JPEG photos as lossless PNG files privately in your browser.',
    steps: [
      {
        number: '1',
        title: 'Select JPG files',
        description:
          'Upload one or multiple JPG/JPEG photos straight from your computer or phone.',
      },
      {
        number: '2',
        title: 'Keep PNG export active',
        description:
          'Lossless PNG output is pre-selected—optionally adjust dimensions or crop before exporting.',
      },
      {
        number: '3',
        title: 'Download PNG files',
        description:
          'Save each converted PNG immediately or download your full batch in one ZIP download.',
      },
    ],
  },
  '/jpg-to-webp': {
    heading: 'How to Convert JPG to WebP in 3 Steps',
    subtitle: 'Shrink JPEG photos into fast-loading WebP assets locally.',
    steps: [
      {
        number: '1',
        title: 'Select JPG files',
        description:
          'Drop one or several JPEG photos into the workspace with zero server uploads.',
      },
      {
        number: '2',
        title: 'Tune WebP quality',
        description:
          'WebP output (82% default) is pre-selected—adjust quality or set a Target File Size (KB) for tighter web assets.',
      },
      {
        number: '3',
        title: 'Download WebP files',
        description:
          'Compare saved bytes and download single WebP files or your entire batch as a ZIP.',
      },
    ],
  },

  // Social Media Presets
  '/preset-instagram-post': {
    heading: 'How to Resize for an Instagram Post in 3 Steps',
    subtitle: 'Export exact 1080 × 1080 square pixels ready for crisp Instagram feeds.',
    steps: [
      {
        number: '1',
        title: 'Select your photo',
        description:
          'Upload or drop a JPG, PNG, or WebP image you want to publish on your Instagram grid.',
      },
      {
        number: '2',
        title: 'Verify 1080 × 1080 sizing',
        description:
          'The 1:1 square 1080 × 1080 px preset is pre-loaded; use Crop mode if you want to re-center a rectangular shot.',
      },
      {
        number: '3',
        title: 'Download feed-ready file',
        description:
          'Export a sharp 1080 × 1080 image in JPG, PNG, or WebP straight from your browser.',
      },
    ],
  },
  '/preset-instagram-story': {
    heading: 'How to Resize for an Instagram Story in 3 Steps',
    subtitle: 'Prepare exact 1080 × 1920 vertical 9:16 assets for Stories and Reels.',
    steps: [
      {
        number: '1',
        title: 'Select your image',
        description:
          'Drop a JPG, PNG, or WebP photo or graphic into the workspace with zero uploads.',
      },
      {
        number: '2',
        title: 'Frame at 1080 × 1920',
        description:
          'The 9:16 vertical 1080 × 1920 px preset is pre-applied; optionally crop to keep key text inside the center frame.',
      },
      {
        number: '3',
        title: 'Save Story-ready image',
        description:
          'Download your full-bleed 1080 × 1920 asset ready to upload as a Story or Reels cover.',
      },
    ],
  },
  '/preset-youtube-thumbnail': {
    heading: 'How to Resize a YouTube Thumbnail in 3 Steps',
    subtitle: 'Export sharp 16:9 HD 1280 × 720 thumbnails ready for video uploads.',
    steps: [
      {
        number: '1',
        title: 'Select your thumbnail',
        description:
          'Open a JPG, PNG, or WebP cover graphic directly from your computer or clipboard.',
      },
      {
        number: '2',
        title: 'Confirm 1280 × 720 size',
        description:
          'The 16:9 HD 1280 × 720 px preset is active—set a Target File Size under 2000 KB if you want guaranteed fast uploads.',
      },
      {
        number: '3',
        title: 'Download HD thumbnail',
        description:
          'Save your crisp 1280 × 720 YouTube thumbnail in JPG, PNG, or WebP with zero watermarks.',
      },
    ],
  },
  '/preset-facebook-cover': {
    heading: 'How to Resize a Facebook Cover in 3 Steps',
    subtitle: 'Fit profile banners to exact 820 × 312 px dimensions in seconds.',
    steps: [
      {
        number: '1',
        title: 'Select your banner image',
        description:
          'Drop a wide JPG, PNG, or WebP photo or brand graphic straight into the workspace.',
      },
      {
        number: '2',
        title: 'Confirm 820 × 312 framing',
        description:
          'The 820 × 312 px Facebook cover preset is pre-loaded; use Crop mode to keep logos and text neatly centered.',
      },
      {
        number: '3',
        title: 'Export cover banner',
        description:
          'Download your crisp 820 × 312 banner locally—PNG works best for text and logos, JPG for photos.',
      },
    ],
  },
  '/preset-twitter-header': {
    heading: 'How to Resize a Twitter/X Header in 3 Steps',
    subtitle: 'Prepare sharp 3:1 widescreen 1500 × 500 px banners locally.',
    steps: [
      {
        number: '1',
        title: 'Select your header image',
        description:
          'Click "Select Images" or drop a JPG, PNG, or WebP banner into the resizer.',
      },
      {
        number: '2',
        title: 'Fit 1500 × 500 widescreen',
        description:
          'The 3:1 1500 × 500 px preset is ready; switch to Crop mode if needed to keep subjects clear of your profile avatar.',
      },
      {
        number: '3',
        title: 'Download X header',
        description:
          'Save your crisp 1500 × 500 banner immediately in JPG, PNG, or WebP with zero uploads.',
      },
    ],
  },
};

const FAQ_BY_ROUTE: Record<string, FaqSectionCopy> = {
  '/bulk-resize': BULK_RESIZE_FAQ,
  '/crop': CROP_FAQ,
  '/crop-png': CROP_FAQ,
  '/crop-jpg': CROP_FAQ,
  '/crop-webp': CROP_FAQ,
  '/compress': COMPRESS_FAQ,
  '/compress-jpeg': COMPRESS_FAQ,
  '/png-compressor': COMPRESS_FAQ,
  '/webp-compressor': COMPRESS_FAQ,
  '/convert': CONVERT_FAQ,
  '/png-converter': CONVERT_FAQ,
  '/jpg-converter': CONVERT_FAQ,
  '/webp-converter': CONVERT_FAQ,
  '/gif-converter': CONVERT_FAQ,
  '/webp-to-png': CONVERT_FAQ,
  '/webp-to-jpg': CONVERT_FAQ,
  '/png-to-jpg': CONVERT_FAQ,
  '/jpg-to-png': CONVERT_FAQ,
  '/jpg-to-webp': CONVERT_FAQ,
  '/rotate': ROTATE_FAQ,
  '/flip-image': ROTATE_FAQ,
  '/color-picker': COLOR_PICKER_FAQ,
  '/image-enlarger': ENLARGER_FAQ,
  '/pdf-editor': PDF_EDITOR_FAQ,
  '/merge-pdf': MERGE_PDF_FAQ,
  '/split-pdf': SPLIT_PDF_FAQ,
  '/rotate-pdf': ROTATE_PDF_FAQ,
  '/watermark-pdf': WATERMARK_PDF_FAQ,
  '/sign-pdf': SIGN_PDF_FAQ,
  '/pdf-to-image': PDF_TO_IMAGE_FAQ,
  '/image-to-pdf': IMAGE_TO_PDF_FAQ,
  '/preset-instagram-post': SOCIAL_PRESET_FAQ('Instagram Post', '1080 × 1080 px', '1:1 square'),
  '/preset-instagram-story': SOCIAL_PRESET_FAQ('Instagram Story', '1080 × 1920 px', '9:16 vertical'),
  '/preset-youtube-thumbnail': SOCIAL_PRESET_FAQ('YouTube Thumbnail', '1280 × 720 px', '16:9 HD'),
  '/preset-facebook-cover': SOCIAL_PRESET_FAQ('Facebook Cover', '820 × 312 px', '~2.63:1 wide'),
  '/preset-twitter-header': SOCIAL_PRESET_FAQ('Twitter/X Header', '1500 × 500 px', '3:1 widescreen'),
};

const PDF_ONLY_PATHS = new Set([
  '/pdf-editor',
  '/merge-pdf',
  '/split-pdf',
  '/rotate-pdf',
  '/watermark-pdf',
  '/sign-pdf',
]);

const PDF_IMAGE_PATHS = new Set(['/pdf-to-image', '/image-to-pdf']);

export function getRouteCopy(canonicalPath: string): RouteCopyEntry {
  const key = canonicalPath === '/' ? '/' : canonicalPath.replace(/\/+$/, '') || '/';
  const howTo = ROUTE_HOW_TO_GUIDES[key] ?? ROUTE_HOW_TO_GUIDES['/'];
  const features = PDF_ONLY_PATHS.has(key)
    ? PDF_FEATURES
    : PDF_IMAGE_PATHS.has(key)
    ? PDF_IMAGE_FEATURES
    : IMAGE_FEATURES;
  const faq = FAQ_BY_ROUTE[key] ?? IMAGE_DEFAULT_FAQ;

  return { howTo, features, faq };
}
