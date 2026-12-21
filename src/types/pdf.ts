export type PdfToolMode =
  | 'pdf-editor'
  | 'merge-pdf'
  | 'split-pdf'
  | 'rotate-pdf'
  | 'watermark-pdf'
  | 'sign-pdf'
  | 'pdf-to-image'
  | 'image-to-pdf';

export type PdfAnnotationType = 'text' | 'rectangle' | 'highlight' | 'signature' | 'drawing';

export interface NormalizedPoint {
  x: number; // 0..1 relative to rendered page width
  y: number; // 0..1 relative to rendered page height
}

export interface PdfAnnotation {
  id: string;
  pageId: string; // references PdfPageItem.id so annotations follow pages when reordered
  type: PdfAnnotationType;
  /** Normalized box coords (0..1) relative to visual top-left of the page */
  x: number;
  y: number;
  width: number;
  height: number;
  /** For text annotations */
  text?: string;
  fontSize?: number; // PDF points (e.g. 16)
  color?: string; // hex e.g. '#0F172A'
  backgroundColor?: string | null; // optional fill for text/rectangle
  opacity?: number; // 0..1
  bold?: boolean;
  /** For signature annotations (PNG data URL) */
  imageDataUrl?: string;
  /** For freehand drawing annotations (normalized polyline points) */
  points?: NormalizedPoint[];
  strokeWidth?: number; // PDF points
}

export interface PdfSourceDocument {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
  thumbnailUrl: string | null;
}

export interface PdfPageItem {
  id: string;
  kind: 'source' | 'blank';
  sourceDocId?: string;
  sourcePageIndex: number; // 0-based within source doc (-1 for blank)
  label: string;
  widthPt: number; // intrinsic unrotated width in PDF points
  heightPt: number; // intrinsic unrotated height in PDF points
  rotation: 0 | 90 | 180 | 270; // user-added delta rotation in degrees clockwise
  deleted: boolean;
  thumbnailUrl: string | null;
}

export type PageNumberStyle = 'numeric' | 'slash' | 'page-of';
export type PageNumberPosition =
  | 'bottom-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-center'
  | 'top-right';

export interface PdfWatermarkSettings {
  enabled: boolean;
  text: string;
  fontSize: number;
  opacity: number; // 0.05..0.9
  rotation: number; // degrees, e.g. -45
  color: string;
}

export interface PdfPageNumberSettings {
  enabled: boolean;
  style: PageNumberStyle;
  position: PageNumberPosition;
  fontSize: number;
  marginPt: number;
  startAt: number;
  color: string;
}

export type PdfToImageFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface PdfToImageSettings {
  format: PdfToImageFormat;
  scale: 1 | 1.5 | 2 | 3;
  quality: number; // 10..100
}

export type ImageToPdfPageSize = 'fit' | 'a4' | 'letter';
export type ImageToPdfOrientation = 'auto' | 'portrait' | 'landscape';

export interface ImageToPdfSettings {
  pageSize: ImageToPdfPageSize;
  orientation: ImageToPdfOrientation;
  marginPt: number;
}

export interface PdfImageSourceItem {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  width: number;
  height: number;
  previewUrl: string;
  file: File;
}

export interface PdfExportFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  blob: Blob;
  url: string;
  pageCount?: number;
  width?: number;
  height?: number;
}

export interface PdfExportResult {
  title: string;
  subtitle: string;
  files: PdfExportFile[];
  isImageBatch?: boolean;
  zipName?: string;
}
