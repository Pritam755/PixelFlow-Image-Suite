import assert from 'node:assert/strict';
import test from 'node:test';
import { getRouteCopy, ROUTE_HOW_TO_GUIDES } from '../data/routeCopy.ts';
import { PUBLIC_CANONICAL_ROUTES } from './routing.ts';

const NON_LEGAL_ROUTES = PUBLIC_CANONICAL_ROUTES.filter((r) => r.route.kind === 'tool');

const PDF_ONLY_PATHS = [
  '/pdf-editor',
  '/merge-pdf',
  '/split-pdf',
  '/rotate-pdf',
  '/watermark-pdf',
  '/sign-pdf',
];

const FORBIDDEN_IMAGE_WORD_RE = /\b(images?|photos?|photographs?)\b/i;

function flattenCopyText(path: string): string {
  const copy = getRouteCopy(path);
  const parts: string[] = [
    copy.howTo.heading,
    copy.howTo.subtitle,
    ...copy.howTo.steps.flatMap((s) => [s.title, s.description]),
    copy.features.heading,
    copy.features.subtitle,
    ...copy.features.cards.flatMap((c) => [c.title, c.description]),
    copy.faq.heading,
    copy.faq.subtitle,
    ...copy.faq.items.flatMap((f) => [f.question, f.answer]),
  ];
  return parts.join(' ');
}

test('every non-legal canonical route (41 routes) has a dedicated How-To entry', () => {
  assert.equal(NON_LEGAL_ROUTES.length, 41);
  for (const entry of NON_LEGAL_ROUTES) {
    const guide = ROUTE_HOW_TO_GUIDES[entry.path];
    assert.ok(guide, `Missing ROUTE_HOW_TO_GUIDES entry for ${entry.path}`);
    assert.ok(guide.heading.trim().length > 10, `Heading too short for ${entry.path}`);
    assert.ok(guide.subtitle.trim().length > 15, `Subtitle too short for ${entry.path}`);
    assert.equal(guide.steps.length, 3, `Expected 3 steps for ${entry.path}`);
    assert.deepEqual(
      guide.steps.map((s) => s.number),
      ['1', '2', '3'],
      `Expected steps numbered 1,2,3 for ${entry.path}`
    );
    for (const step of guide.steps) {
      assert.ok(step.title.trim().length > 4, `Step title too short on ${entry.path}`);
      assert.ok(step.description.trim().length > 20, `Step description too short on ${entry.path}`);
    }
  }
});

test('all How-To headings are unique across the 41 tool/preset routes', () => {
  const seen = new Map<string, string>();
  for (const entry of NON_LEGAL_ROUTES) {
    const heading = ROUTE_HOW_TO_GUIDES[entry.path].heading;
    assert.ok(
      !seen.has(heading),
      `Duplicate How-To heading "${heading}" shared by ${seen.get(heading)} and ${entry.path}`
    );
    seen.set(heading, entry.path);
  }
});

test('only the homepage uses "How to Edit Your Images in 3 Steps"', () => {
  assert.equal(ROUTE_HOW_TO_GUIDES['/'].heading, 'How to Edit Your Images in 3 Steps');
  for (const entry of NON_LEGAL_ROUTES) {
    if (entry.path === '/') continue;
    const heading = ROUTE_HOW_TO_GUIDES[entry.path].heading;
    assert.ok(
      !heading.includes('How to Edit Your Images'),
      `Route ${entry.path} must not reuse homepage heading: "${heading}"`
    );
  }
});

test('PDF-only routes do not mention images or photos in How-To, features, or FAQ copy', () => {
  for (const path of PDF_ONLY_PATHS) {
    const text = flattenCopyText(path);
    const match = text.match(FORBIDDEN_IMAGE_WORD_RE);
    assert.equal(
      match,
      null,
      `PDF-only route ${path} should not mention "${match?.[0]}" in its page copy`
    );
  }
});

test('PDF/Image conversion routes mention both PDF and image concepts', () => {
  for (const path of ['/pdf-to-image', '/image-to-pdf']) {
    const text = flattenCopyText(path);
    assert.match(text, /\bPDF\b/i, `${path} should mention PDF`);
    assert.match(text, /\bimages?\b/i, `${path} should mention images`);
  }
});

test('Resume Builder uses resume-specific How-To copy without image wording', () => {
  const guide = ROUTE_HOW_TO_GUIDES['/resume-builder'];
  assert.ok(guide, 'Missing /resume-builder guide');
  assert.match(guide.heading, /resume/i);
  const text = [
    guide.heading,
    guide.subtitle,
    ...guide.steps.flatMap((s) => [s.title, s.description]),
  ].join(' ');
  assert.equal(text.match(FORBIDDEN_IMAGE_WORD_RE), null);
});

test('social media presets explicitly mention their exact pixel dimensions', () => {
  const expectedDims: Record<string, string> = {
    '/preset-instagram-post': '1080 × 1080',
    '/preset-instagram-story': '1080 × 1920',
    '/preset-youtube-thumbnail': '1280 × 720',
    '/preset-facebook-cover': '820 × 312',
    '/preset-twitter-header': '1500 × 500',
  };
  for (const [path, dims] of Object.entries(expectedDims)) {
    const text = flattenCopyText(path);
    assert.ok(text.includes(dims), `${path} should mention dimensions "${dims}"`);
  }
});

test('pair-specific converter presets mention both source and target formats', () => {
  const pairs: Record<string, [RegExp, RegExp]> = {
    '/webp-to-png': [/\bWebP\b/i, /\bPNG\b/i],
    '/webp-to-jpg': [/\bWebP\b/i, /\bJPG\b/i],
    '/png-to-jpg': [/\bPNG\b/i, /\bJPG\b/i],
    '/jpg-to-png': [/\bJPG\b/i, /\bPNG\b/i],
    '/jpg-to-webp': [/\bJPG\b/i, /\bWebP\b/i],
  };
  for (const [path, [srcRe, dstRe]] of Object.entries(pairs)) {
    const guide = ROUTE_HOW_TO_GUIDES[path];
    const text = [
      guide.heading,
      guide.subtitle,
      ...guide.steps.flatMap((s) => [s.title, s.description]),
    ].join(' ');
    assert.match(text, srcRe, `${path} How-To should mention source format ${srcRe}`);
    assert.match(text, dstRe, `${path} How-To should mention target format ${dstRe}`);
  }
});
