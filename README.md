# PixelFlows

**Free, 100% browser-based Image, PDF & Resume Suite.**

PixelFlows processes every image, PDF, and resume strictly inside your browser using local Web APIs—with zero server uploads, zero watermarks, and zero account sign-ups. Install it on desktop or mobile as a Progressive Web App (PWA) for offline access.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

## Features

### Image Tools
- **Resize & Bulk Resize:** Scale single or dozens of images by exact pixels, 96 DPI print units (`in`, `cm`, `mm`), percentages, or social media presets (Instagram, YouTube, Facebook, Twitter/X) with aspect-ratio lock and "do not enlarge" protection.
- **Crop:** Interactive drag-and-drop framing with rule-of-thirds guides, pixel-exact X/Y/W/H inputs, and standard aspect ratio presets (`1:1`, `16:9`, `4:3`, `9:16`).
- **Compress:** Adjustable quality slider plus automated binary-search **Target File Size (KB)** optimization.
- **Convert:** Lossless and lossy conversion between JPG, PNG, and WebP (preserving alpha transparency for PNG/WebP and filling transparent areas with solid white for JPG).
- **Rotate, Flip & Color Picker:** 90° rotation, horizontal/vertical mirroring, and live pixel color inspection (`HEX`, `RGB`, `HSL`) with swatch history.
- **Batch ZIP Export:** Download multi-image batches locally in one click as `pixelflows-batch.zip`.

### PDF Suite
- **PDF Editor:** Annotate PDF pages locally with text, highlights, shapes, drawings, and signatures.
- **Merge & Split:** Combine multiple PDFs in custom order or extract page ranges (`1-3, 5`) into a new PDF or ZIP archive.
- **Rotate & Organize:** Rotate individual or all pages, reorder, delete sheets, or insert blank pages.
- **Watermark & Page Numbers:** Stamp custom text watermarks and automatic page numbering across documents.
- **Sign PDF:** Draw or type signatures and place them directly onto pages.
- **Convert:** Export PDF pages to crisp PNG/JPG/WebP images, or combine multiple images into a formatted multi-page PDF.

### Resume Builder
- **3 ATS-Friendly Templates:** Switch instantly between **Modern**, **Classic**, and **Minimal** layouts.
- **Customizable Styling:** 6 curated accent colors and `US Letter` / `A4` page sizing.
- **Structured Editor:** Manage Profile, Work Experience (with reordering), Education, Projects, and Skills with live paper preview and automatic `localStorage` draft saving.
- **Vector PDF & Print Export:** Download selectable, text-searchable vector PDFs generated locally with `pdf-lib`, or print cleanly from the browser.

### Experience & Installability
- **Dark Mode Default:** Clean dark theme with instant light mode toggle (persisted in `localStorage`).
- **Progressive Web App (PWA):** Installable on desktop and mobile with offline caching via `vite-plugin-pwa`, custom app icons, and an offline status banner.
- **Privacy First:** No files ever leave your device.
- **Complete Utility Pages:** Dedicated tool landing views with dynamic SEO metadata, guides, FAQ, About Us, Privacy Policy, Terms of Service, and Contact pages.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4
- **UI & Motion:** `lucide-react`, `motion`, `three` (3D hero animations)
- **Local Processing:** HTML5 Canvas API, `jszip`, `pdf-lib`, `pdfjs-dist`
- **PWA:** `vite-plugin-pwa` (Workbox service worker & Web App Manifest)

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) 20+ (or compatible runtime)

### Installation

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
npm install
```

### Development

```bash
npm run dev
```

Starts the local dev server at `http://localhost:3000`.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server on port 3000 |
| `npm run build` | Build the production bundle and PWA service worker into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Remove build artifacts (`dist/`) |

### Running Unit Tests

Core pure logic modules (image math, PDF math, resume helpers, routing, theme, 3D motion, and PWA helpers) are tested with Node's built-in test runner via `tsx`:

```bash
npx tsx --test src/utils/*.test.ts
```

## Project Structure

```text
├── public/              # PWA icons, apple-touch-icon, and SVG favicon
├── src/
│   ├── components/      # Navbar, Footer, Image/PDF/Resume workspaces, modals, info pages
│   ├── data/            # Tool guides and educational content
│   ├── hooks/           # PWA install prompt hook
│   ├── types/           # TypeScript interfaces for editor, PDF, and resume data
│   └── utils/           # Pure math/helpers, canvas/PDF engines, routing, and unit tests
├── index.html           # Entry HTML, meta tags, and theme bootstrap script
├── vite.config.ts       # Vite + Tailwind + PWA configuration
├── LICENSE              # MIT License
└── README.md
```

## Bing Webmaster Tools Setup

PixelFlows includes `public/robots.txt`, `public/sitemap.xml`, `public/browserconfig.xml`, OpenGraph/Twitter preview cards (`public/og-image.png`), dynamic canonical tags, and Schema.org JSON-LD (`WebSite`, `WebApplication`, and `FAQPage`).

1. Sign in at [Bing Webmaster Tools](https://www.bing.com/webmasters) and add your deployed site URL.
2. Verify ownership using either method:
   - **Meta tag:** Uncomment `<meta name="msvalidate.01" ... />` in `index.html` and paste your verification code.
   - **XML file:** Place your downloaded `BingSiteAuth.xml` inside `public/` (it is already excluded from the service worker SPA fallback).
3. If you attach a custom domain, replace the origin URL in `public/robots.txt` and `public/sitemap.xml`, then submit `https://yourdomain.com/sitemap.xml` inside Bing Webmaster Tools.
4. *(Optional)* For instant recrawling via **IndexNow**, place your `<your-key>.txt` verification file inside `public/` — the service worker already bypasses `.txt` root key files.

## Contact

For support, bug reports, or feedback, reach out at [pritamramwork@gmail.com](mailto:pritamramwork@gmail.com).

## License

This project is licensed under the [MIT License](LICENSE).
