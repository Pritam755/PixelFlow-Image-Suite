import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePageSizePoints,
  computePdfFitPlacement,
  formatPageNumberLabel,
  formatPageRange,
  getEffectivePageDimensions,
  hexToRgbUnit,
  normalizedRectToPdfRect,
  normalizedTopLeftToPdfPoint,
  normalizeRotationDelta,
  parsePageRange,
  reorderArray,
  stripPdfExtension,
} from './pdfMath';

test('parsePageRange parses singles, ranges, reversed ranges, and deduplicates', () => {
  const result = parsePageRange('1-3, 5, 3, 8-7', 10);
  assert.equal(result.error, null);
  assert.deepEqual(result.pages, [1, 2, 3, 5, 7, 8]);
});

test('parsePageRange validates empty, malformed, and out-of-range inputs', () => {
  assert.ok(parsePageRange('   ', 5).error);
  assert.ok(parsePageRange('abc', 5).error);
  assert.ok(parsePageRange('9', 5).error);
  assert.ok(parsePageRange('7-10', 5).error);
});

test('formatPageRange condenses consecutive sequences cleanly', () => {
  assert.equal(formatPageRange([1, 2, 3, 5, 7, 8, 9]), '1-3, 5, 7-9');
  assert.equal(formatPageRange([4]), '4');
  assert.equal(formatPageRange([]), '');
});

test('reorderArray moves element cleanly without mutating source', () => {
  const src = ['a', 'b', 'c', 'd'];
  assert.deepEqual(reorderArray(src, 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(reorderArray(src, 3, 1), ['a', 'd', 'b', 'c']);
  assert.deepEqual(src, ['a', 'b', 'c', 'd']);
});

test('rotation helpers normalize angles and swap dimensions on 90/270', () => {
  assert.equal(normalizeRotationDelta(-90), 270);
  assert.equal(normalizeRotationDelta(450), 90);
  assert.deepEqual(getEffectivePageDimensions(600, 800, 90), {
    widthPt: 800,
    heightPt: 600,
  });
  assert.deepEqual(getEffectivePageDimensions(600, 800, 180), {
    widthPt: 600,
    heightPt: 800,
  });
});

test('coordinate conversions map visual top-left to PDF bottom-left', () => {
  assert.deepEqual(normalizedTopLeftToPdfPoint(0.25, 0.2, 600, 800), {
    x: 150,
    y: 640,
  });
  const rect = normalizedRectToPdfRect(0.1, 0.2, 0.5, 0.25, 600, 800);
  assert.equal(rect.x, 60);
  assert.equal(rect.width, 300);
  assert.equal(rect.height, 200);
  assert.equal(Math.round(rect.y), 440);
});

test('computePageSizePoints and computePdfFitPlacement respect aspect ratio and margins', () => {
  const landscapeA4 = computePageSizePoints('a4', 'auto', 1600, 900, 24);
  assert.ok(landscapeA4.widthPt > landscapeA4.heightPt);

  const placement = computePdfFitPlacement(1600, 800, 600, 400, 20);
  assert.ok(Math.abs(placement.width / placement.height - 2) < 0.001);
  assert.ok(placement.x >= 20 && placement.y >= 20);
});

test('formatPageNumberLabel, hexToRgbUnit, and stripPdfExtension work accurately', () => {
  assert.equal(formatPageNumberLabel('numeric', 2, 5), '2');
  assert.equal(formatPageNumberLabel('slash', 2, 5), '2 / 5');
  assert.equal(formatPageNumberLabel('page-of', 2, 5), 'Page 2 of 5');

  const rgb = hexToRgbUnit('#2563EB');
  assert.ok(Math.abs(rgb.r - 37 / 255) < 0.001);
  assert.ok(Math.abs(rgb.g - 99 / 255) < 0.001);
  assert.ok(Math.abs(rgb.b - 235 / 255) < 0.001);

  assert.equal(stripPdfExtension('Annual-Report.PDF'), 'Annual-Report');
});
