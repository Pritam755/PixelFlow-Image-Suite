import { useState } from 'react';
import {
  Check,
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  Link2,
  Loader2,
  RotateCcw,
  RotateCw,
  Trash2,
  Unlink2,
} from 'lucide-react';
import {
  SOCIAL_PRESETS,
  type CropAspectPreset,
  type CropRect,
  type ExportFormat,
  type ExportSettings,
  type ResizeSettings,
  type ResizeUnit,
  type SampledColor,
  type ToolMode,
  type UploadedImage,
} from '../types/editor';
import {
  getTransformedDimensions,
  pxToUnit,
  resolveExportMimeType,
  unitToPx,
} from '../utils/imageMath';

interface EditorSidebarProps {
  activeTool: ToolMode;
  activeImage: UploadedImage;
  imageCount: number;
  resizeSettings: ResizeSettings;
  onChangeWidthPx: (widthPx: number) => void;
  onChangeHeightPx: (heightPx: number) => void;
  onToggleAspectLock: () => void;
  onChangeUnit: (unit: ResizeUnit) => void;
  onChangeResizeMethod: (method: 'dimensions' | 'percentage') => void;
  onChangePercentage: (percentage: number) => void;
  onToggleDoNotEnlarge: () => void;
  onApplySocialPreset: (presetId: string) => void;
  cropPreset: CropAspectPreset;
  onSelectCropPreset: (preset: CropAspectPreset) => void;
  activeCrop: CropRect;
  onChangeCropField: (field: keyof CropRect, value: number) => void;
  onResetCrop: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onFlipHorizontal: () => void;
  onFlipVertical: () => void;
  onResetTransform: () => void;
  exportSettings: ExportSettings;
  onChangeExportSettings: (patch: Partial<ExportSettings>) => void;
  sampledColors: SampledColor[];
  selectedColor: SampledColor | null;
  onSelectSampledColor: (color: SampledColor) => void;
  onClearSampledColors: () => void;
  isProcessing: boolean;
  onProcess: () => void;
}

const CROP_PRESETS: { id: CropAspectPreset; label: string }[] = [
  { id: 'freeform', label: 'Freeform' },
  { id: 'original', label: 'Original' },
  { id: '1:1', label: '1:1 (Square)' },
  { id: '16:9', label: '16:9' },
  { id: '4:3', label: '4:3' },
  { id: '9:16', label: '9:16' },
];

const PERCENT_PRESETS = [25, 50, 75, 150];

const FORMAT_CARDS: { id: ExportFormat; label: string; note: string }[] = [
  { id: 'original', label: 'Original', note: 'Keep source format' },
  { id: 'image/jpeg', label: 'JPG', note: 'Small photos, white BG' },
  { id: 'image/png', label: 'PNG', note: 'Lossless, alpha kept' },
  { id: 'image/webp', label: 'WebP', note: 'Modern web, alpha kept' },
];

export function EditorSidebar({
  activeTool,
  activeImage,
  imageCount,
  resizeSettings,
  onChangeWidthPx,
  onChangeHeightPx,
  onToggleAspectLock,
  onChangeUnit,
  onChangeResizeMethod,
  onChangePercentage,
  onToggleDoNotEnlarge,
  onApplySocialPreset,
  cropPreset,
  onSelectCropPreset,
  activeCrop,
  onChangeCropField,
  onResetCrop,
  onRotateLeft,
  onRotateRight,
  onFlipHorizontal,
  onFlipVertical,
  onResetTransform,
  exportSettings,
  onChangeExportSettings,
  sampledColors,
  selectedColor,
  onSelectSampledColor,
  onClearSampledColors,
  isProcessing,
  onProcess,
}: EditorSidebarProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const transformedDims = getTransformedDimensions(
    activeImage.width,
    activeImage.height,
    activeImage.transform.rotation
  );

  const resolvedMime = resolveExportMimeType(exportSettings.format, activeImage.mimeType);
  const isLosslessPng = resolvedMime === 'image/png';
  const isJpgOutput = resolvedMime === 'image/jpeg';

  const hasTransform =
    activeImage.transform.rotation !== 0 ||
    activeImage.transform.flipHorizontal ||
    activeImage.transform.flipVertical;

  const displayWidth = pxToUnit(resizeSettings.widthPx, resizeSettings.unit);
  const displayHeight = pxToUnit(resizeSettings.heightPx, resizeSettings.unit);
  const inputStep = resizeSettings.unit === 'px' ? 1 : 0.1;

  function handleCopyText(label: string, text: string) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1500);
  }

  function getPrimaryCtaLabel(): string {
    if (isProcessing) {
      return imageCount > 1 ? `Processing ${imageCount} Images...` : 'Processing Image...';
    }
    if (imageCount > 1) {
      return `Process ${imageCount} Images`;
    }
    switch (activeTool) {
      case 'crop':
        return 'Crop Image';
      case 'compress':
        return 'Compress Image';
      case 'convert':
        return 'Convert Image';
      case 'rotate':
        return 'Save Transformed Image';
      case 'color-picker':
        return 'Export Image';
      case 'bulk-resize':
      case 'resize':
      default:
        return 'Resize Image';
    }
  }

  return (
    <aside
      aria-label="Image editing controls"
      className="w-full lg:w-[340px] shrink-0 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] rounded-xl flex flex-col overflow-hidden"
    >
      {/* Scrollable Control Panels */}
      <div className="p-4 space-y-5 flex-1 overflow-y-auto">
        {/* RESIZE & BULK RESIZE CONTROLS */}
        {(activeTool === 'resize' || activeTool === 'bulk-resize') && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {activeTool === 'bulk-resize' ? 'Bulk Resize Settings' : 'Resize Settings'}
              </h2>
              {imageCount > 1 && (
                <span className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                  Applies to {imageCount} images
                </span>
              )}
            </div>

            {/* By Dimensions vs By Percentage */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F1F5F9] dark:bg-[#0B1120] rounded-lg">
              <button
                type="button"
                onClick={() => onChangeResizeMethod('dimensions')}
                aria-pressed={resizeSettings.method === 'dimensions'}
                className={`py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  resizeSettings.method === 'dimensions'
                    ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                By Dimensions
              </button>
              <button
                type="button"
                onClick={() => onChangeResizeMethod('percentage')}
                aria-pressed={resizeSettings.method === 'percentage'}
                className={`py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  resizeSettings.method === 'percentage'
                    ? 'bg-white dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC] shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                By Percentage
              </button>
            </div>

            {resizeSettings.method === 'dimensions' ? (
              <div className="space-y-3.5">
                {/* Width + Aspect Lock + Height */}
                <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                  <div>
                    <label
                      htmlFor="resize-width"
                      className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5"
                    >
                      Width ({resizeSettings.unit})
                    </label>
                    <input
                      id="resize-width"
                      type="number"
                      min={resizeSettings.unit === 'px' ? 1 : 0.05}
                      step={inputStep}
                      value={displayWidth}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (Number.isFinite(val) && val > 0) {
                          onChangeWidthPx(unitToPx(val, resizeSettings.unit));
                        }
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] tabular-nums focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={onToggleAspectLock}
                    aria-pressed={resizeSettings.lockAspectRatio}
                    aria-label={
                      resizeSettings.lockAspectRatio
                        ? 'Unlock aspect ratio'
                        : 'Lock aspect ratio'
                    }
                    title={
                      resizeSettings.lockAspectRatio
                        ? 'Aspect ratio locked'
                        : 'Aspect ratio unlocked'
                    }
                    className={`h-10 w-10 rounded-lg border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                      resizeSettings.lockAspectRatio
                        ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA]'
                        : 'border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {resizeSettings.lockAspectRatio ? (
                      <Link2 className="w-4 h-4" />
                    ) : (
                      <Unlink2 className="w-4 h-4" />
                    )}
                  </button>

                  <div>
                    <label
                      htmlFor="resize-height"
                      className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5"
                    >
                      Height ({resizeSettings.unit})
                    </label>
                    <input
                      id="resize-height"
                      type="number"
                      min={resizeSettings.unit === 'px' ? 1 : 0.05}
                      step={inputStep}
                      value={displayHeight}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (Number.isFinite(val) && val > 0) {
                          onChangeHeightPx(unitToPx(val, resizeSettings.unit));
                        }
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] tabular-nums focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>
                </div>

                {/* Unit Selector */}
                <div>
                  <label
                    htmlFor="resize-unit"
                    className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5"
                  >
                    Unit (96 DPI)
                  </label>
                  <select
                    id="resize-unit"
                    value={resizeSettings.unit}
                    onChange={(e) => onChangeUnit(e.target.value as ResizeUnit)}
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20"
                  >
                    <option value="px">Pixels (px)</option>
                    <option value="cm">Centimeters (cm)</option>
                    <option value="inch">Inches (inch)</option>
                    <option value="mm">Millimeters (mm)</option>
                  </select>
                </div>

                {/* Social Media Quick Presets */}
                <div>
                  <label
                    htmlFor="social-preset"
                    className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5"
                  >
                    Social Media Preset
                  </label>
                  <select
                    id="social-preset"
                    value={resizeSettings.presetId}
                    onChange={(e) => onApplySocialPreset(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20"
                  >
                    <option value="">Custom Dimensions</option>
                    {SOCIAL_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="resize-percentage"
                    className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]"
                  >
                    Scale Percentage
                  </label>
                  <span className="text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums font-mono">
                    {resizeSettings.percentage}%
                  </span>
                </div>

                <input
                  id="resize-percentage"
                  type="range"
                  min={1}
                  max={200}
                  value={resizeSettings.percentage}
                  onChange={(e) => onChangePercentage(Number(e.target.value))}
                  className="w-full h-2 rounded-lg cursor-pointer"
                />

                <div className="grid grid-cols-4 gap-1.5">
                  {PERCENT_PRESETS.map((pct) => {
                    const active = resizeSettings.percentage === pct;
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => onChangePercentage(pct)}
                        className={`py-1.5 rounded-lg text-xs font-semibold tabular-nums border transition-colors ${
                          active
                            ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA]'
                            : 'border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#0F172A] text-[#475569] dark:text-[#CBD5E1] hover:border-[#CBD5E1] dark:hover:border-[#475569] hover:text-[#0F172A] dark:hover:text-white'
                        }`}
                      >
                        {pct}%
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Do not enlarge checkbox */}
            <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={resizeSettings.doNotEnlarge}
                onChange={onToggleDoNotEnlarge}
                className="mt-0.5 w-4 h-4 rounded border-[#CBD5E1] dark:border-[#475569] text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] leading-snug">
                Do not enlarge if original is smaller
              </span>
            </label>
          </div>
        )}

        {/* CROP CONTROLS */}
        {activeTool === 'crop' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">Crop Selection</h2>
              <button
                type="button"
                onClick={onResetCrop}
                className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:text-[#1D4ED8] dark:hover:text-[#93C5FD] transition-colors"
              >
                Reset Crop
              </button>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-2">
                Aspect Ratio
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {CROP_PRESETS.map((preset) => {
                  const active = cropPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectCropPreset(preset.id)}
                      aria-pressed={active}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA]'
                          : 'border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#0F172A] text-[#475569] dark:text-[#CBD5E1] hover:border-[#CBD5E1] dark:hover:border-[#475569] hover:text-[#0F172A] dark:hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="crop-width"
                  className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1"
                >
                  Width (px)
                </label>
                <input
                  id="crop-width"
                  type="number"
                  min={1}
                  max={transformedDims.width}
                  value={Math.round(activeCrop.width)}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (Number.isFinite(val)) onChangeCropField('width', val);
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label
                  htmlFor="crop-height"
                  className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1"
                >
                  Height (px)
                </label>
                <input
                  id="crop-height"
                  type="number"
                  min={1}
                  max={transformedDims.height}
                  value={Math.round(activeCrop.height)}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (Number.isFinite(val)) onChangeCropField('height', val);
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label
                  htmlFor="crop-x"
                  className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1"
                >
                  Position X (px)
                </label>
                <input
                  id="crop-x"
                  type="number"
                  min={0}
                  max={Math.max(0, transformedDims.width - 1)}
                  value={Math.round(activeCrop.x)}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (Number.isFinite(val)) onChangeCropField('x', val);
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label
                  htmlFor="crop-y"
                  className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1"
                >
                  Position Y (px)
                </label>
                <input
                  id="crop-y"
                  type="number"
                  min={0}
                  max={Math.max(0, transformedDims.height - 1)}
                  value={Math.round(activeCrop.y)}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (Number.isFinite(val)) onChangeCropField('y', val);
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] tabular-nums focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>
          </div>
        )}

        {/* COMPRESS CONTROLS */}
        {activeTool === 'compress' && (
          <div className="space-y-3.5">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">Compression Preset</h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Choose a quick compression profile or set an exact Target File Size (KB) in the export settings below.
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'High (90%)', quality: 90 },
                { label: 'Balanced (78%)', quality: 78 },
                { label: 'Compact (60%)', quality: 60 },
              ].map((preset) => {
                const active =
                  !exportSettings.targetSizeKB && exportSettings.quality === preset.quality;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onChangeExportSettings({ quality: preset.quality, targetSizeKB: null })
                    }
                    className={`py-2 px-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      active
                        ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA]'
                        : 'border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#0F172A] text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            {isLosslessPng && (
              <div className="p-3 rounded-lg bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#BFDBFE] dark:border-[#1E40AF] text-xs text-[#1E40AF] dark:text-[#BFDBFE] space-y-2">
                <p>
                  PNG uses lossless compression. Switch to WebP or JPG for dramatic file size reductions.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeExportSettings({ format: 'image/webp' })}
                    className="px-2.5 py-1 rounded-md bg-[#2563EB] text-white font-semibold hover:bg-[#1D4ED8] transition-colors"
                  >
                    Switch to WebP
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeExportSettings({ format: 'image/jpeg' })}
                    className="px-2.5 py-1 rounded-md bg-white dark:bg-[#1E293B] border border-[#93C5FD] dark:border-[#3B82F6]/60 text-[#1D4ED8] dark:text-[#93C5FD] font-semibold hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A]/60 transition-colors"
                  >
                    Switch to JPG
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* CONVERT CONTROLS */}
        {activeTool === 'convert' && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">Target Output Format</h2>
            <div className="grid grid-cols-2 gap-2">
              {FORMAT_CARDS.map((card) => {
                const active = exportSettings.format === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => onChangeExportSettings({ format: card.id })}
                    aria-pressed={active}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      active
                        ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#EFF6FF] dark:bg-[#1E3A8A]/40'
                        : 'border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#0F172A] hover:border-[#CBD5E1] dark:hover:border-[#475569]'
                    }`}
                  >
                    <p
                      className={`text-sm font-bold ${
                        active
                          ? 'text-[#2563EB] dark:text-[#60A5FA]'
                          : 'text-[#0F172A] dark:text-[#F1F5F9]'
                      }`}
                    >
                      {card.label}
                    </p>
                    <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">{card.note}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* COLOR PICKER PANEL */}
        {activeTool === 'color-picker' && (
          <div className="space-y-3.5" data-testid="color-picker-panel">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">Color Picker</h2>
              {sampledColors.length > 0 && (
                <button
                  type="button"
                  onClick={onClearSampledColors}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear
                </button>
              )}
            </div>

            {selectedColor ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-3 p-2.5 rounded-lg border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#0F172A]">
                  <div
                    className="w-12 h-12 rounded-lg border border-black/10 dark:border-white/15 shrink-0"
                    style={{ backgroundColor: selectedColor.hex }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold font-mono text-[#0F172A] dark:text-[#F8FAFC]">
                      {selectedColor.hex}
                    </p>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] font-mono tabular-nums">
                      Pixel ({selectedColor.x}, {selectedColor.y})
                    </p>
                  </div>
                </div>

                {[
                  { label: 'HEX', value: selectedColor.hex },
                  { label: 'RGB', value: selectedColor.rgb },
                  { label: 'HSL', value: selectedColor.hsl },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#0F172A]"
                  >
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] block">
                        {row.label}
                      </span>
                      <span className="text-xs font-mono font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate block">
                        {row.value}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyText(row.label, row.value)}
                      aria-label={`Copy ${row.label} value`}
                      className="px-2 py-1.5 rounded-md text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#2563EB] dark:hover:text-[#60A5FA] hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/40 transition-colors inline-flex items-center gap-1 shrink-0"
                    >
                      {copiedField === row.label ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#166534] dark:text-[#86EFAC]" />
                          <span className="text-[#166534] dark:text-[#86EFAC]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}

                {sampledColors.length > 1 && (
                  <div>
                    <span className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-2">
                      Sampled Swatches
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {sampledColors.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onSelectSampledColor(c)}
                          aria-label={`Select sampled color ${c.hex}`}
                          title={c.hex}
                          className={`w-7 h-7 rounded-md border transition-transform hover:scale-105 ${
                            selectedColor.id === c.id
                              ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30'
                              : 'border-black/15 dark:border-white/20'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-4 rounded-lg border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0F172A] text-center">
                <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                  Click anywhere on the preview image to sample its exact HEX, RGB, and HSL values.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ROTATE & FLIP DEDICATED SUMMARY */}
        {activeTool === 'rotate' && (
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">Rotate & Flip</h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Use the quick controls below to turn your image in 90° increments or mirror it horizontally and vertically.
            </p>
            <div className="px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#243247] flex items-center justify-between text-xs">
              <span className="text-[#475569] dark:text-[#94A3B8] font-medium">Current orientation</span>
              <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                {activeImage.transform.rotation}°
                {activeImage.transform.flipHorizontal ? ' · Flip H' : ''}
                {activeImage.transform.flipVertical ? ' · Flip V' : ''}
              </span>
            </div>
          </div>
        )}

        {/* ROTATE & FLIP TRANSFORM CONTROLS (Always Accessible) */}
        <div className={`${activeTool === 'rotate' ? '' : 'pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B]'} space-y-2.5`}>
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-wide">
              Transform
            </h3>
            {hasTransform && (
              <button
                type="button"
                onClick={onResetTransform}
                className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:text-[#1D4ED8] dark:hover:text-[#93C5FD]"
              >
                Reset ({activeImage.transform.rotation}°
                {activeImage.transform.flipHorizontal ? ' · Flip H' : ''}
                {activeImage.transform.flipVertical ? ' · Flip V' : ''})
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={onRotateLeft}
              aria-label="Rotate Left 90 degrees"
              title="Rotate Left 90°"
              className="h-10 rounded-lg border border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#0F172A] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] hover:border-[#CBD5E1] dark:hover:border-[#475569] text-[#334155] dark:text-[#CBD5E1] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onRotateRight}
              aria-label="Rotate Right 90 degrees"
              title="Rotate Right 90°"
              className="h-10 rounded-lg border border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#0F172A] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] hover:border-[#CBD5E1] dark:hover:border-[#475569] text-[#334155] dark:text-[#CBD5E1] flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onFlipHorizontal}
              aria-pressed={activeImage.transform.flipHorizontal}
              aria-label="Flip Horizontal"
              title="Flip Horizontal"
              className={`h-10 rounded-lg border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                activeImage.transform.flipHorizontal
                  ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA]'
                  : 'border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#0F172A] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] hover:border-[#CBD5E1] dark:hover:border-[#475569] text-[#334155] dark:text-[#CBD5E1]'
              }`}
            >
              <FlipHorizontal2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onFlipVertical}
              aria-pressed={activeImage.transform.flipVertical}
              aria-label="Flip Vertical"
              title="Flip Vertical"
              className={`h-10 rounded-lg border flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                activeImage.transform.flipVertical
                  ? 'border-[#2563EB] dark:border-[#3B82F6] bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA]'
                  : 'border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#0F172A] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] hover:border-[#CBD5E1] dark:hover:border-[#475569] text-[#334155] dark:text-[#CBD5E1]'
              }`}
            >
              <FlipVertical2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* EXPORT & COMPRESSION SETTINGS */}
        <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-3.5">
          <h3 className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-wide">
            Export & Compression Settings
          </h3>

          <div>
            <label
              htmlFor="export-format"
              className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5"
            >
              Save Image As
            </label>
            <select
              id="export-format"
              value={exportSettings.format}
              onChange={(e) =>
                onChangeExportSettings({ format: e.target.value as ExportFormat })
              }
              className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20"
            >
              <option value="original">Original</option>
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
            <p className="mt-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
              {isJpgOutput
                ? 'Transparent areas will be filled with solid white (#FFFFFF).'
                : 'Alpha transparency will be preserved.'}
            </p>
          </div>

          {/* Quality Slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="export-quality"
                className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]"
              >
                Quality
              </label>
              <span className="text-xs font-bold font-mono tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
                {isLosslessPng
                  ? 'Lossless'
                  : exportSettings.targetSizeKB
                  ? 'Auto (Target KB)'
                  : `${exportSettings.quality}%`}
              </span>
            </div>
            <input
              id="export-quality"
              type="range"
              min={1}
              max={100}
              disabled={isLosslessPng || Boolean(exportSettings.targetSizeKB)}
              value={exportSettings.quality}
              onChange={(e) =>
                onChangeExportSettings({ quality: Number(e.target.value) })
              }
              className="w-full h-2 rounded-lg disabled:opacity-45 cursor-pointer"
            />
          </div>

          {/* Target File Size (KB) */}
          <div>
            <label
              htmlFor="target-size-kb"
              className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5"
            >
              Target File Size (KB) <span className="font-normal text-[#94A3B8] dark:text-[#64748B]">(Optional)</span>
            </label>
            <div className="relative">
              <input
                id="target-size-kb"
                type="number"
                min={5}
                max={25000}
                placeholder="e.g. 150"
                value={exportSettings.targetSizeKB ?? ''}
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  if (!raw) {
                    onChangeExportSettings({ targetSizeKB: null });
                    return;
                  }
                  const num = parseInt(raw, 10);
                  if (Number.isFinite(num) && num > 0) {
                    onChangeExportSettings({ targetSizeKB: num });
                  }
                }}
                className="w-full h-10 pl-3 pr-10 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] tabular-nums focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                KB
              </span>
            </div>
            {exportSettings.targetSizeKB && isLosslessPng && (
              <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 rounded-md px-2.5 py-1.5">
                <span>Target KB requires JPG or WebP.</span>
                <button
                  type="button"
                  onClick={() => onChangeExportSettings({ format: 'image/jpeg' })}
                  className="font-bold underline shrink-0"
                >
                  Use JPG
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Primary CTA */}
      <div className="p-4 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#111827] sticky bottom-0">
        <button
          type="button"
          onClick={onProcess}
          disabled={isProcessing}
          className="w-full h-12 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#93C5FD] dark:disabled:bg-[#1E3A8A] text-white font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827] focus-visible:ring-[#2563EB]"
        >
          {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{getPrimaryCtaLabel()}</span>
        </button>
      </div>
    </aside>
  );
}
