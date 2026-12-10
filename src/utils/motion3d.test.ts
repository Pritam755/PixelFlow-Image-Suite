import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NEUTRAL_TILT_STATE,
  computeTilt3D,
  dampValue,
  getToolScenePose,
} from './motion3d';

test('computeTilt3D returns zero rotation at element center', () => {
  const rect = { left: 100, top: 200, width: 400, height: 200 };
  const result = computeTilt3D(300, 300, rect, 10);
  assert.equal(result.rotateX, 0);
  assert.equal(result.rotateY, 0);
  assert.equal(result.glareX, 50);
  assert.equal(result.glareY, 50);
  assert.equal(result.isActive, true);
});

test('computeTilt3D clamps rotation at extreme corners', () => {
  const rect = { left: 0, top: 0, width: 200, height: 100 };
  const topRight = computeTilt3D(500, -100, rect, 8);
  assert.equal(topRight.rotateY, 8);
  assert.equal(topRight.rotateX, 8);
  assert.equal(topRight.glareX, 100);
  assert.equal(topRight.glareY, 0);

  const bottomLeft = computeTilt3D(-50, 300, rect, 8);
  assert.equal(bottomLeft.rotateY, -8);
  assert.equal(bottomLeft.rotateX, -8);
  assert.equal(bottomLeft.glareX, 0);
  assert.equal(bottomLeft.glareY, 100);
});

test('computeTilt3D handles degenerate dimensions safely', () => {
  const result = computeTilt3D(10, 10, { left: 0, top: 0, width: 0, height: 100 }, 8);
  assert.deepEqual(result, NEUTRAL_TILT_STATE);
});

test('dampValue approaches target monotonically and clamps large deltas', () => {
  const step1 = dampValue(0, 10, 5, 0.1);
  assert.ok(step1 > 0 && step1 < 10);

  const step2 = dampValue(step1, 10, 5, 0.1);
  assert.ok(step2 > step1 && step2 < 10);

  const zeroDt = dampValue(3, 10, 5, 0);
  assert.equal(zeroDt, 3);
});

test('getToolScenePose distinguishes compress, crop, convert, and rotate choreography', () => {
  const resizePose = getToolScenePose('resize');
  const cropPose = getToolScenePose('crop');
  const compressPose = getToolScenePose('compress');
  const convertPose = getToolScenePose('convert');
  const rotatePose = getToolScenePose('rotate');

  assert.ok(cropPose.bracketInset > resizePose.bracketInset);
  assert.ok(compressPose.layerSpacing < resizePose.layerSpacing);
  assert.ok(convertPose.layerSpacing > resizePose.layerSpacing);
  assert.equal(rotatePose.steppedRotation, true);
  assert.equal(resizePose.steppedRotation, false);
});
