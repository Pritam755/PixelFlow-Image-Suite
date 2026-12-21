import type {
  ImageToPdfOrientation,
  ImageToPdfPageSize,
  PageNumberStyle,
} from '../types/pdf';

export interface ParsedPageRangeResult {
  pages: number[]; // sorted 1-based page numbers
  error: string | null;
}

/**
 * Parse a user-entered page range string like "1-3, 5, 7-9" into sorted unique 1-based page numbers.
 */
export function parsePageRange(input: string, totalPages: number): ParsedPageRangeResult {
  if (totalPages <= 0) {
    return { pages: [], error: 'No pages available.' };
  }
  const trimmed = input.trim();
  if (!trimmed) {
    return { pages: [], error: 'Enter at least one page number or range (for example: 1-3, 5).' };
  }

  const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
  const selected = new Set<number>();

  for (const part of parts) {
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < 1) {
        return { pages: [], error: `Invalid range "${part}". Page numbers start at 1.` };
      }
      if (start > totalPages && end > totalPages) {
        return {
          pages: [],
          error: `Range "${part}" exceeds total pages (${totalPages}).`,
        };
      }
      const lo = Math.max(1, Math.min(start, end));
      const hi = Math.min(totalPages, Math.max(start, end));
      for (let p = lo; p <= hi; p++) {
        selected.add(p);
      }
      continue;
    }

    if (/^\d+$/.test(part)) {
      const pageNum = Number(part);
      if (pageNum < 1 || pageNum > totalPages) {
        return {
          pages: [],
          error: `Page ${pageNum} is out of range (1–${totalPages}).`,
        };
      }
      selected.add(pageNum);
      continue;
    }

    return {
      pages: [],
      error: `Invalid entry "${part}". Use numbers and hyphens like "1-3, 5".`,
    };
  }

  const pages = Array.from(selected).sort((a, b) => a - b);
  if (pages.length === 0) {
    return { pages: [], error: 'No valid pages selected.' };
  }

  return { pages, error: null };
}

/**
 * Compress sorted unique 1-based page numbers into a compact range string (e.g. [1,2,3,5,7,8] -> "1-3, 5, 7-8").
 */
export function formatPageRange(pages: number[]): string {
  const unique = Array.from(new Set(pages.filter((n) => n >= 1))).sort((a, b) => a - b);
  if (unique.length === 0) return '';

  const chunks: string[] = [];
  let start = unique[0];
  let prev = unique[0];

  for (let i = 1; i < unique.length; i++) {
    const curr = unique[i];
    if (curr === prev + 1) {
      prev = curr;
    } else {
      chunks.push(start === prev ? `${start}` : `${start}-${prev}`);
      start = curr;
      prev = curr;
    }
  }
  chunks.push(start === prev ? `${start}` : `${start}-${prev}`);
  return chunks.join(', ');
}

export function reorderArray<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items.slice();
  }
  const next = items.slice();
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function normalizeRotationDelta(degrees: number): 0 | 90 | 180 | 270 {
  const mod = ((Math.round(degrees) % 360) + 360) % 360;
  if (mod === 90 || mod === 180 || mod === 270) return mod;
  return 0;
}

/**
 * Effective page dimensions in PDF points after applying a clockwise rotation delta.
 */
export function getEffectivePageDimensions(
  widthPt: number,
  heightPt: number,
  rotation: 0 | 90 | 180 | 270
): { widthPt: number; heightPt: number } {
  if (rotation === 90 || rotation === 270) {
    return { widthPt: heightPt, heightPt: widthPt };
  }
  return { widthPt, heightPt };
}

/**
 * Convert a normalized visual top-left point (0..1, 0..1) into PDF bottom-left coordinates (points).
 */
export function normalizedTopLeftToPdfPoint(
  normX: number,
  normY: number,
  pageWidthPt: number,
  pageHeightPt: number
): { x: number; y: number } {
  return {
    x: normX * pageWidthPt,
    y: (1 - normY) * pageHeightPt,
  };
}

/**
 * Convert a normalized visual top-left rectangle into PDF bottom-left rect coordinates.
 */
export function normalizedRectToPdfRect(
  normX: number,
  normY: number,
  normW: number,
  normH: number,
  pageWidthPt: number,
  pageHeightPt: number
): { x: number; y: number; width: number; height: number } {
  const width = normW * pageWidthPt;
  const height = normH * pageHeightPt;
  const x = normX * pageWidthPt;
  const y = (1 - normY - normH) * pageHeightPt;
  return { x, y, width, height };
}

export function computePageSizePoints(
  sizeKey: ImageToPdfPageSize,
  orientation: ImageToPdfOrientation,
  imgWidthPx: number,
  imgHeightPx: number,
  marginPt: number
): { widthPt: number; heightPt: number } {
  if (sizeKey === 'fit') {
    // 72 pt per inch, assume 96 px per inch screen density so image sizes feel natural
    const scale = 72 / 96;
    const contentW = Math.max(72, imgWidthPx * scale);
    const contentH = Math.max(72, imgHeightPx * scale);
    return {
      widthPt: contentW + marginPt * 2,
      heightPt: contentH + marginPt * 2,
    };
  }

  // Standard portrait dimensions in points (72 pt/in)
  const base =
    sizeKey === 'a4'
      ? { widthPt: 595.28, heightPt: 841.89 }
      : { widthPt: 612, heightPt: 792 }; // US Letter

  const isLandscapeImage = imgWidthPx > imgHeightPx;
  const useLandscape =
    orientation === 'landscape' || (orientation === 'auto' && isLandscapeImage);

  return useLandscape
    ? { widthPt: base.heightPt, heightPt: base.widthPt }
    : base;
}

export function computePdfFitPlacement(
  imgWidthPx: number,
  imgHeightPx: number,
  pageWidthPt: number,
  pageHeightPt: number,
  marginPt: number
): { x: number; y: number; width: number; height: number } {
  const safeMargin = Math.max(0, Math.min(marginPt, Math.min(pageWidthPt, pageHeightPt) / 2 - 1));
  const availW = Math.max(1, pageWidthPt - safeMargin * 2);
  const availH = Math.max(1, pageHeightPt - safeMargin * 2);
  const imgRatio = Math.max(1, imgWidthPx) / Math.max(1, imgHeightPx);
  const boxRatio = availW / availH;

  let width: number;
  let height: number;
  if (imgRatio > boxRatio) {
    width = availW;
    height = availW / imgRatio;
  } else {
    height = availH;
    width = availH * imgRatio;
  }

  const x = (pageWidthPt - width) / 2;
  const y = (pageHeightPt - height) / 2;
  return { x, y, width, height };
}

export function formatPageNumberLabel(
  style: PageNumberStyle,
  pageNumber: number,
  totalPages: number
): string {
  switch (style) {
    case 'numeric':
      return `${pageNumber}`;
    case 'slash':
      return `${pageNumber} / ${totalPages}`;
    case 'page-of':
      return `Page ${pageNumber} of ${totalPages}`;
  }
}

export function hexToRgbUnit(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

export function stripPdfExtension(filename: string): string {
  return filename.replace(/\.pdf$/i, '') || 'document';
}
