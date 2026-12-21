import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  PDFDocument,
  StandardFonts,
  degrees,
  rgb,
  type PDFImage,
  type PDFPage,
} from 'pdf-lib';
import JSZip from 'jszip';
import type {
  ImageToPdfSettings,
  PdfAnnotation,
  PdfExportFile,
  PdfExportResult,
  PdfImageSourceItem,
  PdfPageItem,
  PdfPageNumberSettings,
  PdfSourceDocument,
  PdfToImageSettings,
  PdfWatermarkSettings,
} from '../types/pdf';
import {
  computePageSizePoints,
  computePdfFitPlacement,
  formatPageNumberLabel,
  getEffectivePageDimensions,
  hexToRgbUnit,
  normalizedRectToPdfRect,
  normalizedTopLeftToPdfPoint,
  normalizeRotationDelta,
  stripPdfExtension,
} from './pdfMath';

// Configure PDF.js worker strictly from the local Vite bundle (zero external CDN requests)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

function cloneBytes(bytes: Uint8Array): Uint8Array {
  return bytes.slice();
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

async function openPdfJsDocument(
  bytes: Uint8Array
): Promise<{ doc: pdfjsLib.PDFDocumentProxy; close: () => Promise<void> }> {
  const loadingTask = pdfjsLib.getDocument({
    data: cloneBytes(bytes),
    useSystemFonts: true,
  });
  const doc = await loadingTask.promise;
  return {
    doc,
    close: async () => {
      await loadingTask.destroy();
    },
  };
}

export async function renderPdfPageToDataUrl(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageIndexZeroBased: number,
  options: { scale: number; rotationDelta?: 0 | 90 | 180 | 270; mimeType?: string; quality?: number }
): Promise<{ dataUrl: string; width: number; height: number; intrinsicWidthPt: number; intrinsicHeightPt: number; baseRotation: number }> {
  const page = await pdfDoc.getPage(pageIndexZeroBased + 1);
  const baseViewport = page.getViewport({ scale: 1 });
  const totalRotation = normalizeRotationDelta(page.rotate + (options.rotationDelta ?? 0));
  const viewport = page.getViewport({ scale: options.scale, rotation: totalRotation });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for PDF rendering.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: ctx,
    viewport,
    canvas,
  }).promise;

  const mime = options.mimeType ?? 'image/png';
  const quality = options.quality ?? 0.9;
  const dataUrl =
    mime === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL(mime, quality);

  return {
    dataUrl,
    width: canvas.width,
    height: canvas.height,
    intrinsicWidthPt: baseViewport.width,
    intrinsicHeightPt: baseViewport.height,
    baseRotation: page.rotate,
  };
}

export async function loadPdfFile(
  file: File
): Promise<{ doc: PdfSourceDocument; pages: PdfPageItem[] }> {
  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  // Verify with pdfjs for page count, dimensions, and thumbnails
  const { doc: pdfJsDoc, close: closePdfJs } = await openPdfJsDocument(bytes);
  const pageCount = pdfJsDoc.numPages;
  const docId = makeId('pdfdoc');

  const pages: PdfPageItem[] = [];
  let firstThumb: string | null = null;

  try {
    for (let i = 0; i < pageCount; i++) {
      const rendered = await renderPdfPageToDataUrl(pdfJsDoc, i, {
        scale: 0.35,
        rotationDelta: 0,
        mimeType: 'image/jpeg',
        quality: 0.72,
      });
      if (i === 0) firstThumb = rendered.dataUrl;

      pages.push({
        id: makeId('page'),
        kind: 'source',
        sourceDocId: docId,
        sourcePageIndex: i,
        label: `Page ${i + 1}`,
        widthPt: rendered.intrinsicWidthPt,
        heightPt: rendered.intrinsicHeightPt,
        rotation: 0,
        deleted: false,
        thumbnailUrl: rendered.dataUrl,
      });
    }
  } finally {
    await closePdfJs();
  }

  return {
    doc: {
      id: docId,
      name: file.name,
      size: file.size,
      pageCount,
      bytes,
      thumbnailUrl: firstThumb,
    },
    pages,
  };
}

export async function renderSinglePagePreview(
  bytes: Uint8Array,
  pageIndexZeroBased: number,
  rotationDelta: 0 | 90 | 180 | 270,
  scale = 1.6
): Promise<{ dataUrl: string; width: number; height: number }> {
  const { doc: pdfJsDoc, close: closePdfJs } = await openPdfJsDocument(bytes);
  try {
    const rendered = await renderPdfPageToDataUrl(pdfJsDoc, pageIndexZeroBased, {
      scale,
      rotationDelta,
      mimeType: 'image/png',
    });
    return {
      dataUrl: rendered.dataUrl,
      width: rendered.width,
      height: rendered.height,
    };
  } finally {
    await closePdfJs();
  }
}

function createExportFileFromBytes(
  bytes: Uint8Array,
  name: string,
  pageCount: number
): PdfExportFile {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  return {
    id: makeId('exp'),
    name,
    size: blob.size,
    mimeType: 'application/pdf',
    blob,
    url,
    pageCount,
  };
}

async function dataUrlToBytes(dataUrl: string): Promise<Uint8Array> {
  const res = await fetch(dataUrl);
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

async function drawAnnotationsAndOverlaysOnPage(params: {
  outDoc: PDFDocument;
  page: PDFPage;
  pageAnnotations: PdfAnnotation[];
  watermark?: PdfWatermarkSettings;
  pageNumbers?: PdfPageNumberSettings;
  outputPageIndex: number; // 1-based output index
  outputTotalPages: number;
  fontRegular: Awaited<ReturnType<PDFDocument['embedFont']>>;
  fontBold: Awaited<ReturnType<PDFDocument['embedFont']>>;
  imageCache: Map<string, PDFImage>;
}) {
  const {
    outDoc,
    page,
    pageAnnotations,
    watermark,
    pageNumbers,
    outputPageIndex,
    outputTotalPages,
    fontRegular,
    fontBold,
    imageCache,
  } = params;

  const { width: pageW, height: pageH } = page.getSize();

  // 1. User annotations (text, highlight, rectangle, drawing, signature)
  for (const ann of pageAnnotations) {
    if (ann.type === 'highlight' || ann.type === 'rectangle') {
      const rect = normalizedRectToPdfRect(
        ann.x,
        ann.y,
        ann.width,
        ann.height,
        pageW,
        pageH
      );
      const colorRgb = hexToRgbUnit(ann.color ?? (ann.type === 'highlight' ? '#FACC15' : '#2563EB'));
      const fillOpacity = ann.opacity ?? (ann.type === 'highlight' ? 0.35 : 0.0);

      if (ann.type === 'highlight') {
        page.drawRectangle({
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
          color: rgb(colorRgb.r, colorRgb.g, colorRgb.b),
          opacity: fillOpacity,
        });
      } else {
        const bgRgb = ann.backgroundColor ? hexToRgbUnit(ann.backgroundColor) : null;
        page.drawRectangle({
          x: rect.x,
          y: rect.y,
          width: rect.width,
          height: rect.height,
          borderColor: rgb(colorRgb.r, colorRgb.g, colorRgb.b),
          borderWidth: Math.max(1, ann.strokeWidth ?? 2),
          color: bgRgb ? rgb(bgRgb.r, bgRgb.g, bgRgb.b) : undefined,
          opacity: bgRgb ? (ann.opacity ?? 0.2) : 1,
          borderOpacity: ann.opacity ?? 1,
        });
      }
      continue;
    }

    if (ann.type === 'text' && ann.text && ann.text.trim().length > 0) {
      const rect = normalizedRectToPdfRect(
        ann.x,
        ann.y,
        ann.width,
        ann.height,
        pageW,
        pageH
      );
      const font = ann.bold ? fontBold : fontRegular;
      const fontSize = Math.max(6, Math.min(96, ann.fontSize ?? 16));
      const colorRgb = hexToRgbUnit(ann.color ?? '#0F172A');

      if (ann.backgroundColor) {
        const bgRgb = hexToRgbUnit(ann.backgroundColor);
        page.drawRectangle({
          x: rect.x - 4,
          y: rect.y - 4,
          width: rect.width + 8,
          height: rect.height + 8,
          color: rgb(bgRgb.r, bgRgb.g, bgRgb.b),
          opacity: 0.92,
        });
      }

      const lines = ann.text.split(/\r?\n/);
      const lineHeight = fontSize * 1.25;
      lines.forEach((line, idx) => {
        const baselineY = rect.y + rect.height - fontSize - idx * lineHeight;
        page.drawText(line, {
          x: rect.x,
          y: Math.max(4, baselineY),
          size: fontSize,
          font,
          color: rgb(colorRgb.r, colorRgb.g, colorRgb.b),
          opacity: ann.opacity ?? 1,
        });
      });
      continue;
    }

    if (ann.type === 'signature' && ann.imageDataUrl) {
      let embedded = imageCache.get(ann.imageDataUrl);
      if (!embedded) {
        const imgBytes = await dataUrlToBytes(ann.imageDataUrl);
        embedded = await outDoc.embedPng(imgBytes);
        imageCache.set(ann.imageDataUrl, embedded);
      }
      const rect = normalizedRectToPdfRect(
        ann.x,
        ann.y,
        ann.width,
        ann.height,
        pageW,
        pageH
      );
      page.drawImage(embedded, {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        opacity: ann.opacity ?? 1,
      });
      continue;
    }

    if (ann.type === 'drawing' && ann.points && ann.points.length >= 2) {
      const colorRgb = hexToRgbUnit(ann.color ?? '#2563EB');
      const thickness = Math.max(1, ann.strokeWidth ?? 2.5);
      for (let i = 1; i < ann.points.length; i++) {
        const p1 = normalizedTopLeftToPdfPoint(ann.points[i - 1].x, ann.points[i - 1].y, pageW, pageH);
        const p2 = normalizedTopLeftToPdfPoint(ann.points[i].x, ann.points[i].y, pageW, pageH);
        page.drawLine({
          start: p1,
          end: p2,
          thickness,
          color: rgb(colorRgb.r, colorRgb.g, colorRgb.b),
          opacity: ann.opacity ?? 1,
        });
      }
    }
  }

  // 2. Watermark overlay
  if (watermark && watermark.enabled && watermark.text.trim().length > 0) {
    const label = watermark.text.trim();
    const fontSize = Math.max(12, Math.min(160, watermark.fontSize));
    const textWidth = fontBold.widthOfTextAtSize(label, fontSize);
    const angleRad = (watermark.rotation * Math.PI) / 180;
    const colorRgb = hexToRgbUnit(watermark.color);

    const cx = pageW / 2;
    const cy = pageH / 2;
    const offsetX = (textWidth / 2) * Math.cos(angleRad) - (fontSize / 3) * Math.sin(angleRad);
    const offsetY = (textWidth / 2) * Math.sin(angleRad) + (fontSize / 3) * Math.cos(angleRad);

    page.drawText(label, {
      x: cx - offsetX,
      y: cy - offsetY,
      size: fontSize,
      font: fontBold,
      color: rgb(colorRgb.r, colorRgb.g, colorRgb.b),
      opacity: Math.max(0.05, Math.min(0.95, watermark.opacity)),
      rotate: degrees(watermark.rotation),
    });
  }

  // 3. Page numbers
  if (pageNumbers && pageNumbers.enabled) {
    const displayNum = outputPageIndex - 1 + pageNumbers.startAt;
    const displayTotal = outputTotalPages - 1 + pageNumbers.startAt;
    const text = formatPageNumberLabel(pageNumbers.style, displayNum, displayTotal);
    const fontSize = Math.max(8, Math.min(36, pageNumbers.fontSize));
    const textWidth = fontRegular.widthOfTextAtSize(text, fontSize);
    const margin = Math.max(8, Math.min(120, pageNumbers.marginPt));
    const colorRgb = hexToRgbUnit(pageNumbers.color);

    let x = (pageW - textWidth) / 2;
    let y = margin;

    switch (pageNumbers.position) {
      case 'bottom-left':
        x = margin;
        y = margin;
        break;
      case 'bottom-center':
        x = (pageW - textWidth) / 2;
        y = margin;
        break;
      case 'bottom-right':
        x = pageW - textWidth - margin;
        y = margin;
        break;
      case 'top-center':
        x = (pageW - textWidth) / 2;
        y = pageH - margin - fontSize;
        break;
      case 'top-right':
        x = pageW - textWidth - margin;
        y = pageH - margin - fontSize;
        break;
    }

    page.drawText(text, {
      x: Math.max(4, x),
      y: Math.max(4, y),
      size: fontSize,
      font: fontRegular,
      color: rgb(colorRgb.r, colorRgb.g, colorRgb.b),
    });
  }
}

export async function exportEditedPdf(params: {
  sourceDocs: PdfSourceDocument[];
  pages: PdfPageItem[];
  annotations: PdfAnnotation[];
  watermark?: PdfWatermarkSettings;
  pageNumbers?: PdfPageNumberSettings;
  outputFilename?: string;
}): Promise<PdfExportResult> {
  const { sourceDocs, pages, annotations, watermark, pageNumbers } = params;
  const activePages = pages.filter((p) => !p.deleted);
  if (activePages.length === 0) {
    throw new Error('Keep at least one page before exporting.');
  }

  const docMap = new Map<string, PDFDocument>();
  for (const src of sourceDocs) {
    const loaded = await PDFDocument.load(cloneBytes(src.bytes), { ignoreEncryption: true });
    docMap.set(src.id, loaded);
  }

  const outDoc = await PDFDocument.create();
  const fontRegular = await outDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await outDoc.embedFont(StandardFonts.HelveticaBold);
  const imageCache = new Map<string, PDFImage>();

  for (let idx = 0; idx < activePages.length; idx++) {
    const item = activePages[idx];
    const pageAnns = annotations.filter((a) => a.pageId === item.id);
    const hasOverlays =
      pageAnns.length > 0 ||
      Boolean(watermark?.enabled && watermark.text.trim()) ||
      Boolean(pageNumbers?.enabled);

    let outPage: PDFPage;

    if (item.kind === 'blank' || !item.sourceDocId) {
      const dims = getEffectivePageDimensions(item.widthPt, item.heightPt, item.rotation);
      outPage = outDoc.addPage([dims.widthPt, dims.heightPt]);
    } else {
      const srcDoc = docMap.get(item.sourceDocId);
      if (!srcDoc) continue;
      const srcPage = srcDoc.getPage(item.sourcePageIndex);
      const baseRotate = srcPage.getRotation().angle;
      const totalRotate = normalizeRotationDelta(baseRotate + item.rotation);

      if (totalRotate === 0) {
        const [copied] = await outDoc.copyPages(srcDoc, [item.sourcePageIndex]);
        outPage = outDoc.addPage(copied);
      } else if (!hasOverlays) {
        const [copied] = await outDoc.copyPages(srcDoc, [item.sourcePageIndex]);
        copied.setRotation(degrees(totalRotate));
        outPage = outDoc.addPage(copied);
      } else {
        // Normalize rotated page onto an upright page so visual overlays align accurately
        try {
          const { width: rawW, height: rawH } = srcPage.getSize();
          const eff = getEffectivePageDimensions(rawW, rawH, totalRotate);
          const embedded = await outDoc.embedPage(srcPage);
          outPage = outDoc.addPage([eff.widthPt, eff.heightPt]);

          if (totalRotate === 90) {
            outPage.drawPage(embedded, {
              x: 0,
              y: rawW,
              width: rawW,
              height: rawH,
              rotate: degrees(-90),
            });
          } else if (totalRotate === 180) {
            outPage.drawPage(embedded, {
              x: rawW,
              y: rawH,
              width: rawW,
              height: rawH,
              rotate: degrees(180),
            });
          } else {
            outPage.drawPage(embedded, {
              x: rawH,
              y: 0,
              width: rawW,
              height: rawH,
              rotate: degrees(90),
            });
          }
        } catch {
          const [copied] = await outDoc.copyPages(srcDoc, [item.sourcePageIndex]);
          copied.setRotation(degrees(totalRotate));
          outPage = outDoc.addPage(copied);
        }
      }
    }

    if (hasOverlays) {
      await drawAnnotationsAndOverlaysOnPage({
        outDoc,
        page: outPage,
        pageAnnotations: pageAnns,
        watermark,
        pageNumbers,
        outputPageIndex: idx + 1,
        outputTotalPages: activePages.length,
        fontRegular,
        fontBold,
        imageCache,
      });
    }
  }

  const savedBytes = await outDoc.save();
  const baseName = stripPdfExtension(sourceDocs[0]?.name ?? 'document');
  const filename = params.outputFilename ?? `${baseName}-edited.pdf`;

  return {
    title: 'Your PDF is ready!',
    subtitle: `${activePages.length} ${activePages.length === 1 ? 'page' : 'pages'} exported locally in your browser.`,
    files: [createExportFileFromBytes(savedBytes, filename, activePages.length)],
  };
}

export async function mergePdfDocuments(docs: PdfSourceDocument[]): Promise<PdfExportResult> {
  if (docs.length === 0) {
    throw new Error('Add at least one PDF file to merge.');
  }

  const merged = await PDFDocument.create();
  let totalPages = 0;

  for (const doc of docs) {
    const src = await PDFDocument.load(cloneBytes(doc.bytes), { ignoreEncryption: true });
    const indices = src.getPageIndices();
    const copied = await merged.copyPages(src, indices);
    copied.forEach((p) => merged.addPage(p));
    totalPages += copied.length;
  }

  const bytes = await merged.save();
  return {
    title: 'PDFs merged successfully!',
    subtitle: `Combined ${docs.length} ${docs.length === 1 ? 'file' : 'files'} into ${totalPages} pages locally.`,
    files: [createExportFileFromBytes(bytes, 'merged-document.pdf', totalPages)],
  };
}

export async function splitOrExtractPdf(params: {
  sourceDoc: PdfSourceDocument;
  selectedPagesOneBased: number[];
  mode: 'extract-single' | 'split-individual';
}): Promise<PdfExportResult> {
  const { sourceDoc, selectedPagesOneBased, mode } = params;
  if (selectedPagesOneBased.length === 0) {
    throw new Error('Select at least one page to extract.');
  }

  const src = await PDFDocument.load(cloneBytes(sourceDoc.bytes), { ignoreEncryption: true });
  const baseName = stripPdfExtension(sourceDoc.name);

  if (mode === 'extract-single') {
    const outDoc = await PDFDocument.create();
    const indices = selectedPagesOneBased.map((p) => p - 1);
    const copied = await outDoc.copyPages(src, indices);
    copied.forEach((p) => outDoc.addPage(p));
    const bytes = await outDoc.save();
    return {
      title: 'Pages extracted!',
      subtitle: `${selectedPagesOneBased.length} selected ${selectedPagesOneBased.length === 1 ? 'page' : 'pages'} saved to a new PDF.`,
      files: [createExportFileFromBytes(bytes, `${baseName}-extracted.pdf`, selectedPagesOneBased.length)],
    };
  }

  const files: PdfExportFile[] = [];
  for (const pageNum of selectedPagesOneBased) {
    const singleDoc = await PDFDocument.create();
    const [copied] = await singleDoc.copyPages(src, [pageNum - 1]);
    singleDoc.addPage(copied);
    const bytes = await singleDoc.save();
    files.push(createExportFileFromBytes(bytes, `${baseName}-page-${pageNum}.pdf`, 1));
  }

  return {
    title: 'PDF split into separate files!',
    subtitle: `Generated ${files.length} individual PDF ${files.length === 1 ? 'file' : 'files'} locally.`,
    files,
    zipName: `${baseName}-split-pages.zip`,
  };
}

export async function exportPdfToImages(params: {
  sourceDoc: PdfSourceDocument;
  selectedPagesOneBased: number[];
  settings: PdfToImageSettings;
}): Promise<PdfExportResult> {
  const { sourceDoc, selectedPagesOneBased, settings } = params;
  if (selectedPagesOneBased.length === 0) {
    throw new Error('Select at least one page to convert.');
  }

  const { doc: pdfJsDoc, close: closePdfJs } = await openPdfJsDocument(sourceDoc.bytes);
  const baseName = stripPdfExtension(sourceDoc.name);
  const ext =
    settings.format === 'image/jpeg' ? 'jpg' : settings.format === 'image/webp' ? 'webp' : 'png';

  const files: PdfExportFile[] = [];
  try {
    for (const pageNum of selectedPagesOneBased) {
      const rendered = await renderPdfPageToDataUrl(pdfJsDoc, pageNum - 1, {
        scale: settings.scale,
        mimeType: settings.format,
        quality: settings.quality / 100,
      });
      const bytes = await dataUrlToBytes(rendered.dataUrl);
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const blob = new Blob([copy], { type: settings.format });
      const url = URL.createObjectURL(blob);
      files.push({
        id: makeId('pdfimg'),
        name: `${baseName}-page-${pageNum}.${ext}`,
        size: blob.size,
        mimeType: settings.format,
        blob,
        url,
        width: rendered.width,
        height: rendered.height,
      });
    }
  } finally {
    await closePdfJs();
  }

  return {
    title: 'PDF converted to images!',
    subtitle: `Rendered ${files.length} ${files.length === 1 ? 'page' : 'pages'} locally at ${settings.scale}× resolution.`,
    files,
    isImageBatch: true,
    zipName: `${baseName}-images.zip`,
  };
}

async function fileToEmbeddableBytes(
  item: PdfImageSourceItem
): Promise<{ bytes: Uint8Array; kind: 'png' | 'jpg' }> {
  const mime = item.mimeType.toLowerCase();
  if (mime === 'image/png') {
    const buf = await item.file.arrayBuffer();
    return { bytes: new Uint8Array(buf), kind: 'png' };
  }
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    const buf = await item.file.arrayBuffer();
    return { bytes: new Uint8Array(buf), kind: 'jpg' };
  }

  // Convert WebP / GIF / BMP to PNG via canvas for reliable pdf-lib embedding
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error(`Could not decode ${item.name}.`));
    img.src = item.previewUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');
  ctx.drawImage(img, 0, 0);
  const dataUrl = canvas.toDataURL('image/png');
  return { bytes: await dataUrlToBytes(dataUrl), kind: 'png' };
}

export async function convertImagesToPdf(
  items: PdfImageSourceItem[],
  settings: ImageToPdfSettings
): Promise<PdfExportResult> {
  if (items.length === 0) {
    throw new Error('Add at least one image to convert.');
  }

  const outDoc = await PDFDocument.create();

  for (const item of items) {
    const { bytes, kind } = await fileToEmbeddableBytes(item);
    const embedded = kind === 'png' ? await outDoc.embedPng(bytes) : await outDoc.embedJpg(bytes);

    const { widthPt, heightPt } = computePageSizePoints(
      settings.pageSize,
      settings.orientation,
      item.width,
      item.height,
      settings.marginPt
    );
    const placement = computePdfFitPlacement(
      item.width,
      item.height,
      widthPt,
      heightPt,
      settings.marginPt
    );

    const page = outDoc.addPage([widthPt, heightPt]);
    page.drawImage(embedded, placement);
  }

  const saved = await outDoc.save();
  return {
    title: 'Images converted to PDF!',
    subtitle: `Built a ${items.length}-page PDF locally inside your browser.`,
    files: [createExportFileFromBytes(saved, 'images-to-pdf.pdf', items.length)],
  };
}

export async function downloadFilesAsZip(files: PdfExportFile[], zipName: string): Promise<void> {
  const zip = new JSZip();
  const used = new Set<string>();

  for (const f of files) {
    let candidate = f.name;
    let counter = 2;
    while (used.has(candidate)) {
      const dot = f.name.lastIndexOf('.');
      if (dot > 0) {
        candidate = `${f.name.slice(0, dot)}-${counter}${f.name.slice(dot)}`;
      } else {
        candidate = `${f.name}-${counter}`;
      }
      counter++;
    }
    used.add(candidate);
    zip.file(candidate, f.blob);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = zipName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function triggerSingleDownload(file: PdfExportFile): void {
  const a = document.createElement('a');
  a.href = file.url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
