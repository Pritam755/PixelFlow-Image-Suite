import type { ToolMode } from '../types/editor';

export interface Tilt3DState {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  isActive: boolean;
}

export interface ToolScenePose {
  frameScaleX: number;
  frameScaleY: number;
  bracketInset: number;
  layerSpacing: number;
  layerFanAngle: number;
  steppedRotation: boolean;
  accentHex: number;
  secondaryHex: number;
}

export const NEUTRAL_TILT_STATE: Tilt3DState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  isActive: false,
};

/**
 * Pure pointer-to-3D-tilt math.
 * Given pointer coordinates relative to an element's bounding rect, returns
 * clamped rotateX/rotateY angles (degrees) and normalized specular glare coordinates (0..100%).
 */
export function computeTilt3D(
  pointerX: number,
  pointerY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxTiltDeg = 8
): Tilt3DState {
  if (rect.width <= 0 || rect.height <= 0 || maxTiltDeg <= 0) {
    return NEUTRAL_TILT_STATE;
  }

  const rawNormX = (pointerX - rect.left) / rect.width;
  const rawNormY = (pointerY - rect.top) / rect.height;

  const normX = Math.max(0, Math.min(1, rawNormX));
  const normY = Math.max(0, Math.min(1, rawNormY));

  // Center around 0 (-0.5 .. +0.5)
  const dx = normX - 0.5;
  const dy = normY - 0.5;

  // Moving pointer right rotates Y positive; moving pointer down rotates X negative
  const rotateY = Number((dx * 2 * maxTiltDeg).toFixed(2));
  const rotateX = Number((-dy * 2 * maxTiltDeg).toFixed(2));

  return {
    rotateX,
    rotateY,
    glareX: Number((normX * 100).toFixed(1)),
    glareY: Number((normY * 100).toFixed(1)),
    isActive: true,
  };
}

/**
 * Frame-rate independent exponential damping.
 */
export function dampValue(
  current: number,
  target: number,
  lambda: number,
  deltaSec: number
): number {
  const safeDelta = Math.max(0, Math.min(deltaSec, 0.25));
  const alpha = 1 - Math.exp(-lambda * safeDelta);
  return current + (target - current) * alpha;
}

/**
 * Returns the target 3D architectural choreography pose for each ImageResizer tool mode.
 */
export function getToolScenePose(tool: ToolMode): ToolScenePose {
  switch (tool) {
    case 'crop':
      return {
        frameScaleX: 0.94,
        frameScaleY: 0.94,
        bracketInset: 0.24,
        layerSpacing: 0.34,
        layerFanAngle: 0.08,
        steppedRotation: false,
        accentHex: 0x2563eb,
        secondaryHex: 0x0ea5e9,
      };
    case 'compress':
      return {
        frameScaleX: 0.88,
        frameScaleY: 0.88,
        bracketInset: 0.06,
        layerSpacing: 0.16,
        layerFanAngle: 0.04,
        steppedRotation: false,
        accentHex: 0x16a34a,
        secondaryHex: 0x2563eb,
      };
    case 'convert':
      return {
        frameScaleX: 1.0,
        frameScaleY: 1.0,
        bracketInset: 0.04,
        layerSpacing: 0.52,
        layerFanAngle: 0.24,
        steppedRotation: false,
        accentHex: 0x4f46e5,
        secondaryHex: 0x2563eb,
      };
    case 'rotate':
      return {
        frameScaleX: 0.96,
        frameScaleY: 0.96,
        bracketInset: 0.05,
        layerSpacing: 0.36,
        layerFanAngle: 0.12,
        steppedRotation: true,
        accentHex: 0x2563eb,
        secondaryHex: 0x0284c7,
      };
    case 'color-picker':
      return {
        frameScaleX: 1.02,
        frameScaleY: 1.02,
        bracketInset: 0.08,
        layerSpacing: 0.44,
        layerFanAngle: 0.18,
        steppedRotation: false,
        accentHex: 0x0284c7,
        secondaryHex: 0x10b981,
      };
    case 'bulk-resize':
      return {
        frameScaleX: 1.06,
        frameScaleY: 0.92,
        bracketInset: 0.03,
        layerSpacing: 0.56,
        layerFanAngle: 0.28,
        steppedRotation: false,
        accentHex: 0x2563eb,
        secondaryHex: 0x3b82f6,
      };
    case 'resize':
    default:
      return {
        frameScaleX: 1.04,
        frameScaleY: 1.0,
        bracketInset: 0.04,
        layerSpacing: 0.38,
        layerFanAngle: 0.14,
        steppedRotation: false,
        accentHex: 0x2563eb,
        secondaryHex: 0x38bdf8,
      };
  }
}
