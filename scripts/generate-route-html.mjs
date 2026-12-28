import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const ROUTES_PATH = path.join(ROOT_DIR, 'src/data/canonicalRoutes.json');
const SITEMAP_PATH = path.join(ROOT_DIR, 'public/sitemap.xml');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

const NAV_LINKS = [
  { href: '/', label: 'Image Resizer' },
  { href: '/bulk-resize/', label: 'Bulk Resize' },
  { href: '/crop/', label: 'Crop Image' },
  { href: '/compress/', label: 'Image Compressor' },
  { href: '/convert/', label: 'Image Converter' },
  { href: '/rotate/', label: 'Rotate & Flip' },
  { href: '/color-picker/', label: 'Color Picker' },
  { href: '/image-enlarger/', label: 'Image Enlarger' },
  { href: '/pdf-editor/', label: 'PDF Editor' },
  { href: '/merge-pdf/', label: 'Merge PDF' },
  { href: '/split-pdf/', label: 'Split PDF' },
  { href: '/rotate-pdf/', label: 'Rotate PDF' },
  { href: '/watermark-pdf/', label: 'Watermark PDF' },
  { href: '/sign-pdf/', label: 'Sign PDF' },
  { href: '/pdf-to-image/', label: 'PDF to Images' },
  { href: '/image-to-pdf/', label: 'Images to PDF' },
  { href: '/resume-builder/', label: 'Resume Builder' },
  { href: '/about/', label: 'About' },
  { href: '/privacy/', label: 'Privacy Policy' },
  { href: '/terms/', label: 'Terms of Service' },
  { href: '/contact/', label: 'Contact' },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function replaceOnce(html, regex, replacement, label, routePath) {
  if (!regex.test(html)) {
    throw new Error(`Could not find ${label} in dist/index.html template while generating ${routePath}`);
  }
  return html.replace(regex, () => replacement);
}

function buildFallbackRootHtml(entry) {
  const heading = escapeHtml(entry.h1);
  const summary = escapeHtml(entry.summary);
  const navItems = NAV_LINKS.map(
    (item) => `            <li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`
  ).join('\n');

  return [
    '<div id="root">',
    '      <main class="max-w-[760px] mx-auto px-4 sm:px-6 py-12 leading-relaxed">',
    '        <header>',
    '          <p><strong>PixelFlows</strong></p>',
    `          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight">${heading}</h1>`,
    `          <p class="mt-4">${summary}</p>`,
    '        </header>',
    '        <nav aria-label="PixelFlows tools and pages" class="mt-8">',
    '          <ul>',
    navItems,
    '          </ul>',
    '        </nav>',
    '      </main>',
    '    </div>',
  ].join('\n');
}

function verifyRootRelativeAssets(html, routePath) {
  const assetRefs = [
    ...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gi),
    ...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/gi),
  ].map((m) => m[1]);

  if (assetRefs.length === 0) {
    throw new Error(`No JS/CSS asset references found for ${routePath}`);
  }
  for (const ref of assetRefs) {
    if (ref.startsWith('http://') || ref.startsWith('https://')) continue;
    if (!ref.startsWith('/')) {
      throw new Error(`Non-root-relative asset path "${ref}" detected in ${routePath}`);
    }
  }
}

function verifySingleH1(html, routePath) {
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  if (!bodyMatch) {
    throw new Error(`Missing <body> tag in generated HTML for ${routePath}`);
  }
  const h1Matches = bodyMatch[1].match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) ?? [];
  if (h1Matches.length !== 1) {
    throw new Error(`Expected exactly 1 <h1> in ${routePath}, found ${h1Matches.length}`);
  }
}

function verifySitemapParity(siteOrigin, routes) {
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const sitemapLocs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const routeLocs = routes.map((r) => `${siteOrigin}${r.path}`);

  if (sitemapLocs.length !== routeLocs.length) {
    throw new Error(
      `Sitemap URL count (${sitemapLocs.length}) does not match canonicalRoutes.json (${routeLocs.length})`
    );
  }
  for (let i = 0; i < routeLocs.length; i += 1) {
    if (sitemapLocs[i] !== routeLocs[i]) {
      throw new Error(
        `Sitemap mismatch at index ${i}: sitemap has "${sitemapLocs[i]}", routes has "${routeLocs[i]}"`
      );
    }
  }
}

function main() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error('dist/index.html not found. Run `vite build` before generate-route-html.mjs.');
  }

  const { siteOrigin, routes } = JSON.parse(fs.readFileSync(ROUTES_PATH, 'utf8'));
  verifySitemapParity(siteOrigin, routes);

  const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  if (/<noscript\b[^>]*>[\s\S]*?<h1\b/i.test(templateHtml)) {
    throw new Error('Template index.html must not contain an <h1> inside <noscript>.');
  }

  let writtenCount = 0;
  for (const entry of routes) {
    const slug = entry.path.replace(/^\/+|\/+$/g, '');
    const normalizedPath = slug ? `/${slug}/` : '/';
    const canonicalUrl = `${siteOrigin}${normalizedPath}`;
    const escapedTitle = escapeHtml(entry.title);
    const escapedDesc = escapeHtml(entry.description);
    const escapedCanonical = escapeHtml(canonicalUrl);

    let html = templateHtml;
    html = replaceOnce(
      html,
      /<title>[^<]*<\/title>/i,
      `<title>${escapedTitle}</title>`,
      '<title>',
      normalizedPath
    );
    html = replaceOnce(
      html,
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapedDesc}" />`,
      'meta description',
      normalizedPath
    );
    html = replaceOnce(
      html,
      /<link\s+rel="canonical"[^>]*\/?>/i,
      `<link rel="canonical" id="canonical-link" href="${escapedCanonical}" />`,
      'canonical link',
      normalizedPath
    );
    html = replaceOnce(
      html,
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapedCanonical}" />`,
      'og:url',
      normalizedPath
    );
    html = replaceOnce(
      html,
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapedTitle}" />`,
      'og:title',
      normalizedPath
    );
    html = replaceOnce(
      html,
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapedDesc}" />`,
      'og:description',
      normalizedPath
    );
    html = replaceOnce(
      html,
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapedTitle}" />`,
      'twitter:title',
      normalizedPath
    );
    html = replaceOnce(
      html,
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapedDesc}" />`,
      'twitter:description',
      normalizedPath
    );
    html = replaceOnce(
      html,
      /<div id="root"><\/div>/,
      buildFallbackRootHtml(entry),
      '<div id="root"></div>',
      normalizedPath
    );

    verifyRootRelativeAssets(html, normalizedPath);
    verifySingleH1(html, normalizedPath);

    const outPath =
      normalizedPath === '/'
        ? path.join(DIST_DIR, 'index.html')
        : path.join(DIST_DIR, slug, 'index.html');

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');
    writtenCount += 1;
  }

  console.log(`[generate-route-html] Generated ${writtenCount} route HTML files in dist/.`);
}

main();
