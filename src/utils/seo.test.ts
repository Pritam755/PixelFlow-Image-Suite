import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('index.html has valid Bing/SEO metadata, length guidelines, and parseable JSON-LD @graph', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  // Title length 30-60 chars
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  assert.ok(titleMatch, 'Missing <title> tag');
  const title = titleMatch[1].replace(/&amp;/g, '&').trim();
  assert.ok(title.length >= 30 && title.length <= 60, `Title length ${title.length} outside 30-60: "${title}"`);
  assert.ok(title.includes('PixelFlows'));

  // Meta description length 120-160 chars
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  assert.ok(descMatch, 'Missing meta description');
  const desc = descMatch[1].trim();
  assert.ok(desc.length >= 120 && desc.length <= 160, `Description length ${desc.length} outside 120-160`);

  // Bing/crawler directives and OpenGraph/Twitter image cards
  assert.match(html, /<meta\s+name="bingbot"\s+content="index,\s*follow"/i);
  assert.match(html, /<meta\s+name="msapplication-config"\s+content="\/browserconfig\.xml"/i);
  assert.match(html, /<link\s+rel="sitemap"[^>]*href="\/sitemap\.xml"/i);
  assert.match(html, /<link\s+rel="canonical"/i);
  assert.match(html, /<meta\s+property="og:image"\s+content="\/og-image\.png"/i);
  assert.match(html, /<meta\s+name="twitter:image"\s+content="\/og-image\.png"/i);
  assert.match(html, /<noscript>/i);

  // JSON-LD validity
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

test('public/robots.txt allows Bingbot and declares an absolute Sitemap URL', () => {
  const robots = fs.readFileSync(path.join(ROOT, 'public/robots.txt'), 'utf8');
  assert.match(robots, /User-agent:\s*Bingbot/i);
  assert.match(robots, /Allow:\s*\//i);
  assert.match(robots, /Sitemap:\s*https:\/\/\S+\/sitemap\.xml/i);
});

test('public/sitemap.xml is well-formed XML with clean canonical https URL and no hash fragments', () => {
  const xml = fs.readFileSync(path.join(ROOT, 'public/sitemap.xml'), 'utf8');
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length >= 1, 'Expected at least one <loc> entry');
  for (const loc of locs) {
    assert.ok(loc.startsWith('https://'), `Sitemap URL must use https: ${loc}`);
    assert.ok(!loc.includes('#'), `Sitemap URL must not contain hash fragments: ${loc}`);
  }
});

test('public/browserconfig.xml references valid existing tile icon', () => {
  const cfg = fs.readFileSync(path.join(ROOT, 'public/browserconfig.xml'), 'utf8');
  assert.match(cfg, /<TileColor>#0B1120<\/TileColor>/i);
  assert.match(cfg, /src="\/pwa-192x192\.png"/i);
  assert.ok(fs.existsSync(path.join(ROOT, 'public/pwa-192x192.png')));
});
