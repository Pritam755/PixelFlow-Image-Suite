import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowRight, Pipette, RotateCcw } from 'lucide-react';
import type {
  CropAspectPreset,
  CropRect,
  SampledColor,
  ToolMode,
  UploadedImage,
} from '../types/editor';
import {
  clampCropRect,
  formatBytes,
  getAspectPresetRatio,
  getTransformedDimensions,
  rgbToHex,
  rgbToHsl,
} from '../utils/imageMath';
import { loadImageElement, renderTransformedCanvas } from '../utils/imageProcessor';

interface PreviewCanvasProps {
  activeTool: ToolMode;
  activeImage: UploadedImage;
  activeCrop: CropRect;
  cropPreset: CropAspectPreset;
  onChangeCrop: (next: CropRect) => void;
  onPickColor: (color: SampledColor) => void;
  onResetAllEdits: () => void;
  estimatedOutput: {
    width: number;
    height: number;
    estimatedBytes: number | null;
    isEstimating: boolean;
  };
}

type DragHandle = 'move' | 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface DragState {
  handle: DragHandle;
  startClientX: number;
  startClientY: number;
  startCrop: CropRect;
  scaleX: number; // source px per display px
  scaleY: number;
}

export function PreviewCanvas({
  activeTool,
  activeImage,
  activeCrop,
  cropPreset,
  onChangeCrop,
  onPickColor,
  onResetAllEdits,
  estimatedOutput,
}: PreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [canvasReadyDims, setCanvasReadyDims] = useState<{ w: number; h: number }>({
    w: activeImage.width,
    h: activeImage.height,
  });
  const [hoverColor, setHoverColor] = useState<{
    hex: string;
    x: number;
    y: number;
    relX: number;
    relY: number;
  } | null>(null);

  const transformedDims = getTransformedDimensions(
    activeImage.width,
    activeImage.height,
    activeImage.transform.rotation
  );

  // Render active image with rotation & flip onto the preview <canvas>
  useEffect(() => {
    let cancelled = false;
    loadImageElement(activeImage.previewUrl)
      .then((img) => {
        if (cancelled) return;
        const offscreen = renderTransformedCanvas(img, activeImage.transform);
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = offscreen.width;
        canvas.height = offscreen.height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(offscreen, 0, 0);
        setCanvasReadyDims({ w: offscreen.width, h: offscreen.height });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeImage.previewUrl, activeImage.transform]);

  const hasEdits =
    activeImage.crop !== null ||
    activeImage.transform.rotation !== 0 ||
    activeImage.transform.flipHorizontal ||
    activeImage.transform.flipVertical;

  function samplePixelAtPointer(clientX: number, clientY: number): SampledColor | null {
    const canvas = canvasRef.current;
    if (!canvas || canvas.width === 0 || canvas.height === 0) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const px = Math.min(
      canvas.width - 1,
      Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * canvas.width))
    );
    const py = Math.min(
      canvas.height - 1,
      Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * canvas.height))
    );

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const pixel = ctx.getImageData(px, py, 1, 1).data;
    const [r, g, b, a] = pixel;
    const hex = rgbToHex(r, g, b);
    return {
      id: `${Date.now()}-${px}-${py}`,
      hex,
      rgb: `rgb(${r}, ${g}, ${b})`,
      hsl: rgbToHsl(r, g, b),
      r,
      g,
      b,
      a,
      x: px,
      y: py,
    };
  }

  function handleCanvasPointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (activeTool !== 'color-picker') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sampled = samplePixelAtPointer(e.clientX, e.clientY);
    if (sampled) {
      setHoverColor({
        hex: sampled.hex,
        x: sampled.x,
        y: sampled.y,
        relX: e.clientX - rect.left,
        relY: e.clientY - rect.top,
      });
    }
  }

  function handleCanvasClick(e: PointerEvent<HTMLCanvasElement>) {
    if (activeTool !== 'color-picker') return;
    const sampled = samplePixelAtPointer(e.clientX, e.clientY);
    if (sampled) {
      onPickColor(sampled);
    }
  }

  function startCropDrag(handle: DragHandle, e: PointerEvent<HTMLElement>) {
    e.preventDefault();
    e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCrop: { ...activeCrop },
      scaleX: transformedDims.width / rect.width,
      scaleY: transformedDims.height / rect.height,
    };
  }

  function moveCropDrag(e: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    e.preventDefault();

    const dx = Math.round((e.clientX - drag.startClientX) * drag.scaleX);
    const dy = Math.round((e.clientY - drag.startClientY) * drag.scaleY);
    const maxW = transformedDims.width;
    const maxH = transformedDims.height;
    const minSize = Math.min(24, maxW, maxH);
    const ratio = getAspectPresetRatio(cropPreset, maxW, maxH);

    const s = drag.startCrop;
    let next: CropRect = { ...s };

    if (drag.handle === 'move') {
      next.x = Math.min(maxW - s.width, Math.max(0, s.x + dx));
      next.y = Math.min(maxH - s.height, Math.max(0, s.y + dy));
      onChangeCrop(next);
      return;
    }

    let left = s.x;
    let top = s.y;
    let right = s.x + s.width;
    let bottom = s.y + s.height;

    if (drag.handle.includes('w')) {
      left = Math.max(0, Math.min(right - minSize, s.x + dx));
    }
    if (drag.handle.includes('e')) {
      right = Math.min(maxW, Math.max(left + minSize, s.x + s.width + dx));
    }
    if (drag.handle.includes('n')) {
      top = Math.max(0, Math.min(bottom - minSize, s.y + dy));
    }
    if (drag.handle.includes('s')) {
      bottom = Math.min(maxH, Math.max(top + minSize, s.y + s.height + dy));
    }

    let width = right - left;
    let height = bottom - top;

    if (ratio && ratio > 0) {
      // Enforce aspect ratio based on primary axis moved
      const verticalOnly = drag.handle === 'n' || drag.handle === 's';
      if (verticalOnly) {
        width = Math.round(height * ratio);
        if (left + width > maxW) {
          width = maxW - left;
          height = Math.round(width / ratio);
        }
      } else {
        height = Math.round(width / ratio);
        if (drag.handle.includes('n')) {
          top = bottom - height;
          if (top < 0) {
            top = 0;
            height = bottom;
            width = Math.round(height * ratio);
            if (drag.handle.includes('w')) left = right - width;
          }
        } else if (top + height > maxH) {
          height = maxH - top;
          width = Math.round(height * ratio);
          if (drag.handle.includes('w')) left = right - width;
        }
      }
      if (drag.handle.includes('w')) {
        left = Math.max(0, right - width);
      }
    }

    next = clampCropRect({ x: left, y: top, width, height }, maxW, maxH);
    onChangeCrop(next);
  }

  function endCropDrag(e: PointerEvent<HTMLElement>) {
    if (dragRef.current) {
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore if pointer already released
      }
      dragRef.current = null;
    }
  }

  const cropLeftPct = (activeCrop.x / Math.max(1, transformedDims.width)) * 100;
  const cropTopPct = (activeCrop.y / Math.max(1, transformedDims.height)) * 100;
  const cropWidthPct = (activeCrop.width / Math.max(1, transformedDims.width)) * 100;
  const cropHeightPct = (activeCrop.height / Math.max(1, transformedDims.height)) * 100;

  return (
    <section
      aria-label="Image preview workspace"
      className="flex-1 min-w-0 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] rounded-xl flex flex-col overflow-hidden"
    >
      {/* Preview Top Bar */}
      <div className="px-4 py-3 border-b border-[#E2E8F0] dark:border-[#1E293B] flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#111827]">
        <div className="flex items-center gap-2.5 min-w-0">
          <h2
            className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate max-w-[260px] sm:max-w-[380px]"
            title={activeImage.name}
          >
            {activeImage.name}
          </h2>
          {activeTool === 'crop' && (
            <span className="text-xs text-[#2563EB] dark:text-[#60A5FA] font-medium whitespace-nowrap">
              Drag handles to crop
            </span>
          )}
          {activeTool === 'color-picker' && (
            <span className="inline-flex items-center gap-1 text-xs text-[#2563EB] dark:text-[#60A5FA] font-medium whitespace-nowrap">
              <Pipette className="w-3.5 h-3.5" />
              Click image to pick color
            </span>
          )}
        </div>

        {hasEdits && (
          <button
            type="button"
            onClick={onResetAllEdits}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Edits</span>
          </button>
        )}
      </div>

      {/* Main Checkerboard Stage */}
      <div
        ref={stageRef}
        className="flex-1 min-h-[320px] p-5 sm:p-8 bg-[#F1F5F9] dark:bg-[#0B1120] flex items-center justify-center relative overflow-hidden select-none"
      >
        <div className="relative inline-flex items-center justify-center max-w-full max-h-full shadow-md dark:shadow-black/50 rounded-md checkerboard-bg border border-[#CBD5E1] dark:border-[#334155]">
          <canvas
            ref={canvasRef}
            data-testid="preview-canvas"
            data-width={canvasReadyDims.w}
            data-height={canvasReadyDims.h}
            onPointerMove={handleCanvasPointerMove}
            onPointerLeave={() => setHoverColor(null)}
            onPointerDown={handleCanvasClick}
            className={`block max-w-full max-h-[460px] lg:max-h-[calc(100vh-300px)] w-auto h-auto object-contain rounded-[5px] ${
              activeTool === 'color-picker' ? 'cursor-crosshair' : ''
            }`}
          />

          {/* Color Picker Hover Tooltip */}
          {activeTool === 'color-picker' && hoverColor && (
            <div
              className="pointer-events-none absolute z-30 flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#0F172A]/95 text-white text-xs font-mono shadow-lg border border-white/10 whitespace-nowrap"
              style={{
                left: Math.max(8, Math.min(hoverColor.relX + 14, 260)),
                top: Math.max(8, hoverColor.relY - 38),
              }}
            >
              <span
                className="w-4 h-4 rounded-sm border border-white/40 shrink-0"
                style={{ backgroundColor: hoverColor.hex }}
              />
              <span>{hoverColor.hex}</span>
            </div>
          )}

          {/* Interactive Crop Overlay */}
          {activeTool === 'crop' && (
            <div
              data-testid="crop-overlay"
              className="absolute inset-0 z-20"
              aria-label="Interactive crop selection area"
            >
              {/* 4 Surrounding Dark Mask Regions */}
              <div
                className="absolute top-0 left-0 right-0 bg-[#0F172A]/60 pointer-events-none"
                style={{ height: `${cropTopPct}%` }}
              />
              <div
                className="absolute left-0 right-0 bottom-0 bg-[#0F172A]/60 pointer-events-none"
                style={{ top: `${cropTopPct + cropHeightPct}%` }}
              />
              <div
                className="absolute left-0 bg-[#0F172A]/60 pointer-events-none"
                style={{
                  top: `${cropTopPct}%`,
                  height: `${cropHeightPct}%`,
                  width: `${cropLeftPct}%`,
                }}
              />
              <div
                className="absolute right-0 bg-[#0F172A]/60 pointer-events-none"
                style={{
                  top: `${cropTopPct}%`,
                  height: `${cropHeightPct}%`,
                  left: `${cropLeftPct + cropWidthPct}%`,
                }}
              />

              {/* Active Crop Box */}
              <div
                data-testid="crop-box"
                onPointerDown={(e) => startCropDrag('move', e)}
                onPointerMove={moveCropDrag}
                onPointerUp={endCropDrag}
                onPointerCancel={endCropDrag}
                className="absolute border-2 border-white shadow-[0_0_0_1px_rgba(37,99,235,0.9)] cursor-move touch-none"
                style={{
                  left: `${cropLeftPct}%`,
                  top: `${cropTopPct}%`,
                  width: `${cropWidthPct}%`,
                  height: `${cropHeightPct}%`,
                }}
              >
                {/* Rule-of-Thirds Gridlines */}
                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute top-1/3 left-0 right-0 h-px bg-white/60" />
                  <div className="absolute top-2/3 left-0 right-0 h-px bg-white/60" />
                  <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/60" />
                  <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/60" />
                </div>

                {/* Live Pixel Badge Inside Crop Box */}
                <div className="pointer-events-none absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#0F172A]/85 text-white text-[11px] font-mono tabular-nums">
                  {Math.round(activeCrop.width)} × {Math.round(activeCrop.height)}
                </div>

                {/* 4 Corner Drag Handles */}
                {(
                  [
                    { id: 'nw', pos: '-top-2 -left-2 cursor-nwse-resize', label: 'Resize top-left corner' },
                    { id: 'ne', pos: '-top-2 -right-2 cursor-nesw-resize', label: 'Resize top-right corner' },
                    { id: 'sw', pos: '-bottom-2 -left-2 cursor-nesw-resize', label: 'Resize bottom-left corner' },
                    { id: 'se', pos: '-bottom-2 -right-2 cursor-nwse-resize', label: 'Resize bottom-right corner' },
                  ] as const
                ).map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    aria-label={h.label}
                    onPointerDown={(e) => startCropDrag(h.id, e)}
                    onPointerMove={moveCropDrag}
                    onPointerUp={endCropDrag}
                    onPointerCancel={endCropDrag}
                    className={`absolute ${h.pos} w-4 h-4 rounded-sm bg-white border-2 border-[#2563EB] shadow-sm touch-none`}
                  />
                ))}

                {/* 4 Edge Drag Handles */}
                {(
                  [
                    { id: 'n', pos: '-top-1.5 left-1/2 -translate-x-1/2 w-7 h-2.5 cursor-ns-resize', label: 'Resize top edge' },
                    { id: 's', pos: '-bottom-1.5 left-1/2 -translate-x-1/2 w-7 h-2.5 cursor-ns-resize', label: 'Resize bottom edge' },
                    { id: 'w', pos: 'top-1/2 -left-1.5 -translate-y-1/2 w-2.5 h-7 cursor-ew-resize', label: 'Resize left edge' },
                    { id: 'e', pos: 'top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-7 cursor-ew-resize', label: 'Resize right edge' },
                  ] as const
                ).map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    aria-label={h.label}
                    onPointerDown={(e) => startCropDrag(h.id, e)}
                    onPointerMove={moveCropDrag}
                    onPointerUp={endCropDrag}
                    onPointerCancel={endCropDrag}
                    className={`absolute ${h.pos} rounded-full bg-white border border-[#2563EB] shadow-xs touch-none`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Metadata Footer Bar */}
      <div
        data-testid="preview-metadata-footer"
        className="px-4 py-3 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0F172A] flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs sm:text-sm"
      >
        <div className="flex flex-wrap items-center gap-2 text-[#475569] dark:text-[#94A3B8] tabular-nums">
          <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Original:</span>
          <span className="font-mono">
            {activeImage.width} × {activeImage.height} px
          </span>
          <span className="text-[#64748B] dark:text-[#94A3B8]">({formatBytes(activeImage.size)})</span>
        </div>

        <ArrowRight className="w-4 h-4 text-[#94A3B8] dark:text-[#475569] hidden sm:block shrink-0" aria-hidden="true" />

        <div className="flex flex-wrap items-center gap-2 text-[#475569] dark:text-[#94A3B8] tabular-nums">
          <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">Estimated Output:</span>
          <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
            {estimatedOutput.width} × {estimatedOutput.height} px
          </span>
          <span className="text-[#475569] dark:text-[#94A3B8]">
            (
            {estimatedOutput.isEstimating
              ? 'estimating…'
              : estimatedOutput.estimatedBytes !== null
              ? `~${formatBytes(estimatedOutput.estimatedBytes)}`
              : 'ready'}
            )
          </span>
        </div>
      </div>
    </section>
  );
}
