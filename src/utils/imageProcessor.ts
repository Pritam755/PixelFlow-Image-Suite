import JSZip from 'jszip';
import type {
  ExportSettings,
  ProcessedImageResult,
  ResizeSettings,
  ToolMode,
  TransformSettings,
  UploadedImage,
} from '../types/editor';
import {
  buildOutputFilename,
  clampCropRect,
  computeTargetOutputDimensions,
  getTransformedDimensions,
  resolveExportMimeType,
} from './imageMath';

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image in browser.'));
    img.src = src;
  });
}

export async function readUploadedFile(file: File): Promise<UploadedImage> {
  const previewUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(previewUrl);
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      file,
      name: file.name,
      mimeType: file.type || 'image/png',
      size: file.size,
      width: img.naturalWidth,
      height: img.naturalHeight,
      previewUrl,
      crop: null,
      transform: {
        rotation: 0,
        flipHorizontal: false,
        flipVertical: false,
      },
    };
  } catch (err) {
    URL.revokeObjectURL(previewUrl);
    throw err;
  }
}

export function renderTransformedCanvas(
  img: HTMLImageElement,
  transform: TransformSettings
): HTMLCanvasElement {
  const { width, height } = getTransformedDimensions(
    img.naturalWidth,
    img.naturalHeight,
    transform.rotation
  );

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((transform.rotation * Math.PI) / 180);
  ctx.scale(transform.flipHorizontal ? -1 : 1, transform.flipVertical ? -1 : 1);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  ctx.restore();

  return canvas;
}

function renderCroppedCanvas(
  sourceCanvas: HTMLCanvasElement,
  crop: { x: number; y: number; width: number; height: number } | null
): HTMLCanvasElement {
  if (!crop) return sourceCanvas;
  const clamped = clampCropRect(crop, sourceCanvas.width, sourceCanvas.height);

  if (
    clamped.x === 0 &&
    clamped.y === 0 &&
    clamped.width === sourceCanvas.width &&
    clamped.height === sourceCanvas.height
  ) {
    return sourceCanvas;
  }

  const canvas = document.createElement('canvas');
  canvas.width = clamped.width;
  canvas.height = clamped.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    sourceCanvas,
    clamped.x,
    clamped.y,
    clamped.width,
    clamped.height,
    0,
    0,
    clamped.width,
    clamped.height
  );

  return canvas;
}

function renderScaledCanvas(
  sourceCanvas: HTMLCanvasElement,
  targetWidth: number,
  targetHeight: number,
  fillWhiteBackground: boolean
): HTMLCanvasElement {
  let currentCanvas = sourceCanvas;
  let curW = currentCanvas.width;
  let curH = currentCanvas.height;

  // Multi-step progressive downsampling when scaling down >2x to preserve sharpness
  while (curW * 0.5 > targetWidth && curH * 0.5 > targetHeight) {
    const stepW = Math.max(targetWidth, Math.round(curW * 0.5));
    const stepH = Math.max(targetHeight, Math.round(curH * 0.5));
    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = stepW;
    stepCanvas.height = stepH;
    const stepCtx = stepCanvas.getContext('2d');
    if (!stepCtx) break;
    stepCtx.imageSmoothingEnabled = true;
    stepCtx.imageSmoothingQuality = 'high';
    stepCtx.drawImage(currentCanvas, 0, 0, curW, curH, 0, 0, stepW, stepH);
    currentCanvas = stepCanvas;
    curW = stepW;
    curH = stepH;
  }

  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = Math.max(1, targetWidth);
  finalCanvas.height = Math.max(1, targetHeight);
  const finalCtx = finalCanvas.getContext('2d');
  if (!finalCtx) throw new Error('Canvas 2D context unavailable.');

  if (fillWhiteBackground) {
    finalCtx.fillStyle = '#FFFFFF';
    finalCtx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
  }

  finalCtx.imageSmoothingEnabled = true;
  finalCtx.imageSmoothingQuality = 'high';
  finalCtx.drawImage(
    currentCanvas,
    0,
    0,
    curW,
    curH,
    0,
    0,
    finalCanvas.width,
    finalCanvas.height
  );

  return finalCanvas;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error(`Browser failed to encode image as ${mimeType}.`));
        }
      },
      mimeType,
      quality
    );
  });
}

async function encodeCanvasWithTargetSize(
  canvas: HTMLCanvasElement,
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp',
  qualityPercent: number,
  targetSizeKB: number | null
): Promise<{ blob: Blob; qualityUsed: number; targetHit: boolean | null }> {
  const supportsLossyQuality = mimeType === 'image/jpeg' || mimeType === 'image/webp';

  if (!supportsLossyQuality) {
    const blob = await canvasToBlob(canvas, mimeType);
    const targetHit =
      targetSizeKB && targetSizeKB > 0 ? blob.size <= targetSizeKB * 1024 : null;
    return { blob, qualityUsed: 100, targetHit };
  }

  if (!targetSizeKB || targetSizeKB <= 0) {
    const q = Math.max(0.01, Math.min(1, qualityPercent / 100));
    const blob = await canvasToBlob(canvas, mimeType, q);
    return { blob, qualityUsed: Math.round(q * 100), targetHit: null };
  }

  const targetBytes = targetSizeKB * 1024;

  // Quick check at high quality first
  const highBlob = await canvasToBlob(canvas, mimeType, 0.96);
  if (highBlob.size <= targetBytes) {
    return { blob: highBlob, qualityUsed: 96, targetHit: true };
  }

  // Binary search quality between 0.05 and 0.96
  let low = 0.05;
  let high = 0.96;
  let bestBlob: Blob | null = null;
  let bestQuality = low;

  for (let i = 0; i < 9; i++) {
    const mid = (low + high) / 2;
    const blob = await canvasToBlob(canvas, mimeType, mid);
    if (blob.size <= targetBytes) {
      bestBlob = blob;
      bestQuality = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  if (bestBlob) {
    return {
      blob: bestBlob,
      qualityUsed: Math.round(bestQuality * 100),
      targetHit: true,
    };
  }

  // Even lowest quality exceeds targetBytes — return smallest possible output honestly
  const smallestBlob = await canvasToBlob(canvas, mimeType, 0.05);
  return {
    blob: smallestBlob,
    qualityUsed: 5,
    targetHit: smallestBlob.size <= targetBytes,
  };
}

export async function processSingleImage(params: {
  image: UploadedImage;
  resizeSettings: ResizeSettings;
  exportSettings: ExportSettings;
  activeTool: ToolMode;
  applyResize: boolean;
  isBatchItem: boolean;
  activeReferenceWidth: number;
  activeReferenceHeight: number;
}): Promise<ProcessedImageResult> {
  const {
    image,
    resizeSettings,
    exportSettings,
    activeTool,
    applyResize,
    isBatchItem,
    activeReferenceWidth,
    activeReferenceHeight,
  } = params;

  const img = await loadImageElement(image.previewUrl);
  const transformedCanvas = renderTransformedCanvas(img, image.transform);
  const croppedCanvas = renderCroppedCanvas(transformedCanvas, image.crop);

  const targetDims = computeTargetOutputDimensions({
    sourceWidth: croppedCanvas.width,
    sourceHeight: croppedCanvas.height,
    resize: resizeSettings,
    applyResize,
    isBatchItem,
    activeReferenceWidth,
    activeReferenceHeight,
  });

  const outputMime = resolveExportMimeType(exportSettings.format, image.mimeType);
  const fillWhiteBackground = outputMime === 'image/jpeg';

  const finalCanvas = renderScaledCanvas(
    croppedCanvas,
    targetDims.width,
    targetDims.height,
    fillWhiteBackground
  );

  const { blob, qualityUsed, targetHit } = await encodeCanvasWithTargetSize(
    finalCanvas,
    outputMime,
    exportSettings.quality,
    exportSettings.targetSizeKB
  );

  const previewUrl = URL.createObjectURL(blob);
  const outputName = buildOutputFilename(image.name, outputMime, activeTool);

  return {
    id: `${image.id}-out-${Date.now()}`,
    sourceId: image.id,
    originalName: image.name,
    outputName,
    originalWidth: image.width,
    originalHeight: image.height,
    originalSize: image.size,
    outputWidth: finalCanvas.width,
    outputHeight: finalCanvas.height,
    outputSize: blob.size,
    outputMimeType: outputMime,
    blob,
    previewUrl,
    qualityUsed,
    targetHit,
  };
}

export async function estimateActiveImageOutput(params: {
  image: UploadedImage;
  resizeSettings: ResizeSettings;
  exportSettings: ExportSettings;
  applyResize: boolean;
}): Promise<{ width: number; height: number; estimatedBytes: number }> {
  const { image, resizeSettings, exportSettings, applyResize } = params;
  const img = await loadImageElement(image.previewUrl);
  const transformedCanvas = renderTransformedCanvas(img, image.transform);
  const croppedCanvas = renderCroppedCanvas(transformedCanvas, image.crop);

  const targetDims = computeTargetOutputDimensions({
    sourceWidth: croppedCanvas.width,
    sourceHeight: croppedCanvas.height,
    resize: resizeSettings,
    applyResize,
  });

  const outputMime = resolveExportMimeType(exportSettings.format, image.mimeType);
  const finalCanvas = renderScaledCanvas(
    croppedCanvas,
    targetDims.width,
    targetDims.height,
    outputMime === 'image/jpeg'
  );

  const { blob } = await encodeCanvasWithTargetSize(
    finalCanvas,
    outputMime,
    exportSettings.quality,
    exportSettings.targetSizeKB
  );

  return {
    width: finalCanvas.width,
    height: finalCanvas.height,
    estimatedBytes: blob.size,
  };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadBatchAsZip(
  results: ProcessedImageResult[],
  zipFilename = 'imageresizer-batch.zip'
): Promise<void> {
  const zip = new JSZip();
  const usedNames = new Map<string, number>();

  for (const item of results) {
    let name = item.outputName;
    const count = usedNames.get(name) ?? 0;
    if (count > 0) {
      const dotIdx = name.lastIndexOf('.');
      const stem = dotIdx > 0 ? name.slice(0, dotIdx) : name;
      const ext = dotIdx > 0 ? name.slice(dotIdx) : '';
      name = `${stem}-${count + 1}${ext}`;
    }
    usedNames.set(item.outputName, count + 1);
    zip.file(name, item.blob);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(zipBlob, zipFilename);
}
