/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { BatchStrip } from './components/BatchStrip';
import { EditorSidebar } from './components/EditorSidebar';
import { Footer } from './components/Footer';
import { InfoPages } from './components/InfoPages';
import { LandingView } from './components/LandingView';
import { Navbar } from './components/Navbar';
import { NotFoundPage } from './components/NotFoundPage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PdfWorkspace } from './components/PdfWorkspace';
import { PreviewCanvas } from './components/PreviewCanvas';
import { ResultsView } from './components/ResultsView';
import { ResumeBuilderWorkspace } from './components/ResumeBuilderWorkspace';
import { SeoHead } from './components/SeoHead';
import {
  SOCIAL_PRESETS,
  type CropAspectPreset,
  type CropRect,
  type ExportSettings,
  type ProcessedImageResult,
  type ResizeSettings,
  type ResizeUnit,
  type SampledColor,
  type ToolMode,
  type UploadedImage,
} from './types/editor';
import type {
  PdfImageSourceItem,
  PdfPageItem,
  PdfSourceDocument,
  PdfToolMode,
} from './types/pdf';
import { loadPdfFile } from './utils/pdfEngine';
import { normalizeRotationDelta, reorderArray } from './utils/pdfMath';
import {
  clampCropRect,
  computeProportionalHeight,
  computeProportionalWidth,
  computeTargetOutputDimensions,
  createCenteredCropRect,
  getAspectPresetRatio,
  getTransformedDimensions,
} from './utils/imageMath';
import {
  estimateActiveImageOutput,
  processSingleImage,
  readUploadedFile,
} from './utils/imageProcessor';
import {
  getNavPresetById,
  type NavToolPreset,
} from './utils/navPresets';
import {
  buildPathForPage,
  buildPathForPreset,
  LEGACY_REDIRECTS,
  normalizeRoutePath,
  PUBLIC_CANONICAL_ROUTES,
  resolveLegacyHashToPath,
  type CanonicalRouteEntry,
  type InfoPageId,
} from './utils/routing';
import {
  applyThemeToDocument,
  getNextTheme,
  readStoredTheme,
  type ThemeMode,
} from './utils/theme';

const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/bmp',
]);

const DEFAULT_RESIZE: ResizeSettings = {
  method: 'dimensions',
  unit: 'px',
  widthPx: 1200,
  heightPx: 800,
  percentage: 100,
  lockAspectRatio: true,
  doNotEnlarge: false,
  presetId: '',
};

const DEFAULT_EXPORT: ExportSettings = {
  format: 'original',
  quality: 85,
  targetSizeKB: null,
};

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const normalizedPathname = useMemo(
    () => normalizeRoutePath(location.pathname),
    [location.pathname]
  );

  const matchedCanonicalEntry: CanonicalRouteEntry | null = useMemo(
    () => PUBLIC_CANONICAL_ROUTES.find((entry) => entry.path === normalizedPathname) ?? null,
    [normalizedPathname]
  );

  const legacyKey = normalizedPathname === '/' ? '/' : normalizedPathname.replace(/\/+$/, '');
  const isLegacyRedirect = Boolean(LEGACY_REDIRECTS[legacyKey]);
  const isNotFound = !matchedCanonicalEntry && !isLegacyRedirect;

  const initialPreset = useMemo(
    () =>
      matchedCanonicalEntry && matchedCanonicalEntry.route.kind === 'tool'
        ? getNavPresetById(matchedCanonicalEntry.route.presetId)
        : getNavPresetById('image-resizer'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [activeInfoPage, setActiveInfoPage] = useState<InfoPageId | null>(
    matchedCanonicalEntry && matchedCanonicalEntry.route.kind === 'page'
      ? matchedCanonicalEntry.route.pageId
      : null
  );
  const [activePreset, setActivePreset] = useState<NavToolPreset>(initialPreset);
  const [activeTool, setActiveTool] = useState<ToolMode>(initialPreset.toolMode);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const [resizeSettings, setResizeSettings] = useState<ResizeSettings>(DEFAULT_RESIZE);
  const [hasCustomResize, setHasCustomResize] = useState(false);
  const [cropPreset, setCropPreset] = useState<CropAspectPreset>('freeform');
  const [exportSettings, setExportSettings] = useState<ExportSettings>(DEFAULT_EXPORT);
  const [sampledColors, setSampledColors] = useState<SampledColor[]>([]);
  const [selectedColor, setSelectedColor] = useState<SampledColor | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredTheme());
  const [results, setResults] = useState<ProcessedImageResult[] | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // PDF Suite State
  const [pdfDocs, setPdfDocs] = useState<PdfSourceDocument[]>([]);
  const [pdfPages, setPdfPages] = useState<PdfPageItem[]>([]);
  const [pdfImageItems, setPdfImageItems] = useState<PdfImageSourceItem[]>([]);
  const [isLoadingPdf, setIsLoadingPdf] = useState(false);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  function handleToggleTheme() {
    setTheme((prev) => getNextTheme(prev));
  }

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfFileInputRef = useRef<HTMLInputElement>(null);
  const imagesRef = useRef<UploadedImage[]>([]);
  const resultsRef = useRef<ProcessedImageResult[] | null>(null);

  imagesRef.current = images;
  resultsRef.current = results;

  // Cleanup all object URLs on unmount
  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      resultsRef.current?.forEach((res) => URL.revokeObjectURL(res.previewUrl));
    };
  }, []);

  // Redirect legacy hash bookmarks (e.g. /#/about, /#/png-to-jpg) to clean BrowserRouter paths
  useEffect(() => {
    const legacyTarget = resolveLegacyHashToPath(location.hash);
    if (legacyTarget) {
      navigate(legacyTarget, { replace: true });
    }
  }, [location.hash, navigate]);

  const activeImage = useMemo(() => {
    if (images.length === 0) return null;
    return images.find((img) => img.id === activeImageId) ?? images[0];
  }, [images, activeImageId]);

  const activeTransformedDims = useMemo(() => {
    if (!activeImage) return { width: 0, height: 0 };
    return getTransformedDimensions(
      activeImage.width,
      activeImage.height,
      activeImage.transform.rotation
    );
  }, [activeImage]);

  const activeCrop: CropRect = useMemo(() => {
    if (!activeImage) return { x: 0, y: 0, width: 1, height: 1 };
    if (activeImage.crop) {
      return clampCropRect(
        activeImage.crop,
        activeTransformedDims.width,
        activeTransformedDims.height
      );
    }
    return {
      x: 0,
      y: 0,
      width: activeTransformedDims.width,
      height: activeTransformedDims.height,
    };
  }, [activeImage, activeTransformedDims]);

  const shouldApplyResize =
    activeTool === 'resize' || activeTool === 'bulk-resize' || hasCustomResize;

  // Live debounced output size estimation for the active image
  const [estimatedOutput, setEstimatedOutput] = useState<{
    width: number;
    height: number;
    estimatedBytes: number | null;
    isEstimating: boolean;
  }>({
    width: 0,
    height: 0,
    estimatedBytes: null,
    isEstimating: false,
  });

  useEffect(() => {
    if (!activeImage || results !== null) return;

    const immediateDims = computeTargetOutputDimensions({
      sourceWidth: activeCrop.width,
      sourceHeight: activeCrop.height,
      resize: resizeSettings,
      applyResize: shouldApplyResize,
    });

    setEstimatedOutput((prev) => ({
      width: immediateDims.width,
      height: immediateDims.height,
      estimatedBytes: prev.estimatedBytes,
      isEstimating: true,
    }));

    let cancelled = false;
    const timer = window.setTimeout(() => {
      estimateActiveImageOutput({
        image: activeImage,
        resizeSettings,
        exportSettings,
        applyResize: shouldApplyResize,
      })
        .then((est) => {
          if (cancelled) return;
          setEstimatedOutput({
            width: est.width,
            height: est.height,
            estimatedBytes: est.estimatedBytes,
            isEstimating: false,
          });
        })
        .catch(() => {
          if (cancelled) return;
          setEstimatedOutput((prev) => ({ ...prev, isEstimating: false }));
        });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeImage, activeCrop, resizeSettings, exportSettings, shouldApplyResize, results]);

  const handleIngestFiles = useCallback(async (fileList: FileList | File[]) => {
    setUploadError(null);
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const validFiles = incoming.filter(
      (f) => ACCEPTED_MIME_TYPES.has(f.type.toLowerCase()) || f.type.startsWith('image/')
    );

    if (validFiles.length === 0) {
      setUploadError('Please select valid image files (JPG, PNG, WebP, GIF, or BMP).');
      return;
    }

    try {
      const loaded = await Promise.all(validFiles.map((f) => readUploadedFile(f)));
      setImages((prev) => {
        const wasEmpty = prev.length === 0;
        const next = [...prev, ...loaded];
        if (wasEmpty && loaded[0]) {
          setActiveImageId(loaded[0].id);
          if (!hasCustomResize) {
            setResizeSettings((r) => ({
              ...r,
              widthPx: loaded[0].width,
              heightPx: loaded[0].height,
            }));
          }
        }
        return next;
      });
      // Return to editor if user adds files from results view
      setResults((prev) => {
        prev?.forEach((r) => URL.revokeObjectURL(r.previewUrl));
        return null;
      });
    } catch {
      setUploadError('One or more selected files could not be decoded as images.');
    }
  }, [hasCustomResize]);

  // Clipboard paste support (Ctrl+V)
  useEffect(() => {
    function handlePaste(e: ClipboardEvent) {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const f = items[i].getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        handleIngestFiles(files);
      }
    }
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleIngestFiles]);

  function handleTriggerFilePicker() {
    const isPdfAccept =
      activePreset.workspaceKind === 'pdf' && activePreset.pdfMode !== 'image-to-pdf';
    if (isPdfAccept) {
      pdfFileInputRef.current?.click();
    } else {
      fileInputRef.current?.click();
    }
  }

  const handleIngestPdfFiles = useCallback(async (fileList: FileList | File[]) => {
    setUploadError(null);
    const incoming = Array.from(fileList).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (incoming.length === 0) {
      setUploadError('Please select valid PDF (.pdf) files.');
      return;
    }

    setIsLoadingPdf(true);
    try {
      const loadedDocs: PdfSourceDocument[] = [];
      const loadedPages: PdfPageItem[] = [];
      for (const file of incoming) {
        const result = await loadPdfFile(file);
        loadedDocs.push(result.doc);
        loadedPages.push(...result.pages);
      }
      setPdfDocs((prev) => [...prev, ...loadedDocs]);
      setPdfPages((prev) => [...prev, ...loadedPages]);
    } catch {
      setUploadError('Could not read one or more PDF files in this browser.');
    } finally {
      setIsLoadingPdf(false);
    }
  }, []);

  const handleIngestPdfImages = useCallback(async (fileList: FileList | File[]) => {
    setUploadError(null);
    const incoming = Array.from(fileList).filter(
      (f) => ACCEPTED_MIME_TYPES.has(f.type.toLowerCase()) || f.type.startsWith('image/')
    );
    if (incoming.length === 0) {
      setUploadError('Please select valid image files (JPG, PNG, WebP, GIF, or BMP).');
      return;
    }
    try {
      const loaded = await Promise.all(incoming.map((f) => readUploadedFile(f)));
      const mapped: PdfImageSourceItem[] = loaded.map((img) => ({
        id: img.id,
        name: img.name,
        size: img.size,
        mimeType: img.mimeType,
        width: img.width,
        height: img.height,
        previewUrl: img.previewUrl,
        file: img.file,
      }));
      setPdfImageItems((prev) => [...prev, ...mapped]);
    } catch {
      setUploadError('One or more images could not be decoded.');
    }
  }, []);

  function handleChangePdfMode(nextMode: PdfToolMode) {
    const preset = getNavPresetById(nextMode);
    applyPresetConfig(preset, true);
  }

  function handleReorderPdfDocs(fromIndex: number, toIndex: number) {
    setPdfDocs((prev) => reorderArray(prev, fromIndex, toIndex));
  }

  function handleRemovePdfDoc(docId: string) {
    setPdfDocs((prev) => prev.filter((d) => d.id !== docId));
    setPdfPages((prev) => prev.filter((p) => p.sourceDocId !== docId));
  }

  function handleReorderPdfPages(fromIndex: number, toIndex: number) {
    setPdfPages((prev) => reorderArray(prev, fromIndex, toIndex));
  }

  function handleRotatePdfPage(pageId: string, delta: 90 | 270) {
    setPdfPages((prev) =>
      prev.map((p) =>
        p.id === pageId
          ? { ...p, rotation: normalizeRotationDelta(p.rotation + delta) }
          : p
      )
    );
  }

  function handleRotateAllPdfPages(delta: 90 | 270) {
    setPdfPages((prev) =>
      prev.map((p) => ({
        ...p,
        rotation: normalizeRotationDelta(p.rotation + delta),
      }))
    );
  }

  function handleToggleDeletePdfPage(pageId: string) {
    setPdfPages((prev) =>
      prev.map((p) => (p.id === pageId ? { ...p, deleted: !p.deleted } : p))
    );
  }

  function handleAddBlankPdfPage() {
    setPdfPages((prev) => [
      ...prev,
      {
        id: `blank-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        kind: 'blank',
        sourcePageIndex: -1,
        label: 'Blank Page',
        widthPt: prev[0]?.widthPt ?? 612,
        heightPt: prev[0]?.heightPt ?? 792,
        rotation: 0,
        deleted: false,
        thumbnailUrl: null,
      },
    ]);
  }

  function handleResetPdfState() {
    pdfImageItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setPdfDocs([]);
    setPdfPages([]);
    setPdfImageItems([]);
    setUploadError(null);
  }

  const applyPresetConfig = useCallback(
    (preset: NavToolPreset, updateRoute: boolean) => {
      setActiveInfoPage(null);
      setActivePreset(preset);
      setActiveTool(preset.toolMode);

      if (updateRoute) {
        const nextPath = buildPathForPreset(preset.id);
        if (location.pathname !== nextPath) {
          navigate(nextPath);
        }
      }

    if (preset.defaultFormat !== undefined || preset.defaultQuality !== undefined) {
      setExportSettings((prev) => ({
        ...prev,
        format: preset.defaultFormat ?? prev.format,
        quality: preset.defaultQuality ?? prev.quality,
      }));
    }

    if (preset.socialPresetId) {
      const social = SOCIAL_PRESETS.find((p) => p.id === preset.socialPresetId);
      if (social) {
        setHasCustomResize(true);
        setResizeSettings((prev) => ({
          ...prev,
          method: 'dimensions',
          unit: 'px',
          widthPx: social.width,
          heightPx: social.height,
          lockAspectRatio: false,
          presetId: social.id,
        }));
      }
    } else if (preset.defaultPercentage !== undefined) {
      setHasCustomResize(true);
      setResizeSettings((prev) => ({
        ...prev,
        method: 'percentage',
        percentage: preset.defaultPercentage!,
        doNotEnlarge: preset.forceAllowEnlarge ? false : prev.doNotEnlarge,
        presetId: '',
      }));
    }

    setResults((prev) => {
      prev?.forEach((r) => URL.revokeObjectURL(r.previewUrl));
      return null;
    });
  }, [location.pathname, navigate]);

  // Sync active tool/info page state whenever the BrowserRouter URL changes
  useEffect(() => {
    if (!matchedCanonicalEntry) return;
    if (matchedCanonicalEntry.route.kind === 'page') {
      setActiveInfoPage(matchedCanonicalEntry.route.pageId);
    } else {
      const targetPreset = getNavPresetById(matchedCanonicalEntry.route.presetId);
      applyPresetConfig(targetPreset, false);
    }
  }, [matchedCanonicalEntry, applyPresetConfig]);

  function handleSelectPreset(preset: NavToolPreset) {
    applyPresetConfig(preset, false);
  }

  function handleSelectInfoPage(pageId: InfoPageId) {
    setActiveInfoPage(pageId);
    const nextPath = buildPathForPage(pageId);
    if (location.pathname !== nextPath) {
      navigate(nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleLogoClick() {
    applyPresetConfig(getNavPresetById('image-resizer'), false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleRemoveImage(id: string) {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      const remaining = prev.filter((img) => img.id !== id);
      if (activeImageId === id) {
        const nextActive = remaining[0] ?? null;
        setActiveImageId(nextActive ? nextActive.id : null);
        if (nextActive && !hasCustomResize) {
          setResizeSettings((r) => ({
            ...r,
            widthPx: nextActive.width,
            heightPx: nextActive.height,
          }));
        }
      }
      if (remaining.length === 0) {
        setHasCustomResize(false);
        setSampledColors([]);
        setSelectedColor(null);
      }
      return remaining;
    });
  }

  function handleSelectImage(id: string) {
    setActiveImageId(id);
    const found = images.find((i) => i.id === id);
    if (found && !hasCustomResize) {
      const dims = getTransformedDimensions(
        found.width,
        found.height,
        found.transform.rotation
      );
      setResizeSettings((prev) => ({
        ...prev,
        widthPx: found.crop ? found.crop.width : dims.width,
        heightPx: found.crop ? found.crop.height : dims.height,
      }));
    }
  }

  // Resize Handlers
  function handleChangeWidthPx(widthPx: number) {
    if (!activeImage) return;
    setHasCustomResize(true);
    setResizeSettings((prev) => ({
      ...prev,
      widthPx,
      heightPx: prev.lockAspectRatio
        ? computeProportionalHeight(widthPx, activeCrop.width, activeCrop.height)
        : prev.heightPx,
      presetId: '',
    }));
  }

  function handleChangeHeightPx(heightPx: number) {
    if (!activeImage) return;
    setHasCustomResize(true);
    setResizeSettings((prev) => ({
      ...prev,
      heightPx,
      widthPx: prev.lockAspectRatio
        ? computeProportionalWidth(heightPx, activeCrop.width, activeCrop.height)
        : prev.widthPx,
      presetId: '',
    }));
  }

  function handleToggleAspectLock() {
    setResizeSettings((prev) => {
      const nextLocked = !prev.lockAspectRatio;
      if (nextLocked && activeImage) {
        return {
          ...prev,
          lockAspectRatio: true,
          heightPx: computeProportionalHeight(
            prev.widthPx,
            activeCrop.width,
            activeCrop.height
          ),
        };
      }
      return { ...prev, lockAspectRatio: nextLocked };
    });
  }

  function handleApplySocialPreset(presetId: string) {
    if (!presetId) {
      setResizeSettings((prev) => ({ ...prev, presetId: '' }));
      return;
    }
    const preset = SOCIAL_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setHasCustomResize(true);
    setResizeSettings((prev) => ({
      ...prev,
      method: 'dimensions',
      unit: 'px',
      widthPx: preset.width,
      heightPx: preset.height,
      lockAspectRatio: false,
      presetId: preset.id,
    }));
  }

  // Crop Handlers
  function updateActiveImage(updater: (img: UploadedImage) => UploadedImage) {
    if (!activeImage) return;
    setImages((prev) => prev.map((img) => (img.id === activeImage.id ? updater(img) : img)));
  }

  function syncResizeToCrop(nextCrop: CropRect) {
    setResizeSettings((prev) => {
      if (!hasCustomResize) {
        return {
          ...prev,
          widthPx: Math.max(1, Math.round(nextCrop.width)),
          heightPx: Math.max(1, Math.round(nextCrop.height)),
        };
      }
      if (prev.lockAspectRatio && !prev.presetId) {
        return {
          ...prev,
          heightPx: computeProportionalHeight(
            prev.widthPx,
            nextCrop.width,
            nextCrop.height
          ),
        };
      }
      return prev;
    });
  }

  function handleSelectCropPreset(preset: CropAspectPreset) {
    setCropPreset(preset);
    if (!activeImage) return;
    const ratio = getAspectPresetRatio(
      preset,
      activeTransformedDims.width,
      activeTransformedDims.height
    );
    const nextCrop = createCenteredCropRect(
      activeTransformedDims.width,
      activeTransformedDims.height,
      ratio
    );
    updateActiveImage((img) => ({ ...img, crop: nextCrop }));
    syncResizeToCrop(nextCrop);
  }

  function handleChangeCrop(next: CropRect) {
    const clamped = clampCropRect(
      next,
      activeTransformedDims.width,
      activeTransformedDims.height
    );
    updateActiveImage((img) => ({ ...img, crop: clamped }));
    syncResizeToCrop(clamped);
  }

  function handleChangeCropField(field: keyof CropRect, value: number) {
    const draft: CropRect = { ...activeCrop, [field]: value };
    const ratio = getAspectPresetRatio(
      cropPreset,
      activeTransformedDims.width,
      activeTransformedDims.height
    );
    if (ratio && (field === 'width' || field === 'height')) {
      if (field === 'width') {
        draft.height = Math.max(1, Math.round(value / ratio));
      } else {
        draft.width = Math.max(1, Math.round(value * ratio));
      }
    }
    handleChangeCrop(draft);
  }

  function handleResetCrop() {
    setCropPreset('freeform');
    updateActiveImage((img) => ({ ...img, crop: null }));
    if (activeImage) {
      syncResizeToCrop({
        x: 0,
        y: 0,
        width: activeTransformedDims.width,
        height: activeTransformedDims.height,
      });
    }
  }

  // Transform Handlers
  function handleRotate(delta: 90 | 270) {
    if (!activeImage) return;
    const nextRotation = ((activeImage.transform.rotation + delta) % 360) as
      | 0
      | 90
      | 180
      | 270;
    const nextDims = getTransformedDimensions(
      activeImage.width,
      activeImage.height,
      nextRotation
    );
    updateActiveImage((img) => ({
      ...img,
      crop: null,
      transform: { ...img.transform, rotation: nextRotation },
    }));
    if (!resizeSettings.presetId) {
      setResizeSettings((prev) => ({
        ...prev,
        widthPx: prev.heightPx,
        heightPx: prev.widthPx,
      }));
    }
    if (cropPreset !== 'freeform') {
      setCropPreset('freeform');
    }
    void nextDims;
  }

  function handleFlipHorizontal() {
    updateActiveImage((img) => ({
      ...img,
      transform: { ...img.transform, flipHorizontal: !img.transform.flipHorizontal },
    }));
  }

  function handleFlipVertical() {
    updateActiveImage((img) => ({
      ...img,
      transform: { ...img.transform, flipVertical: !img.transform.flipVertical },
    }));
  }

  function handleResetTransform() {
    if (!activeImage) return;
    updateActiveImage((img) => ({
      ...img,
      crop: null,
      transform: { rotation: 0, flipHorizontal: false, flipVertical: false },
    }));
    if (!hasCustomResize) {
      setResizeSettings((prev) => ({
        ...prev,
        widthPx: activeImage.width,
        heightPx: activeImage.height,
      }));
    }
  }

  function handleResetAllEdits() {
    if (!activeImage) return;
    setCropPreset('freeform');
    updateActiveImage((img) => ({
      ...img,
      crop: null,
      transform: { rotation: 0, flipHorizontal: false, flipVertical: false },
    }));
    setResizeSettings({
      ...DEFAULT_RESIZE,
      widthPx: activeImage.width,
      heightPx: activeImage.height,
    });
    setHasCustomResize(false);
  }

  // Color Picker Handlers
  function handlePickColor(color: SampledColor) {
    setSelectedColor(color);
    setSampledColors((prev) => {
      const deduped = prev.filter((c) => c.hex !== color.hex);
      return [color, ...deduped].slice(0, 12);
    });
  }

  // Process Batch via HTML5 Canvas
  async function handleProcessAll() {
    if (images.length === 0 || isProcessing || !activeImage) return;
    setIsProcessing(true);
    try {
      const processed: ProcessedImageResult[] = [];
      for (const img of images) {
        const res = await processSingleImage({
          image: img,
          resizeSettings,
          exportSettings,
          activeTool,
          applyResize: shouldApplyResize,
          isBatchItem: images.length > 1 && img.id !== activeImage.id,
          activeReferenceWidth: activeCrop.width,
          activeReferenceHeight: activeCrop.height,
        });
        processed.push(res);
      }

      setResults((prev) => {
        prev?.forEach((r) => URL.revokeObjectURL(r.previewUrl));
        return processed;
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setUploadError('Could not process one of the images in this browser.');
    } finally {
      setIsProcessing(false);
    }
  }

  function handleBackToEditor() {
    setResults((prev) => {
      prev?.forEach((r) => URL.revokeObjectURL(r.previewUrl));
      return null;
    });
  }

  function handleStartOver() {
    images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    results?.forEach((r) => URL.revokeObjectURL(r.previewUrl));
    setImages([]);
    setActiveImageId(null);
    setResults(null);
    setResizeSettings(DEFAULT_RESIZE);
    setHasCustomResize(false);
    setCropPreset('freeform');
    setExportSettings(DEFAULT_EXPORT);
    setSampledColors([]);
    setSelectedColor(null);
    setUploadError(null);
  }

  const isResumeWorkspaceActive = activePreset.workspaceKind === 'resume';
  const isPdfWorkspaceActive = activePreset.workspaceKind === 'pdf';
  const activePdfMode: PdfToolMode | undefined = isPdfWorkspaceActive
    ? activePreset.pdfMode ?? 'pdf-editor'
    : undefined;
  const hasPdfWorkspaceFiles =
    activePdfMode === 'image-to-pdf' ? pdfImageItems.length > 0 : pdfDocs.length > 0;

  const viewState = isNotFound
    ? 'not-found'
    : activeInfoPage
    ? 'info'
    : isResumeWorkspaceActive
    ? 'resume-builder'
    : isPdfWorkspaceActive
    ? hasPdfWorkspaceFiles
      ? 'pdf-editor'
      : 'landing'
    : results !== null
    ? 'results'
    : images.length > 0
    ? 'editor'
    : 'landing';

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-200 print:bg-white print:text-black"
      data-app-state={viewState}
      data-active-tool={
        isResumeWorkspaceActive ? 'resume-builder' : isPdfWorkspaceActive ? activePdfMode : activeTool
      }
      data-theme={theme}
    >
      {/* Hidden Global Multi-File Image Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/*"
        multiple
        aria-label="Upload image files"
        className="sr-only"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            setActiveInfoPage(null);
            if (activePdfMode === 'image-to-pdf') {
              handleIngestPdfImages(e.target.files);
            } else {
              handleIngestFiles(e.target.files);
            }
          }
          e.target.value = '';
        }}
      />

      {/* Hidden Global Multi-File PDF Input */}
      <input
        ref={pdfFileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        aria-label="Upload PDF files"
        className="sr-only"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            setActiveInfoPage(null);
            handleIngestPdfFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />

      <Navbar
        activePreset={activePreset}
        onSelectPreset={handleSelectPreset}
        onLogoClick={handleLogoClick}
        showBreadcrumb={viewState === 'landing'}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main className="flex-1 flex flex-col">
        <Routes>
          {Object.entries(LEGACY_REDIRECTS).map(([from, to]) => (
            <Route key={from} path={from} element={<Navigate to={to} replace />} />
          ))}

          {PUBLIC_CANONICAL_ROUTES.map((entry) => (
            <Route
              key={entry.path}
              path={entry.path}
              element={
                <>
                  <SeoHead
                    title={entry.title}
                    description={entry.description}
                    canonicalPath={entry.path}
                  />
                  {entry.route.kind === 'page' && (
                    <InfoPages
                      pageId={entry.route.pageId}
                      onBackHome={() => {
                        setActiveInfoPage(null);
                        applyPresetConfig(getNavPresetById('image-resizer'), false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                  )}

                  {entry.route.kind === 'tool' && viewState === 'landing' && (
                    <LandingView
                      routePath={entry.path}
                      activeTool={activeTool}
                      activePdfMode={activePdfMode}
                      theme={theme}
                      headingOverride={activePreset.heading}
                      subtitleOverride={activePreset.subtitle}
                      onSelectFiles={
                        activePdfMode === 'image-to-pdf'
                          ? handleIngestPdfImages
                          : activePdfMode
                          ? handleIngestPdfFiles
                          : handleIngestFiles
                      }
                      onTriggerFilePicker={handleTriggerFilePicker}
                      uploadError={isLoadingPdf ? 'Opening PDF in browser…' : uploadError}
                    />
                  )}

                  {entry.route.kind === 'tool' && viewState === 'resume-builder' && (
                    <ResumeBuilderWorkspace />
                  )}
                </>
              }
            />
          ))}

          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        {viewState === 'pdf-editor' && activePdfMode && (
          <PdfWorkspace
            mode={activePdfMode}
            onChangeMode={handleChangePdfMode}
            sourceDocs={pdfDocs}
            pages={pdfPages}
            imageItems={pdfImageItems}
            onAddPdfs={() => pdfFileInputRef.current?.click()}
            onAddImages={() => fileInputRef.current?.click()}
            onReorderDocs={handleReorderPdfDocs}
            onRemoveDoc={handleRemovePdfDoc}
            onReorderPages={handleReorderPdfPages}
            onRotatePage={handleRotatePdfPage}
            onRotateAllPages={handleRotateAllPdfPages}
            onToggleDeletePage={handleToggleDeletePdfPage}
            onAddBlankPage={handleAddBlankPdfPage}
            onReorderImages={(from, to) =>
              setPdfImageItems((prev) => reorderArray(prev, from, to))
            }
            onRemoveImage={(id) =>
              setPdfImageItems((prev) => {
                const target = prev.find((i) => i.id === id);
                if (target) URL.revokeObjectURL(target.previewUrl);
                return prev.filter((i) => i.id !== id);
              })
            }
            onStartOver={handleResetPdfState}
          />
        )}

        {viewState === 'editor' && activeImage && (
          <div className="flex-1 flex flex-col">
            <BatchStrip
              images={images}
              activeImageId={activeImage.id}
              onSelectImage={handleSelectImage}
              onRemoveImage={handleRemoveImage}
              onAddMore={handleTriggerFilePicker}
            />

            <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex-1 flex flex-col lg:flex-row items-stretch gap-5 lg:h-[calc(100vh-156px)] lg:min-h-[600px] lg:max-h-[840px]">
              <EditorSidebar
                activeTool={activeTool}
                activeImage={activeImage}
                imageCount={images.length}
                resizeSettings={resizeSettings}
                onChangeWidthPx={handleChangeWidthPx}
                onChangeHeightPx={handleChangeHeightPx}
                onToggleAspectLock={handleToggleAspectLock}
                onChangeUnit={(unit: ResizeUnit) =>
                  setResizeSettings((prev) => ({ ...prev, unit }))
                }
                onChangeResizeMethod={(method) => {
                  setHasCustomResize(true);
                  setResizeSettings((prev) => ({ ...prev, method, presetId: '' }));
                }}
                onChangePercentage={(percentage) => {
                  setHasCustomResize(true);
                  setResizeSettings((prev) => ({ ...prev, percentage }));
                }}
                onToggleDoNotEnlarge={() =>
                  setResizeSettings((prev) => ({
                    ...prev,
                    doNotEnlarge: !prev.doNotEnlarge,
                  }))
                }
                onApplySocialPreset={handleApplySocialPreset}
                cropPreset={cropPreset}
                onSelectCropPreset={handleSelectCropPreset}
                activeCrop={activeCrop}
                onChangeCropField={handleChangeCropField}
                onResetCrop={handleResetCrop}
                onRotateLeft={() => handleRotate(270)}
                onRotateRight={() => handleRotate(90)}
                onFlipHorizontal={handleFlipHorizontal}
                onFlipVertical={handleFlipVertical}
                onResetTransform={handleResetTransform}
                exportSettings={exportSettings}
                onChangeExportSettings={(patch) =>
                  setExportSettings((prev) => ({ ...prev, ...patch }))
                }
                sampledColors={sampledColors}
                selectedColor={selectedColor}
                onSelectSampledColor={setSelectedColor}
                onClearSampledColors={() => {
                  setSampledColors([]);
                  setSelectedColor(null);
                }}
                isProcessing={isProcessing}
                onProcess={handleProcessAll}
              />

              <PreviewCanvas
                activeTool={activeTool}
                activeImage={activeImage}
                activeCrop={activeCrop}
                cropPreset={cropPreset}
                onChangeCrop={handleChangeCrop}
                onPickColor={handlePickColor}
                onResetAllEdits={handleResetAllEdits}
                estimatedOutput={estimatedOutput}
              />
            </div>
          </div>
        )}

        {viewState === 'results' && results && (
          <ResultsView
            results={results}
            onBackToEditor={handleBackToEditor}
            onStartOver={handleStartOver}
          />
        )}
      </main>

      <Footer
        onSelectPreset={handleSelectPreset}
        onSelectPage={handleSelectInfoPage}
      />
      <OfflineIndicator />
    </div>
  );
}
