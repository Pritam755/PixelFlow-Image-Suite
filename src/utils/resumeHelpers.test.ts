import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildResumeFilename,
  createBlankResume,
  createSampleResume,
  formatDateRange,
  getResumePageDimensionsPt,
  hexToNormalizedRgb,
  parseBulletLines,
  parseSkillsInput,
  sanitizePdfText,
  wrapTextToWidth,
} from './resumeHelpers';

test('parseBulletLines strips leading bullets, blanks, and whitespace', () => {
  const input = '• Shipped feature A\n\n  - Reduced latency by 30%  \n* Led 4 engineers\n   ';
  assert.deepEqual(parseBulletLines(input), [
    'Shipped feature A',
    'Reduced latency by 30%',
    'Led 4 engineers',
  ]);
});

test('parseSkillsInput splits commas, trims, and deduplicates case-insensitively', () => {
  assert.deepEqual(parseSkillsInput('React, TypeScript, react, , Figma ,  FIGMA'), [
    'React',
    'TypeScript',
    'Figma',
  ]);
});

test('formatDateRange handles current roles and partial dates', () => {
  assert.equal(formatDateRange('Jan 2022', 'Dec 2024', false), 'Jan 2022 – Dec 2024');
  assert.equal(formatDateRange('Mar 2023', '', true), 'Mar 2023 – Present');
  assert.equal(formatDateRange('2020', '', false), '2020');
  assert.equal(formatDateRange('', '2024', false), '2024');
});

test('buildResumeFilename produces clean lowercase PDF filenames', () => {
  assert.equal(buildResumeFilename('Jordan Taylor'), 'jordan-taylor-resume.pdf');
  assert.equal(buildResumeFilename('  Ana  M. O\'Connor! '), 'ana-m-o-connor-resume.pdf');
  assert.equal(buildResumeFilename('   '), 'resume-resume.pdf');
});

test('getResumePageDimensionsPt returns exact US Letter and A4 sizes', () => {
  assert.deepEqual(getResumePageDimensionsPt('letter'), { width: 612, height: 792 });
  assert.deepEqual(getResumePageDimensionsPt('a4'), { width: 595.28, height: 841.89 });
});

test('hexToNormalizedRgb validates and converts hex colors', () => {
  const blue = hexToNormalizedRgb('#2563EB');
  assert.ok(Math.abs(blue.r - 37 / 255) < 0.001);
  assert.ok(Math.abs(blue.g - 99 / 255) < 0.001);
  assert.ok(Math.abs(blue.b - 235 / 255) < 0.001);

  // Invalid fallback returns brand blue
  const fallback = hexToNormalizedRgb('invalid');
  assert.ok(Math.abs(fallback.b - 235 / 255) < 0.001);
});

test('sanitizePdfText normalizes smart punctuation and removes unsupported glyphs', () => {
  assert.equal(sanitizePdfText('“Hello” — it’s a test… 🚀'), '"Hello" - it\'s a test... ');
});

test('wrapTextToWidth wraps words cleanly and breaks long tokens', () => {
  const measure = (s: string) => s.length;
  const wrapped = wrapTextToWidth('one two three four five', 10, measure);
  assert.deepEqual(wrapped, ['one two', 'three four', 'five']);

  const longToken = wrapTextToWidth('abcdefghijklmnop', 6, measure);
  assert.deepEqual(longToken, ['abcdef', 'ghijkl', 'mnop']);
});

test('sample and blank resume factories return valid structures', () => {
  const sample = createSampleResume();
  assert.ok(sample.personal.fullName.length > 0);
  assert.ok(sample.experience.length >= 1);
  assert.ok(sample.education.length >= 1);
  assert.ok(sample.skills.length >= 1);

  const blank = createBlankResume();
  assert.equal(blank.personal.fullName, '');
  assert.equal(blank.experience.length, 0);
});
