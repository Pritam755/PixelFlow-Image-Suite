import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { getNavPresetById } from './navPresets.ts';
import {
  LEGACY_REDIRECTS,
  PUBLIC_CANONICAL_ROUTES,
  SITE_ORIGIN,
} from './routing.ts';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

function decodeHtml(value: string): string {
  return value
    .replaceAll('&quot;', '"')
    .replaceAll('&gt;', '>')
    .replaceAll('&lt;', '<')
    .replaceAll('&amp;', '&');
}

function getInfoPageH1s(): Record<string, string> {
  const src = fs.readFileSync(path.join(ROOT, 'src/components/InfoPages.tsx'), 'utf8');
  const h1s = [...src.matchAll(/<h1[^>]*>\s*([^<]+?)\s*<\/h1>/g)].map((m) => m[1].trim());
  assert.equal(h1s.length, 4, 'Expected 4 <h1> headings in InfoPages.tsx');
  return {
    about: h1s[0],
    privacy: h1s[1],
    terms: h1s[2],
    contact: h1s[3],
  };
}

test('canonical routes keep H1 parity with React views and exclude legacy/404 routes', () => {
  assert.equal(PUBLIC_CANONICAL_ROUTES.length, 45);
  const infoH1s = getInfoPageH1s();
  const routePaths = new Set(PUBLIC_CANONICAL_ROUTES.map((r) => r.path));

  for (const legacyPath of Object.keys(LEGACY_REDIRECTS)) {
    assert.ok(!routePaths.has(legacyPath), `Legacy redirect ${legacyPath} must not be canonical`);
  }
  assert.ok(!routePaths.has('/404'), '404 route must not be canonical');

  for (const entry of PUBLIC_CANONICAL_ROUTES) {
    assert.ok(entry.h1 && entry.h1.length > 0, `Missing h1 for ${entry.path}`);
    assert.ok(entry.h1.length < 100, `H1 exceeds 100 chars for ${entry.path}: "${entry.h1}"`);
    assert.ok(entry.summary && entry.summary.length > 15, `Missing summary for ${entry.path}`);

    if (entry.route.kind === 'page') {
      assert.equal(entry.h1, infoH1s[entry.route.pageId], `H1 drift on ${entry.path}`);
    } else if (entry.route.presetId === 'resume-builder') {
      const resumeSrc = fs.readFileSync(
        path.join(ROOT, 'src/components/ResumeBuilderWorkspace.tsx'),
        'utf8'
      );
      const m = resumeSrc.match(/<h1[^>]*>\s*([^<]+?)\s*<\/h1>/);
      assert.ok(m, 'Missing <h1> in ResumeBuilderWorkspace.tsx');
      assert.equal(entry.h1, m[1].trim(), 'H1 drift on /resume-builder');
    } else {
      const preset = getNavPresetById(entry.route.presetId);
      assert.equal(entry.h1, preset.heading, `H1 drift on ${entry.path}`);
    }
  }
});

test('all 45 generated dist/**/index.html files have self-canonical, unique tags, single H1, and valid assets', (t) => {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    t.skip('dist/ has not been built yet');
    return;
  }

  const seenTitles = new Set<string>();
  const seenDescs = new Set<string>();
  const seenCanonicals = new Set<string>();

  for (const entry of PUBLIC_CANONICAL_ROUTES) {
    const slug = entry.path.replace(/^\/+|\/+$/g, '');
    const filePath =
      entry.path === '/'
        ? path.join(DIST, 'index.html')
        : path.join(DIST, slug, 'index.html');

    assert.ok(fs.existsSync(filePath), `Missing prerendered HTML: ${filePath}`);
    const html = fs.readFileSync(filePath, 'utf8');
    const expectedCanonical = `${SITE_ORIGIN}${entry.path}`;

    const canonicalMatch = html.match(/<link\s+rel="canonical"[^>]*href="([^"]+)"/i);
    assert.ok(canonicalMatch, `Missing canonical on ${entry.path}`);
    const canonical = decodeHtml(canonicalMatch[1]);
    assert.equal(canonical, expectedCanonical, `Wrong canonical on ${entry.path}: ${canonical}`);
    assert.ok(canonical.endsWith('/'), `Canonical must end with /: ${canonical}`);
    assert.ok(!seenCanonicals.has(canonical), `Duplicate canonical: ${canonical}`);
    seenCanonicals.add(canonical);

    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    assert.ok(titleMatch, `Missing <title> on ${entry.path}`);
    const title = decodeHtml(titleMatch[1]);
    assert.equal(title, entry.title, `Title mismatch on ${entry.path}`);
    assert.ok(!seenTitles.has(title), `Duplicate title: ${title}`);
    seenTitles.add(title);

    const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    assert.ok(descMatch, `Missing meta description on ${entry.path}`);
    const desc = decodeHtml(descMatch[1]);
    assert.equal(desc, entry.description, `Description mismatch on ${entry.path}`);
    assert.ok(!seenDescs.has(desc), `Duplicate description on ${entry.path}`);
    seenDescs.add(desc);

    const ogTitle = html.match(/<meta\s+property="og:title"\s+content="([^"]*)"/i)?.[1];
    const ogDesc = html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i)?.[1];
    const ogUrl = html.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i)?.[1];
    const twTitle = html.match(/<meta\s+name="twitter:title"\s+content="([^"]*)"/i)?.[1];
    const twDesc = html.match(/<meta\s+name="twitter:description"\s+content="([^"]*)"/i)?.[1];
    assert.equal(decodeHtml(ogTitle ?? ''), entry.title, `og:title mismatch on ${entry.path}`);
    assert.equal(decodeHtml(ogDesc ?? ''), entry.description, `og:description mismatch on ${entry.path}`);
    assert.equal(decodeHtml(ogUrl ?? ''), expectedCanonical, `og:url mismatch on ${entry.path}`);
    assert.equal(decodeHtml(twTitle ?? ''), entry.title, `twitter:title mismatch on ${entry.path}`);
    assert.equal(decodeHtml(twDesc ?? ''), entry.description, `twitter:description mismatch on ${entry.path}`);

    assert.ok(!/<noscript\b[^>]*>[\s\S]*?<h1\b/i.test(html), `Duplicate H1 in noscript on ${entry.path}`);

    const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
    assert.ok(bodyMatch, `Missing body on ${entry.path}`);
    const h1Matches = [...bodyMatch[1].matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    assert.equal(h1Matches.length, 1, `Expected 1 H1 on ${entry.path}, got ${h1Matches.length}`);
    assert.equal(decodeHtml(h1Matches[0][1].trim()), entry.h1, `Rendered fallback H1 mismatch on ${entry.path}`);

    const navMatch = bodyMatch[1].match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/i);
    assert.ok(navMatch, `Missing <nav> on ${entry.path}`);
    const navHrefs = [...navMatch[1].matchAll(/<a\s+href="([^"]+)"/gi)].map((m) => m[1]);
    assert.ok(navHrefs.includes('/resume-builder/'), `Missing /resume-builder/ nav link on ${entry.path}`);
    for (const href of navHrefs) {
      assert.ok(href.startsWith('/'), `Nav href must start with /: ${href}`);
      assert.ok(href.endsWith('/'), `Nav href must end with /: ${href}`);
    }

    const scriptSrcs = [...html.matchAll(/<script\b[^>]*\btype="module"[^>]*\bsrc="([^"]+)"/gi)].map(
      (m) => m[1]
    );
    const styleHrefs = [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"/gi)]
      .map((m) => m[1])
      .filter((href) => !href.startsWith('https://'));

    assert.ok(scriptSrcs.length > 0, `Missing module script on ${entry.path}`);
    assert.ok(styleHrefs.length > 0, `Missing stylesheet link on ${entry.path}`);
    for (const ref of [...scriptSrcs, ...styleHrefs]) {
      assert.ok(ref.startsWith('/assets/'), `Expected root-relative /assets/ ref on ${entry.path}, got ${ref}`);
      assert.ok(fs.existsSync(path.join(DIST, ref.slice(1))), `Asset missing in dist/: ${ref}`);
    }
  }

  // Ensure legacy redirect slugs and 404 were NOT emitted as static canonical pages
  for (const legacyPath of Object.keys(LEGACY_REDIRECTS)) {
    if (legacyPath === '/') continue;
    assert.ok(
      !fs.existsSync(path.join(DIST, legacyPath.slice(1), 'index.html')),
      `Legacy route should not have static file: ${legacyPath}`
    );
  }
  assert.ok(!fs.existsSync(path.join(DIST, '404', 'index.html')), '404 should not have static file');
});
