import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PUBLIC_CANONICAL_ROUTES, SITE_ORIGIN, SITEMAP_LASTMOD } from './routing';

const ROOT = process.cwd();

test('index.html has valid fallback SEO metadata, robots tag, canonical, and parseable JSON-LD @graph', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  assert.ok(titleMatch, 'Missing <title> tag');
  const title = titleMatch[1].replace(/&amp;/g, '&').trim();
  assert.ok(title.length >= 50 && title.length <= 60, `Title length ${title.length} outside 50-60: "${title}"`);
  assert.ok(title.includes('PixelFlows'));

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  assert.ok(descMatch, 'Missing meta description');
  const desc = descMatch[1].trim();
  assert.ok(desc.length >= 140 && desc.length <= 160, `Description length ${desc.length} outside 140-160`);

  assert.match(html, /<meta\s+name="robots"\s+content="index,\s*follow"/i);
  assert.match(html, /<meta\s+name="viewport"/i);
  assert.match(html, /<meta\s+name="bingbot"\s+content="index,\s*follow"/i);
  assert.match(html, /<meta\s+name="msapplication-config"\s+content="\/browserconfig\.xml"/i);
  assert.match(html, /<link\s+rel="sitemap"[^>]*href="\/sitemap\.xml"/i);
  assert.match(html, /<link\s+rel="canonical"[^>]*href="https:\/\/pixelflows\.xyz\/"/i);
  assert.match(html, /<meta\s+property="og:image"\s+content="https:\/\/pixelflows\.xyz\/og-image\.png"/i);
  assert.match(html, /<meta\s+name="twitter:image"\s+content="https:\/\/pixelflows\.xyz\/og-image\.png"/i);
  assert.match(html, /<noscript>/i);
  assert.ok(!html.includes('href="#/'), 'noscript links must use clean paths instead of hash links');

  const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  assert.ok(jsonLdMatch, 'Missing JSON-LD script');
  const ld = JSON.parse(jsonLdMatch[1]) as { '@graph': Array<{ '@type': string; mainEntity?: unknown[] }> };
  assert.ok(Array.isArray(ld['@graph']), 'Expected @graph array in JSON-LD');
  const types = ld['@graph'].map((node) => node['@type']);
  assert.ok(types.includes('WebSite'));
  assert.ok(types.includes('WebApplication'));
  assert.ok(types.includes('FAQPage'));
  const faq = ld['@graph'].find((n) => n['@type'] === 'FAQPage');
  assert.equal(faq?.mainEntity?.length, 5);
});

test('all canonical routes have unique 50-60 char titles, unique 140-160 char descriptions, and clean paths', () => {
  const paths = new Set<string>();
  const titles = new Set<string>();
  const descs = new Set<string>();

  for (const r of PUBLIC_CANONICAL_ROUTES) {
    assert.ok(r.path.startsWith('/'), `Path must start with /: ${r.path}`);
    assert.ok(!r.path.includes('//'), `Path must not contain double slash: ${r.path}`);
    if (r.path !== '/') {
      assert.ok(r.path.endsWith('/'), `Non-root canonical path must end with trailing slash: ${r.path}`);
    }
    assert.equal(r.path, r.path.toLowerCase(), `Path must be lowercase: ${r.path}`);
    assert.ok(!r.path.includes('#'), `Path must not contain hash: ${r.path}`);
    assert.ok(!paths.has(r.path), `Duplicate path: ${r.path}`);
    paths.add(r.path);

    assert.ok(r.title.length >= 50 && r.title.length <= 60, `Title length ${r.title.length} outside 50-60 for ${r.path}: "${r.title}"`);
    assert.ok(!titles.has(r.title), `Duplicate title: ${r.title}`);
    titles.add(r.title);

    assert.ok(r.description.length >= 140 && r.description.length <= 160, `Description length ${r.description.length} outside 140-160 for ${r.path}`);
    assert.ok(!descs.has(r.description), `Duplicate description on ${r.path}`);
    descs.add(r.description);
  }
});

test('public/robots.txt allows crawling and declares https://pixelflows.xyz/sitemap.xml', () => {
  const robots = fs.readFileSync(path.join(ROOT, 'public/robots.txt'), 'utf8');
  assert.match(robots, /User-agent:\s*\*/i);
  assert.match(robots, /Allow:\s*\//i);
  assert.match(robots, /Sitemap:\s*https:\/\/pixelflows\.xyz\/sitemap\.xml/i);
});

test('public/sitemap.xml matches every canonical route character-for-character with valid XML', () => {
  const xml = fs.readFileSync(path.join(ROOT, 'public/sitemap.xml'), 'utf8');
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);

  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const lastmods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  const expectedLocs = PUBLIC_CANONICAL_ROUTES.map((r) => `${SITE_ORIGIN}${r.path}`);

  assert.deepEqual(locs, expectedLocs);
  assert.equal(lastmods.length, expectedLocs.length);
  for (const d of lastmods) {
    assert.equal(d, SITEMAP_LASTMOD);
  }
  for (const loc of locs) {
    assert.ok(loc.startsWith('https://pixelflows.xyz/'));
    assert.ok(loc.endsWith('/'), `Sitemap URL must end with trailing slash: ${loc}`);
    assert.ok(!loc.replace('https://', '').includes('//'), `Sitemap URL must not contain double slash: ${loc}`);
    assert.ok(!loc.includes('#'));
    assert.ok(!loc.includes('404'));
  }
});

test('public/_redirects configures Netlify SPA fallback and browserconfig references existing icon', () => {
  const redirects = fs.readFileSync(path.join(ROOT, 'public/_redirects'), 'utf8').trim();
  assert.equal(redirects, '/*    /index.html   200');

  const cfg = fs.readFileSync(path.join(ROOT, 'public/browserconfig.xml'), 'utf8');
  assert.match(cfg, /<TileColor>#0B1120<\/TileColor>/i);
  assert.match(cfg, /src="\/pwa-192x192\.png"/i);
  assert.ok(fs.existsSync(path.join(ROOT, 'public/pwa-192x192.png')));
});
