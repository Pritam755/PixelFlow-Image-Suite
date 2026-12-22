import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOutputFilename,
  clampCropRect,
  computeProportionalHeight,
  computeProportionalWidth,
  computeSavingsPercent,
  computeTargetOutputDimensions,
  createCenteredCropRect,
  formatBytes,
  getTransformedDimensions,
  pxToUnit,
  resolveExportMimeType,
  rgbToHex,
  rgbToHsl,
  unitToPx,
} from './imageMath';

test('DPI unit conversions convert cleanly between px, inch, cm, and mm', () => {
  assert.equal(pxToUnit(96, 'inch'), 1);
  assert.equal(unitToPx(1, 'inch'), 96);
  assert.equal(pxToUnit(96, 'cm'), 2.54);
  assert.equal(unitToPx(2.54, 'cm'), 96);
  assert.equal(pxToUnit(96, 'mm'), 25.4);
  assert.equal(unitToPx(25.4, 'mm'), 96);
  assert.equal(pxToUnit(1920, 'px'), 1920);
});

test('getTransformedDimensions swaps width and height on 90 and 270 degree rotations', () => {
  assert.deepEqual(getTransformedDimensions(1920, 1080, 0), { width: 1920, height: 1080 });
  assert.deepEqual(getTransformedDimensions(1920, 1080, 90), { width: 1080, height: 1920 });
  assert.deepEqual(getTransformedDimensions(1920, 1080, 180), { width: 1920, height: 1080 });
  assert.deepEqual(getTransformedDimensions(1920, 1080, 270), { width: 1080, height: 1920 });
});

test('proportional resize helpers preserve aspect ratio', () => {
  assert.equal(computeProportionalHeight(960, 1920, 1080), 540);
  assert.equal(computeProportionalWidth(540, 1920, 1080), 960);
});

test('computeTargetOutputDimensions respects percentage, dimensions, and doNotEnlarge', () => {
  const baseResize = {
    method: 'percentage' as const,
    unit: 'px' as const,
    widthPx: 800,
    heightPx: 600,
    percentage: 50,
    lockAspectRatio: true,
    doNotEnlarge: false,
    presetId: '',
  };

  assert.deepEqual(
    computeTargetOutputDimensions({
      sourceWidth: 1000,
      sourceHeight: 500,
      resize: baseResize,
      applyResize: true,
    }),
    { width: 500, height: 250 }
  );

  // Do not enlarge clamps upscaling back to original
  assert.deepEqual(
    computeTargetOutputDimensions({
      sourceWidth: 800,
      sourceHeight: 600,
      resize: { ...baseResize, method: 'dimensions', widthPx: 1600, heightPx: 1200, doNotEnlarge: true },
      applyResize: true,
    }),
    { width: 800, height: 600 }
  );

  // Batch secondary image with different aspect ratio scales proportionally by width when locked
  assert.deepEqual(
    computeTargetOutputDimensions({
      sourceWidth: 1000,
      sourceHeight: 1000,
      resize: { ...baseResize, method: 'dimensions', widthPx: 500, heightPx: 250, lockAspectRatio: true },
      isBatchItem: true,
      activeReferenceWidth: 1000,
      activeReferenceHeight: 500,
      applyResize: true,
    }),
    { width: 500, height: 500 }
  );
});

test('centered crop rect and clamping stay within bounds', () => {
  const squareCrop = createCenteredCropRect(1920, 1080, 1);
  assert.deepEqual(squareCrop, { x: 420, y: 0, width: 1080, height: 1080 });

  const clamped = clampCropRect({ x: 900, y: 800, width: 500, height: 500 }, 1000, 1000);
  assert.deepEqual(clamped, { x: 500, y: 500, width: 500, height: 500 });
});

test('export MIME resolution and filename builder produce valid names', () => {
  assert.equal(resolveExportMimeType('original', 'image/jpeg'), 'image/jpeg');
  assert.equal(resolveExportMimeType('original', 'image/gif'), 'image/png');
  assert.equal(resolveExportMimeType('image/webp', 'image/png'), 'image/webp');

  assert.equal(buildOutputFilename('vacation.photo.PNG', 'image/jpeg', 'resize'), 'vacation.photo-resized.jpg');
  assert.equal(buildOutputFilename('avatar.jpg', 'image/webp', 'compress'), 'avatar-compressed.webp');
  assert.equal(buildOutputFilename('banner', 'image/png', 'crop'), 'banner-cropped.png');
});

test('formatting and color conversion helpers return accurate strings', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatBytes(2 * 1024 * 1024), '2.00 MB');
  assert.equal(computeSavingsPercent(1000, 360), 64);
  assert.equal(rgbToHex(37, 99, 235), '#2563EB');
  assert.equal(rgbToHsl(37, 99, 235), 'hsl(221, 83%, 53%)');
});

test('navigation presets have unique IDs and valid social preset references', async () => {
  const { ALL_NAV_PRESETS, NAV_MENUS, getDefaultPresetForTool, getNavPresetById } = await import(
    './navPresets'
  );
  const { SOCIAL_PRESETS } = await import('../types/editor');

  assert.equal(NAV_MENUS.length, 7);
  assert.ok(NAV_MENUS.some((m) => m.id === 'pdf'));
  assert.ok(NAV_MENUS.some((m) => m.id === 'resume'));
  const ids = new Set(ALL_NAV_PRESETS.map((p) => p.id));
  assert.equal(ids.size, ALL_NAV_PRESETS.length);

  const validSocialIds = new Set(SOCIAL_PRESETS.map((s) => s.id));
  for (const preset of ALL_NAV_PRESETS) {
    if (preset.socialPresetId) {
      assert.ok(validSocialIds.has(preset.socialPresetId), `Invalid social preset: ${preset.socialPresetId}`);
    }
    assert.ok(preset.heading.length > 5);
  }

  assert.equal(getNavPresetById('png-to-jpg').defaultFormat, 'image/jpeg');
  assert.equal(getNavPresetById('image-enlarger').defaultPercentage, 150);
  assert.equal(getDefaultPresetForTool('compress').id, 'image-compressor');
});

test('hash routing parses tool routes, legal pages, and resolves SEO metadata', async () => {
  const {
    buildHashForPage,
    buildHashForPreset,
    getMetadataForRoute,
    parseHashRoute,
  } = await import('./routing');

  assert.deepEqual(parseHashRoute(''), { kind: 'tool', presetId: 'image-resizer' });
  assert.deepEqual(parseHashRoute('#/crop'), { kind: 'tool', presetId: 'crop-image' });
  assert.deepEqual(parseHashRoute('#/compress'), { kind: 'tool', presetId: 'image-compressor' });
  assert.deepEqual(parseHashRoute('#/convert'), { kind: 'tool', presetId: 'image-converter' });
  assert.deepEqual(parseHashRoute('#/bulk-resize'), { kind: 'tool', presetId: 'bulk-resize' });
  assert.deepEqual(parseHashRoute('#/rotate'), { kind: 'tool', presetId: 'rotate-image' });
  assert.deepEqual(parseHashRoute('#/png-to-jpg'), { kind: 'tool', presetId: 'png-to-jpg' });
  assert.deepEqual(parseHashRoute('#/pdf-editor'), { kind: 'tool', presetId: 'pdf-editor' });
  assert.deepEqual(parseHashRoute('#/merge-pdf'), { kind: 'tool', presetId: 'merge-pdf' });
  assert.deepEqual(parseHashRoute('#/split-pdf'), { kind: 'tool', presetId: 'split-pdf' });
  assert.deepEqual(parseHashRoute('#/resume'), { kind: 'tool', presetId: 'resume-builder' });
  assert.deepEqual(parseHashRoute('#/resume-builder'), { kind: 'tool', presetId: 'resume-builder' });
  assert.deepEqual(parseHashRoute('#/about'), { kind: 'page', pageId: 'about' });
  assert.deepEqual(parseHashRoute('#/privacy'), { kind: 'page', pageId: 'privacy' });
  assert.deepEqual(parseHashRoute('#/terms'), { kind: 'page', pageId: 'terms' });
  assert.deepEqual(parseHashRoute('#/contact'), { kind: 'page', pageId: 'contact' });
  assert.deepEqual(parseHashRoute('#/nonexistent'), { kind: 'tool', presetId: 'image-resizer' });

  assert.equal(buildHashForPreset('image-compressor'), '#/compress');
  assert.equal(buildHashForPage('privacy'), '#/privacy');

  const compressMeta = getMetadataForRoute({ kind: 'tool', presetId: 'image-compressor' });
  assert.ok(compressMeta.title.includes('Compress'));
  assert.ok(compressMeta.description.length >= 80);

  const privacyMeta = getMetadataForRoute({ kind: 'page', pageId: 'privacy' });
  assert.ok(privacyMeta.title.includes('Privacy Policy'));
});


