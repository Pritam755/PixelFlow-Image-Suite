export type ToolMode =
  | 'resize'
  | 'crop'
  | 'compress'
  | 'convert'
  | 'rotate'
  | 'color-picker'
  | 'bulk-resize';

export type ResizeUnit = 'px' | 'cm' | 'inch' | 'mm';
export type ResizeMethod = 'dimensions' | 'percentage';
export type ExportFormat = 'original' | 'image/jpeg' | 'image/png' | 'image/webp';
export type CropAspectPreset = 'freeform' | 'original' | '1:1' | '16:9' | '4:3' | '9:16';

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TransformSettings {
  rotation: 0 | 90 | 180 | 270;
  flipHorizontal: boolean;
  flipVertical: boolean;
}

export interface ResizeSettings {
  method: ResizeMethod;
  unit: ResizeUnit;
  widthPx: number;
  heightPx: number;
  percentage: number;
  lockAspectRatio: boolean;
  doNotEnlarge: boolean;
  presetId: string;
}

export interface ExportSettings {
  format: ExportFormat;
  quality: number; // 1..100
  targetSizeKB: number | null;
}

export interface UploadedImage {
  id: string;
  file: File;
  name: string;
  mimeType: string;
  size: number;
  width: number;
  height: number;
  previewUrl: string;
  crop: CropRect | null; // null means full image (uncropped)
  transform: TransformSettings;
}

export interface ProcessedImageResult {
  id: string;
  sourceId: string;
  originalName: string;
  outputName: string;
  originalWidth: number;
  originalHeight: number;
  originalSize: number;
  outputWidth: number;
  outputHeight: number;
  outputSize: number;
  outputMimeType: string;
  blob: Blob;
  previewUrl: string;
  qualityUsed: number;
  targetHit: boolean | null;
}

export interface SampledColor {
  id: string;
  hex: string;
  rgb: string;
  hsl: string;
  r: number;
  g: number;
  b: number;
  a: number;
  x: number;
  y: number;
}

export interface SocialPreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

export const SOCIAL_PRESETS: SocialPreset[] = [
  { id: 'instagram-post', label: 'Instagram Post (1080 × 1080)', width: 1080, height: 1080 },
  { id: 'instagram-story', label: 'Instagram Story (1080 × 1920)', width: 1080, height: 1920 },
  { id: 'youtube-thumbnail', label: 'YouTube Thumbnail (1280 × 720)', width: 1280, height: 720 },
  { id: 'facebook-cover', label: 'Facebook Cover (820 × 312)', width: 820, height: 312 },
  { id: 'twitter-header', label: 'Twitter/X Header (1500 × 500)', width: 1500, height: 500 },
];
