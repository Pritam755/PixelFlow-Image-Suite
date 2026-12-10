import type {
  CropAspectPreset,
  CropRect,
  ExportFormat,
  ResizeSettings,
  ResizeUnit,
  ToolMode,
} from '../types/editor';

export const DPI = 96;
const CM_PER_INCH = 2.54;
const MM_PER_INCH = 25.4;

export function pxToUnit(px: number, unit: ResizeUnit): number {
  if (!Number.isFinite(px)) return 0;
  switch (unit) {
    case 'px':
      return Math.round(px);
    case 'inch':
      return Number((px / DPI).toFixed(2));
    case 'cm':
      return Number(((px / DPI) * CM_PER_INCH).toFixed(2));
    case 'mm':
      return Number(((px / DPI) * MM_PER_INCH).toFixed(1));
  }
}

export function unitToPx(value: number, unit: ResizeUnit): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  switch (unit) {
    case 'px':
      return Math.max(1, Math.round(value));
    case 'inch':
      return Math.max(1, Math.round(value * DPI));
    case 'cm':
      return Math.max(1, Math.round((value / CM_PER_INCH) * DPI));
    case 'mm':
      return Math.max(1, Math.round((value / MM_PER_INCH) * DPI));
  }
}

export function getTransformedDimensions(
  width: number,
  height: number,
  rotation: 0 | 90 | 180 | 270
): { width: number; height: number } {
  if (rotation === 90 || rotation === 270) {
    return { width: height, height: width };
  }
  return { width, height };
}

export function getAspectPresetRatio(
  preset: CropAspectPreset,
  sourceWidth: number,
  sourceHeight: number
): number | null {
  switch (preset) {
    case 'freeform':
      return null;
    case 'original':
      return sourceHeight > 0 ? sourceWidth / sourceHeight : 1;
    case '1:1':
      return 1;
    case '16:9':
      return 16 / 9;
    case '4:3':
      return 4 / 3;
    case '9:16':
      return 9 / 16;
  }
}

export function createCenteredCropRect(
  sourceWidth: number,
  sourceHeight: number,
  ratio: number | null
): CropRect {
  const safeW = Math.max(1, Math.round(sourceWidth));
  const safeH = Math.max(1, Math.round(sourceHeight));

  if (!ratio || ratio <= 0) {
    return { x: 0, y: 0, width: safeW, height: safeH };
  }

  const sourceRatio = safeW / safeH;
  let cropW: number;
  let cropH: number;

  if (sourceRatio > ratio) {
    cropH = safeH;
    cropW = Math.max(1, Math.round(safeH * ratio));
  } else {
    cropW = safeW;
    cropH = Math.max(1, Math.round(safeW / ratio));
  }

  return {
    x: Math.max(0, Math.round((safeW - cropW) / 2)),
    y: Math.max(0, Math.round((safeH - cropH) / 2)),
    width: Math.min(safeW, cropW),
    height: Math.min(safeH, cropH),
  };
}

export function clampCropRect(
  rect: CropRect,
  boundsWidth: number,
  boundsHeight: number
): CropRect {
  const maxW = Math.max(1, Math.round(boundsWidth));
  const maxH = Math.max(1, Math.round(boundsHeight));

  const width = Math.min(maxW, Math.max(1, Math.round(rect.width)));
  const height = Math.min(maxH, Math.max(1, Math.round(rect.height)));
  const x = Math.min(maxW - width, Math.max(0, Math.round(rect.x)));
  const y = Math.min(maxH - height, Math.max(0, Math.round(rect.y)));

  return { x, y, width, height };
}

export function computeProportionalHeight(
  newWidthPx: number,
  sourceWidth: number,
  sourceHeight: number
): number {
  if (sourceWidth <= 0 || sourceHeight <= 0) return Math.max(1, Math.round(newWidthPx));
  return Math.max(1, Math.round((newWidthPx * sourceHeight) / sourceWidth));
}

export function computeProportionalWidth(
  newHeightPx: number,
  sourceWidth: number,
  sourceHeight: number
): number {
  if (sourceWidth <= 0 || sourceHeight <= 0) return Math.max(1, Math.round(newHeightPx));
  return Math.max(1, Math.round((newHeightPx * sourceWidth) / sourceHeight));
}

export function computeTargetOutputDimensions(params: {
  sourceWidth: number;
  sourceHeight: number;
  resize: ResizeSettings;
  isBatchItem?: boolean;
  activeReferenceWidth?: number;
  activeReferenceHeight?: number;
  applyResize: boolean;
}): { width: number; height: number } {
  const { sourceWidth, sourceHeight, resize, applyResize } = params;
  const safeSrcW = Math.max(1, Math.round(sourceWidth));
  const safeSrcH = Math.max(1, Math.round(sourceHeight));

  if (!applyResize) {
    return { width: safeSrcW, height: safeSrcH };
  }

  let targetW: number;
  let targetH: number;

  if (resize.method === 'percentage') {
    const scale = Math.max(1, Math.min(500, resize.percentage)) / 100;
    targetW = Math.max(1, Math.round(safeSrcW * scale));
    targetH = Math.max(1, Math.round(safeSrcH * scale));
  } else {
    targetW = Math.max(1, Math.round(resize.widthPx));
    targetH = Math.max(1, Math.round(resize.heightPx));

    // When batch-processing different-aspect images with aspect lock enabled and no exact preset,
    // fit proportionally within target width to avoid distorting secondary batch images.
    if (
      params.isBatchItem &&
      resize.lockAspectRatio &&
      !resize.presetId &&
      params.activeReferenceWidth &&
      params.activeReferenceHeight
    ) {
      const refRatio = params.activeReferenceWidth / params.activeReferenceHeight;
      const itemRatio = safeSrcW / safeSrcH;
      if (Math.abs(refRatio - itemRatio) > 0.01) {
        targetH = Math.max(1, Math.round(targetW / itemRatio));
      }
    }
  }

  if (resize.doNotEnlarge && (targetW > safeSrcW || targetH > safeSrcH)) {
    if (resize.method === 'percentage' || resize.lockAspectRatio) {
      const clampScale = Math.min(1, safeSrcW / targetW, safeSrcH / targetH);
      targetW = Math.max(1, Math.round(targetW * clampScale));
      targetH = Math.max(1, Math.round(targetH * clampScale));
    } else {
      targetW = Math.min(targetW, safeSrcW);
      targetH = Math.min(targetH, safeSrcH);
    }
  }

  return { width: targetW, height: targetH };
}

export function resolveExportMimeType(
  exportFormat: ExportFormat,
  sourceMimeType: string
): 'image/jpeg' | 'image/png' | 'image/webp' {
  if (exportFormat !== 'original') {
    return exportFormat;
  }
  const normalized = sourceMimeType.toLowerCase();
  if (normalized === 'image/jpeg' || normalized === 'image/jpg') {
    return 'image/jpeg';
  }
  if (normalized === 'image/webp') {
    return 'image/webp';
  }
  // GIF / BMP / PNG preserve transparency cleanly as PNG when "Original" is chosen for canvas export
  return 'image/png';
}

export function getExtensionForMime(mime: string): string {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/webp':
      return 'webp';
    case 'image/png':
    default:
      return 'png';
  }
}

export function buildOutputFilename(
  originalName: string,
  outputMime: string,
  activeTool: ToolMode
): string {
  const lastDot = originalName.lastIndexOf('.');
  const baseName = lastDot > 0 ? originalName.slice(0, lastDot) : originalName;
  const cleanBase = baseName.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'image';

  const suffixMap: Record<ToolMode, string> = {
    resize: 'resized',
    'bulk-resize': 'resized',
    crop: 'cropped',
    compress: 'compressed',
    convert: 'converted',
    rotate: 'edited',
    'color-picker': 'edited',
  };

  const ext = getExtensionForMime(outputMime);
  return `${cleanBase}-${suffixMap[activeTool]}.${ext}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function computeSavingsPercent(originalBytes: number, outputBytes: number): number {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0) return 0;
  const delta = ((originalBytes - outputBytes) / originalBytes) * 100;
  return Math.round(delta);
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl(r: number, g: number, b: number): string {
  const rn = Math.max(0, Math.min(255, r)) / 255;
  const gn = Math.max(0, Math.min(255, g)) / 255;
  const bn = Math.max(0, Math.min(255, b)) / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}
