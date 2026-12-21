import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Download,
  FilePlus2,
  FileText,
  Highlighter,
  MousePointer2,
  PenTool,
  Plus,
  RotateCcw,
  RotateCw,
  Square,
  Stamp,
  Trash2,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  ImageToPdfOrientation,
  ImageToPdfPageSize,
  ImageToPdfSettings,
  NormalizedPoint,
  PageNumberPosition,
  PageNumberStyle,
  PdfAnnotation,
  PdfExportResult,
  PdfImageSourceItem,
  PdfPageItem,
  PdfPageNumberSettings,
  PdfSourceDocument,
  PdfToImageFormat,
  PdfToImageSettings,
  PdfToolMode,
  PdfWatermarkSettings,
} from '../types/pdf';
import {
  convertImagesToPdf,
  downloadFilesAsZip,
  exportEditedPdf,
  exportPdfToImages,
  formatBytes,
  mergePdfDocuments,
  renderSinglePagePreview,
  splitOrExtractPdf,
  triggerSingleDownload,
} from '../utils/pdfEngine';
import {
  formatPageNumberLabel,
  formatPageRange,
  getEffectivePageDimensions,
  parsePageRange,
  reorderArray,
} from '../utils/pdfMath';
import { SignatureModal } from './SignatureModal';

interface PdfWorkspaceProps {
  mode: PdfToolMode;
  onChangeMode: (mode: PdfToolMode) => void;
  sourceDocs: PdfSourceDocument[];
  pages: PdfPageItem[];
  imageItems: PdfImageSourceItem[];
  onAddPdfs: () => void;
  onAddImages: () => void;
  onReorderDocs: (fromIndex: number, toIndex: number) => void;
  onRemoveDoc: (docId: string) => void;
  onReorderPages: (fromIndex: number, toIndex: number) => void;
  onRotatePage: (pageId: string, delta: 90 | 270) => void;
  onRotateAllPages: (delta: 90 | 270) => void;
  onToggleDeletePage: (pageId: string) => void;
  onAddBlankPage: () => void;
  onReorderImages: (fromIndex: number, toIndex: number) => void;
  onRemoveImage: (id: string) => void;
  onStartOver: () => void;
}

type EditorTool = 'select' | 'text' | 'highlight' | 'rectangle' | 'drawing' | 'signature';

const COLOR_SWATCHES = ['#0F172A', '#2563EB', '#DC2626', '#16A34A', '#FACC15'];

const DEFAULT_WATERMARK: PdfWatermarkSettings = {
  enabled: true,
  text: 'CONFIDENTIAL',
  fontSize: 54,
  opacity: 0.22,
  rotation: -45,
  color: '#2563EB',
};

const DEFAULT_PAGE_NUMBERS: PdfPageNumberSettings = {
  enabled: false,
  style: 'page-of',
  position: 'bottom-center',
  fontSize: 11,
  marginPt: 26,
  startAt: 1,
  color: '#475569',
};

function makeAnnId(): string {
  return `ann-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function PdfWorkspace({
  mode,
  onChangeMode,
  sourceDocs,
  pages,
  imageItems,
  onAddPdfs,
  onAddImages,
  onReorderDocs,
  onRemoveDoc,
  onReorderPages,
  onRotatePage,
  onRotateAllPages,
  onToggleDeletePage,
  onAddBlankPage,
  onReorderImages,
  onRemoveImage,
  onStartOver,
}: PdfWorkspaceProps) {
  const [activePageId, setActivePageId] = useState<string | null>(pages[0]?.id ?? null);
  const [editorTool, setEditorTool] = useState<EditorTool>(
    mode === 'sign-pdf' ? 'signature' : 'select'
  );
  const [annotations, setAnnotations] = useState<PdfAnnotation[]>([]);
  const [selectedAnnId, setSelectedAnnId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  // Active annotation styling defaults
  const [strokeColor, setStrokeColor] = useState('#2563EB');
  const [textColor, setTextColor] = useState('#0F172A');
  const [textSize, setTextSize] = useState(16);
  const [textBold, setTextBold] = useState(false);

  // Watermark & Page Numbers
  const [watermark, setWatermark] = useState<PdfWatermarkSettings>(DEFAULT_WATERMARK);
  const [pageNumbers, setPageNumbers] = useState<PdfPageNumberSettings>(DEFAULT_PAGE_NUMBERS);

  // Split / PDF-to-image selection
  const [selectedPageNums, setSelectedPageNums] = useState<number[]>(() =>
    pages.map((_, i) => i + 1)
  );
  const [rangeInput, setRangeInput] = useState(() =>
    pages.length > 0 ? `1-${pages.length}` : ''
  );
  const [rangeError, setRangeError] = useState<string | null>(null);
  const [splitMode, setSplitMode] = useState<'extract-single' | 'split-individual'>(
    'extract-single'
  );

  // PDF to image settings
  const [pdfToImageSettings, setPdfToImageSettings] = useState<PdfToImageSettings>({
    format: 'image/png',
    scale: 2,
    quality: 88,
  });

  // Image to PDF settings
  const [imageToPdfSettings, setImageToPdfSettings] = useState<ImageToPdfSettings>({
    pageSize: 'a4',
    orientation: 'auto',
    marginPt: 24,
  });

  // Signature modal & saved signature
  const [sigModalOpen, setSigModalOpen] = useState(false);
  const [savedSignatureUrl, setSavedSignatureUrl] = useState<string | null>(null);

  // Export results & status
  const [exportResult, setExportResult] = useState<PdfExportResult | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active page high-res preview image
  const [pagePreview, setPagePreview] = useState<{
    dataUrl: string | null;
    loading: boolean;
  }>({ dataUrl: null, loading: false });

  // Interactive drawing / dragging refs
  const stageOverlayRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    kind: 'move' | 'resize';
    annId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);
  const [draftDrawing, setDraftDrawing] = useState<NormalizedPoint[] | null>(null);

  // Sync mode-specific default tool when switching between PDF modes
  useEffect(() => {
    if (mode === 'sign-pdf') {
      setEditorTool('signature');
    } else if (mode === 'pdf-editor') {
      setEditorTool('select');
    } else if (mode === 'watermark-pdf') {
      setWatermark((prev) => (prev.enabled ? prev : { ...prev, enabled: true }));
    }
    setExportResult((prev) => {
      prev?.files.forEach((f) => URL.revokeObjectURL(f.url));
      return null;
    });
    setErrorMessage(null);
  }, [mode]);

  // Ensure active page stays valid
  useEffect(() => {
    if (pages.length === 0) {
      setActivePageId(null);
      return;
    }
    if (!activePageId || !pages.some((p) => p.id === activePageId)) {
      setActivePageId(pages[0].id);
    }
  }, [pages, activePageId]);

  // Keep split selection valid when docs change
  useEffect(() => {
    const firstDocCount = sourceDocs[0]?.pageCount ?? pages.length;
    if (firstDocCount > 0) {
      const all = Array.from({ length: firstDocCount }, (_, i) => i + 1);
      setSelectedPageNums(all);
      setRangeInput(formatPageRange(all));
      setRangeError(null);
    }
  }, [sourceDocs[0]?.id, sourceDocs[0]?.pageCount]);

  // Cleanup export blob URLs on unmount
  useEffect(() => {
    return () => {
      exportResult?.files.forEach((f) => URL.revokeObjectURL(f.url));
    };
  }, [exportResult]);

  const activePage = useMemo(
    () => pages.find((p) => p.id === activePageId) ?? pages[0] ?? null,
    [pages, activePageId]
  );

  const activePageIndex = useMemo(() => {
    if (!activePage) return 0;
    const alive = pages.filter((p) => !p.deleted);
    const idx = alive.findIndex((p) => p.id === activePage.id);
    return idx >= 0 ? idx + 1 : 1;
  }, [pages, activePage]);

  const activeAliveTotal = useMemo(
    () => Math.max(1, pages.filter((p) => !p.deleted).length),
    [pages]
  );

  const activePageDims = useMemo(() => {
    if (!activePage) return { widthPt: 612, heightPt: 792 };
    return getEffectivePageDimensions(activePage.widthPt, activePage.heightPt, activePage.rotation);
  }, [activePage]);

  // Render high-res preview for active page in interactive editor / sign / watermark views
  useEffect(() => {
    if (
      !activePage ||
      mode === 'merge-pdf' ||
      mode === 'split-pdf' ||
      mode === 'rotate-pdf' ||
      mode === 'pdf-to-image' ||
      mode === 'image-to-pdf'
    ) {
      return;
    }

    if (activePage.kind === 'blank' || !activePage.sourceDocId) {
      setPagePreview({ dataUrl: null, loading: false });
      return;
    }

    const srcDoc = sourceDocs.find((d) => d.id === activePage.sourceDocId);
    if (!srcDoc) return;

    let cancelled = false;
    setPagePreview((prev) => ({ dataUrl: prev.dataUrl, loading: true }));

    renderSinglePagePreview(srcDoc.bytes, activePage.sourcePageIndex, activePage.rotation, 1.55)
      .then((res) => {
        if (!cancelled) {
          setPagePreview({ dataUrl: res.dataUrl, loading: false });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPagePreview({ dataUrl: null, loading: false });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activePage, sourceDocs, mode]);

  const activePageAnnotations = useMemo(
    () => annotations.filter((a) => a.pageId === activePage?.id),
    [annotations, activePage]
  );

  const selectedAnnotation = useMemo(
    () => annotations.find((a) => a.id === selectedAnnId) ?? null,
    [annotations, selectedAnnId]
  );

  function getNormPoint(e: ReactPointerEvent<HTMLElement>): NormalizedPoint {
    const el = stageOverlayRef.current;
    if (!el) return { x: 0.5, y: 0.5 };
    const rect = el.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  }

  function addAnnotationOnPage(ann: PdfAnnotation) {
    setAnnotations((prev) => [...prev, ann]);
    setSelectedAnnId(ann.id);
  }

  function handlePlaceSignature(dataUrl: string) {
    setSavedSignatureUrl(dataUrl);
    if (!activePage) return;
    addAnnotationOnPage({
      id: makeAnnId(),
      pageId: activePage.id,
      type: 'signature',
      x: 0.58,
      y: 0.72,
      width: 0.3,
      height: 0.1,
      imageDataUrl: dataUrl,
      opacity: 1,
    });
    setEditorTool('select');
  }

  function handleStagePointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if (!activePage) return;
    if (e.target !== e.currentTarget) return;

    const pt = getNormPoint(e);

    if (editorTool === 'select') {
      setSelectedAnnId(null);
      return;
    }

    if (editorTool === 'text') {
      addAnnotationOnPage({
        id: makeAnnId(),
        pageId: activePage.id,
        type: 'text',
        x: Math.min(0.7, pt.x),
        y: Math.min(0.88, pt.y),
        width: 0.28,
        height: 0.06,
        text: 'Edit text',
        fontSize: textSize,
        color: textColor,
        bold: textBold,
        opacity: 1,
      });
      setEditorTool('select');
      return;
    }

    if (editorTool === 'highlight') {
      addAnnotationOnPage({
        id: makeAnnId(),
        pageId: activePage.id,
        type: 'highlight',
        x: Math.min(0.65, pt.x),
        y: Math.min(0.92, pt.y),
        width: 0.3,
        height: 0.035,
        color: '#FACC15',
        opacity: 0.38,
      });
      setEditorTool('select');
      return;
    }

    if (editorTool === 'rectangle') {
      addAnnotationOnPage({
        id: makeAnnId(),
        pageId: activePage.id,
        type: 'rectangle',
        x: Math.min(0.7, pt.x),
        y: Math.min(0.82, pt.y),
        width: 0.22,
        height: 0.12,
        color: strokeColor,
        strokeWidth: 2,
        opacity: 1,
      });
      setEditorTool('select');
      return;
    }

    if (editorTool === 'signature') {
      if (savedSignatureUrl) {
        addAnnotationOnPage({
          id: makeAnnId(),
          pageId: activePage.id,
          type: 'signature',
          x: Math.min(0.68, Math.max(0.02, pt.x - 0.14)),
          y: Math.min(0.86, Math.max(0.02, pt.y - 0.05)),
          width: 0.28,
          height: 0.09,
          imageDataUrl: savedSignatureUrl,
          opacity: 1,
        });
        setEditorTool('select');
      } else {
        setSigModalOpen(true);
      }
      return;
    }

    if (editorTool === 'drawing') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDraftDrawing([pt]);
    }
  }

  function handleStagePointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (draftDrawing) {
      const pt = getNormPoint(e);
      setDraftDrawing((prev) => (prev ? [...prev, pt] : [pt]));
      return;
    }

    const drag = dragStateRef.current;
    if (!drag || !stageOverlayRef.current) return;
    const rect = stageOverlayRef.current.getBoundingClientRect();
    const dx = (e.clientX - drag.startX) / rect.width;
    const dy = (e.clientY - drag.startY) / rect.height;

    setAnnotations((prev) =>
      prev.map((ann) => {
        if (ann.id !== drag.annId) return ann;
        if (drag.kind === 'move') {
          return {
            ...ann,
            x: Math.max(0, Math.min(1 - ann.width, drag.origX + dx)),
            y: Math.max(0, Math.min(1 - ann.height, drag.origY + dy)),
          };
        }
        return {
          ...ann,
          width: Math.max(0.05, Math.min(1 - ann.x, drag.origW + dx)),
          height: Math.max(0.02, Math.min(1 - ann.y, drag.origH + dy)),
        };
      })
    );
  }

  function handleStagePointerUp() {
    if (draftDrawing && activePage && draftDrawing.length >= 2) {
      const xs = draftDrawing.map((p) => p.x);
      const ys = draftDrawing.map((p) => p.y);
      const minX = Math.min(...xs);
      const minY = Math.min(...ys);
      const maxX = Math.max(...xs);
      const maxY = Math.max(...ys);

      addAnnotationOnPage({
        id: makeAnnId(),
        pageId: activePage.id,
        type: 'drawing',
        x: minX,
        y: minY,
        width: Math.max(0.01, maxX - minX),
        height: Math.max(0.01, maxY - minY),
        points: draftDrawing,
        color: strokeColor,
        strokeWidth: 2.5,
        opacity: 1,
      });
    }
    setDraftDrawing(null);
    dragStateRef.current = null;
  }

  function startAnnDrag(
    e: ReactPointerEvent<HTMLElement>,
    ann: PdfAnnotation,
    kind: 'move' | 'resize'
  ) {
    e.stopPropagation();
    stageOverlayRef.current?.setPointerCapture(e.pointerId);
    setSelectedAnnId(ann.id);
    dragStateRef.current = {
      kind,
      annId: ann.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: ann.x,
      origY: ann.y,
      origW: ann.width,
      origH: ann.height,
    };
  }

  function updateAnnotation(id: string, patch: Partial<PdfAnnotation>) {
    setAnnotations((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  }

  function deleteAnnotation(id: string) {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
    if (selectedAnnId === id) setSelectedAnnId(null);
  }

  function undoLastAnnotation() {
    setAnnotations((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      if (selectedAnnId === last.id) setSelectedAnnId(null);
      return prev.slice(0, -1);
    });
  }

  // Split / PDF-to-image range toggling
  const firstDoc = sourceDocs[0] ?? null;
  const firstDocPages = useMemo(
    () => (firstDoc ? pages.filter((p) => p.sourceDocId === firstDoc.id && p.kind === 'source') : []),
    [firstDoc, pages]
  );

  function togglePageNumber(num: number) {
    setSelectedPageNums((prev) => {
      const exists = prev.includes(num);
      const next = exists ? prev.filter((n) => n !== num) : [...prev, num].sort((a, b) => a - b);
      setRangeInput(formatPageRange(next));
      setRangeError(null);
      return next;
    });
  }

  function handleRangeInputChange(val: string) {
    setRangeInput(val);
    if (!firstDoc) return;
    const parsed = parsePageRange(val, firstDoc.pageCount);
    if (parsed.error) {
      setRangeError(parsed.error);
    } else {
      setRangeError(null);
      setSelectedPageNums(parsed.pages);
    }
  }

  async function handleExport() {
    setErrorMessage(null);
    setIsExporting(true);
    try {
      let res: PdfExportResult;
      if (mode === 'merge-pdf') {
        res = await mergePdfDocuments(sourceDocs);
      } else if (mode === 'split-pdf') {
        if (!firstDoc) throw new Error('Load a PDF first.');
        const parsed = parsePageRange(rangeInput, firstDoc.pageCount);
        if (parsed.error) throw new Error(parsed.error);
        res = await splitOrExtractPdf({
          sourceDoc: firstDoc,
          selectedPagesOneBased: parsed.pages,
          mode: splitMode,
        });
      } else if (mode === 'pdf-to-image') {
        if (!firstDoc) throw new Error('Load a PDF first.');
        const parsed = parsePageRange(rangeInput, firstDoc.pageCount);
        if (parsed.error) throw new Error(parsed.error);
        res = await exportPdfToImages({
          sourceDoc: firstDoc,
          selectedPagesOneBased: parsed.pages,
          settings: pdfToImageSettings,
        });
      } else if (mode === 'image-to-pdf') {
        res = await convertImagesToPdf(imageItems, imageToPdfSettings);
      } else {
        res = await exportEditedPdf({
          sourceDocs,
          pages,
          annotations,
          watermark: mode === 'watermark-pdf' || watermark.enabled && mode === 'pdf-editor' ? watermark : undefined,
          pageNumbers: mode === 'watermark-pdf' || pageNumbers.enabled ? pageNumbers : undefined,
        });
      }

      setExportResult((prev) => {
        prev?.files.forEach((f) => URL.revokeObjectURL(f.url));
        return res;
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not export PDF locally.');
    } finally {
      setIsExporting(false);
    }
  }

  // Results View
  if (exportResult) {
    const totalBytes = exportResult.files.reduce((sum, f) => sum + f.size, 0);
    return (
      <div className="max-w-[960px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div
          data-testid="pdf-results-summary"
          className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#DCFCE7] dark:bg-[#052E16] text-[#166534] dark:text-[#86EFAC] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {exportResult.title}
              </h1>
              <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
                {exportResult.subtitle} · <span className="tabular-nums font-semibold">{formatBytes(totalBytes)}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                exportResult.files.forEach((f) => URL.revokeObjectURL(f.url));
                setExportResult(null);
              }}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#334155] text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Editor</span>
            </button>
            <button
              type="button"
              onClick={onStartOver}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#334155] text-sm font-semibold text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]"
            >
              Start Over
            </button>
            {exportResult.files.length > 1 && exportResult.zipName && (
              <button
                type="button"
                onClick={() => downloadFilesAsZip(exportResult.files, exportResult.zipName!)}
                className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Archive className="w-4 h-4" />
                <span>Download All (ZIP)</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-3">
          {exportResult.files.map((file) => (
            <div
              key={file.id}
              className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {exportResult.isImageBatch ? (
                  <img
                    src={file.url}
                    alt={file.name}
                    className="w-12 h-14 object-cover rounded-lg border border-[#E2E8F0] dark:border-[#334155] bg-white shrink-0"
                  />
                ) : (
                  <div className="w-11 h-12 rounded-lg bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                    {file.pageCount
                      ? `${file.pageCount} ${file.pageCount === 1 ? 'page' : 'pages'} · `
                      : file.width && file.height
                      ? `${file.width} × ${file.height} px · `
                      : ''}
                    {formatBytes(file.size)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => triggerSingleDownload(file)}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const modeTabs: { id: PdfToolMode; label: string }[] =
    mode === 'image-to-pdf'
      ? [{ id: 'image-to-pdf', label: 'Images to PDF' }]
      : [
          { id: 'pdf-editor', label: 'Edit & Annotate' },
          { id: 'sign-pdf', label: 'Sign' },
          { id: 'watermark-pdf', label: 'Watermark & Numbers' },
          { id: 'rotate-pdf', label: 'Organize & Rotate' },
          { id: 'merge-pdf', label: 'Merge' },
          { id: 'split-pdf', label: 'Split / Extract' },
          { id: 'pdf-to-image', label: 'PDF to Images' },
        ];

  return (
    <div className="flex-1 flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]" data-testid="pdf-workspace">
      {/* Top PDF Mode Switcher & File Actions Strip */}
      <div className="bg-white dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#1E293B]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {modeTabs.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeMode(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {mode === 'image-to-pdf' ? (
              <button
                type="button"
                onClick={onAddImages}
                className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Images</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onAddPdfs}
                className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add PDFs</span>
              </button>
            )}
            <button
              type="button"
              onClick={onStartOver}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              Clear All
            </button>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <p
            role="alert"
            className="px-4 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-sm text-red-700 dark:text-red-300 font-medium"
          >
            {errorMessage}
          </p>
        </div>
      )}

      {/* === MERGE PDF VIEW === */}
      {mode === 'merge-pdf' && (
        <div className="max-w-[960px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Merge PDF Documents
              </h1>
              <p className="text-sm text-[#475569] dark:text-[#94A3B8] tabular-nums">
                {sourceDocs.length} {sourceDocs.length === 1 ? 'file' : 'files'} ·{' '}
                {sourceDocs.reduce((s, d) => s + d.pageCount, 0)} total pages
              </p>
            </div>
            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting || sourceDocs.length === 0}
              className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'Merging…' : 'Merge & Download PDF'}</span>
            </button>
          </div>

          <div className="space-y-3">
            {sourceDocs.map((doc, idx) => (
              <div
                key={doc.id}
                className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA] text-xs font-bold flex items-center justify-center tabular-nums shrink-0">
                    {idx + 1}
                  </span>
                  {doc.thumbnailUrl ? (
                    <img
                      src={doc.thumbnailUrl}
                      alt={`${doc.name} preview`}
                      className="w-11 h-14 object-cover rounded border border-[#E2E8F0] dark:border-[#334155] bg-white shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-14 rounded bg-[#F1F5F9] dark:bg-[#1E293B] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-[#64748B]" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                      {doc.name}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                      {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(doc.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onReorderDocs(idx, idx - 1)}
                    aria-label={`Move ${doc.name} up`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sourceDocs.length - 1}
                    onClick={() => onReorderDocs(idx, idx + 1)}
                    aria-label={`Move ${doc.name} down`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveDoc(doc.id)}
                    aria-label={`Remove ${doc.name}`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={onAddPdfs}
              className="w-full py-4 rounded-xl border-2 border-dashed border-[#CBD5E1] dark:border-[#334155] hover:border-[#2563EB] dark:hover:border-[#3B82F6] text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#2563EB] dark:hover:text-[#60A5FA] flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add another PDF document</span>
            </button>
          </div>
        </div>
      )}

      {/* === ROTATE & ORGANIZE PDF VIEW === */}
      {mode === 'rotate-pdf' && (
        <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5 flex-1">
          <div className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onRotateAllPages(270)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rotate All Left</span>
              </button>
              <button
                type="button"
                onClick={() => onRotateAllPages(90)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] inline-flex items-center gap-1.5"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Rotate All Right</span>
              </button>
              <button
                type="button"
                onClick={onAddBlankPage}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] inline-flex items-center gap-1.5"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Add Blank Page</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting || pages.every((p) => p.deleted)}
              className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'Saving…' : 'Export Organized PDF'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {pages.map((page, idx) => (
              <div
                key={page.id}
                className={`rounded-xl bg-white dark:bg-[#111827] border p-3 flex flex-col gap-2.5 transition-opacity ${
                  page.deleted
                    ? 'border-red-300 dark:border-red-900 opacity-55'
                    : 'border-[#E2E8F0] dark:border-[#243247]'
                }`}
              >
                <div className="aspect-[3/4] rounded-lg bg-[#F1F5F9] dark:bg-[#0B1120] overflow-hidden flex items-center justify-center border border-[#E2E8F0]/70 dark:border-[#1E293B]">
                  {page.thumbnailUrl ? (
                    <img
                      src={page.thumbnailUrl}
                      alt={page.label}
                      className="max-w-full max-h-full object-contain transition-transform duration-200"
                      style={{ transform: `rotate(${page.rotation}deg)` }}
                    />
                  ) : (
                    <span className="text-xs text-[#64748B]">Blank Page</span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                    {idx + 1}. {page.kind === 'blank' ? 'Blank' : page.label}
                  </span>
                  {page.rotation !== 0 && (
                    <span className="text-[#2563EB] dark:text-[#60A5FA] tabular-nums font-medium">
                      {page.rotation}°
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-5 gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onReorderPages(idx, idx - 1)}
                    aria-label={`Move page ${idx + 1} left`}
                    className="h-7 rounded border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] disabled:opacity-30 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === pages.length - 1}
                    onClick={() => onReorderPages(idx, idx + 1)}
                    aria-label={`Move page ${idx + 1} right`}
                    className="h-7 rounded border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] disabled:opacity-30 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRotatePage(page.id, 270)}
                    aria-label={`Rotate page ${idx + 1} left`}
                    className="h-7 rounded border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRotatePage(page.id, 90)}
                    aria-label={`Rotate page ${idx + 1} right`}
                    className="h-7 rounded border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleDeletePage(page.id)}
                    aria-label={page.deleted ? `Restore page ${idx + 1}` : `Delete page ${idx + 1}`}
                    className={`h-7 rounded border flex items-center justify-center ${
                      page.deleted
                        ? 'border-[#16A34A] text-[#16A34A] hover:bg-green-50 dark:hover:bg-green-950/30'
                        : 'border-[#E2E8F0] dark:border-[#334155] text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30'
                    }`}
                  >
                    {page.deleted ? <Undo2 className="w-3.5 h-3.5" /> : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === SPLIT / EXTRACT & PDF TO IMAGES VIEW === */}
      {(mode === 'split-pdf' || mode === 'pdf-to-image') && firstDoc && (
        <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col lg:flex-row gap-6 items-start">
          {/* Left Settings Sidebar */}
          <aside className="w-full lg:w-[320px] shrink-0 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] p-5 space-y-5">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {mode === 'split-pdf' ? 'Split & Extract Settings' : 'PDF to Image Settings'}
              </h2>
              <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                {firstDoc.name} · {firstDoc.pageCount} pages
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="pdf-page-range"
                className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
              >
                Pages to include
              </label>
              <input
                id="pdf-page-range"
                type="text"
                value={rangeInput}
                onChange={(e) => handleRangeInputChange(e.target.value)}
                placeholder="e.g. 1-3, 5"
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-sm text-[#0F172A] dark:text-[#F8FAFC] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              />
              {rangeError && (
                <p className="text-xs text-red-600 dark:text-red-400 font-medium">{rangeError}</p>
              )}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  {
                    label: 'All',
                    action: () => Array.from({ length: firstDoc.pageCount }, (_, i) => i + 1),
                  },
                  {
                    label: 'Odd',
                    action: () =>
                      Array.from({ length: firstDoc.pageCount }, (_, i) => i + 1).filter(
                        (n) => n % 2 === 1
                      ),
                  },
                  {
                    label: 'Even',
                    action: () =>
                      Array.from({ length: firstDoc.pageCount }, (_, i) => i + 1).filter(
                        (n) => n % 2 === 0
                      ),
                  },
                  { label: 'Clear', action: () => [] },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => {
                      const next = btn.action();
                      setSelectedPageNums(next);
                      setRangeInput(formatPageRange(next));
                      setRangeError(next.length === 0 ? 'Select at least one page.' : null);
                    }}
                    className="px-2.5 py-1 rounded-md text-xs font-semibold border border-[#E2E8F0] dark:border-[#334155] text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {mode === 'split-pdf' ? (
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                  Output mode
                </span>
                <div className="space-y-2">
                  {[
                    {
                      id: 'extract-single' as const,
                      title: 'One combined PDF',
                      desc: 'Merge selected pages into a single new file.',
                    },
                    {
                      id: 'split-individual' as const,
                      title: 'Separate PDFs (ZIP)',
                      desc: 'Save each selected page as its own PDF file.',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSplitMode(opt.id)}
                      className={`w-full text-left p-3 rounded-xl border transition-colors ${
                        splitMode === opt.id
                          ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#1E3A8A]/30'
                          : 'border-[#E2E8F0] dark:border-[#334155] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        {opt.title}
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                        {opt.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="pdf2img-format"
                    className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
                  >
                    Image format
                  </label>
                  <select
                    id="pdf2img-format"
                    value={pdfToImageSettings.format}
                    onChange={(e) =>
                      setPdfToImageSettings((s) => ({
                        ...s,
                        format: e.target.value as PdfToImageFormat,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    <option value="image/png">PNG (Lossless)</option>
                    <option value="image/jpeg">JPG (Compact)</option>
                    <option value="image/webp">WebP (Modern)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="pdf2img-scale"
                    className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
                  >
                    Resolution scale
                  </label>
                  <select
                    id="pdf2img-scale"
                    value={pdfToImageSettings.scale}
                    onChange={(e) =>
                      setPdfToImageSettings((s) => ({
                        ...s,
                        scale: Number(e.target.value) as 1 | 1.5 | 2 | 3,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                  >
                    <option value={1}>1× (72 DPI — Fast)</option>
                    <option value={1.5}>1.5× (108 DPI)</option>
                    <option value={2}>2× (144 DPI — Sharp)</option>
                    <option value={3}>3× (216 DPI — High Detail)</option>
                  </select>
                </div>

                {pdfToImageSettings.format !== 'image/png' && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                      <label htmlFor="pdf2img-quality">Quality</label>
                      <span className="tabular-nums">{pdfToImageSettings.quality}%</span>
                    </div>
                    <input
                      id="pdf2img-quality"
                      type="range"
                      min={25}
                      max={100}
                      value={pdfToImageSettings.quality}
                      onChange={(e) =>
                        setPdfToImageSettings((s) => ({
                          ...s,
                          quality: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#2563EB]"
                    />
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting || selectedPageNums.length === 0 || Boolean(rangeError)}
              className="w-full py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>
                {isExporting
                  ? 'Processing…'
                  : mode === 'split-pdf'
                  ? `Export ${selectedPageNums.length} Page${selectedPageNums.length === 1 ? '' : 's'}`
                  : `Convert ${selectedPageNums.length} Page${selectedPageNums.length === 1 ? '' : 's'}`}
              </span>
            </button>
          </aside>

          {/* Right Page Selection Grid */}
          <div className="flex-1 w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {firstDocPages.map((page, idx) => {
              const pageNum = idx + 1;
              const selected = selectedPageNums.includes(pageNum);
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => togglePageNumber(pageNum)}
                  className={`text-left rounded-xl p-2.5 border-2 transition-all bg-white dark:bg-[#111827] ${
                    selected
                      ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20'
                      : 'border-[#E2E8F0] dark:border-[#243247] opacity-65 hover:opacity-100'
                  }`}
                >
                  <div className="aspect-[3/4] rounded-lg bg-[#F1F5F9] dark:bg-[#0B1120] overflow-hidden flex items-center justify-center">
                    {page.thumbnailUrl ? (
                      <img
                        src={page.thumbnailUrl}
                        alt={`Page ${pageNum}`}
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-[#64748B]">Page {pageNum}</span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
                      Page {pageNum}
                    </span>
                    <span
                      className={
                        selected
                          ? 'text-[#2563EB] dark:text-[#60A5FA]'
                          : 'text-[#94A3B8]'
                      }
                    >
                      {selected ? 'Selected' : 'Skip'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* === IMAGES TO PDF VIEW === */}
      {mode === 'image-to-pdf' && (
        <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col lg:flex-row gap-6 items-start">
          <aside className="w-full lg:w-[320px] shrink-0 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] p-5 space-y-4">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              PDF Page Settings
            </h2>

            <div className="space-y-1.5">
              <label
                htmlFor="img2pdf-size"
                className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
              >
                Page size
              </label>
              <select
                id="img2pdf-size"
                value={imageToPdfSettings.pageSize}
                onChange={(e) =>
                  setImageToPdfSettings((s) => ({
                    ...s,
                    pageSize: e.target.value as ImageToPdfPageSize,
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-sm text-[#0F172A] dark:text-[#F8FAFC]"
              >
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="letter">US Letter (8.5 × 11 in)</option>
                <option value="fit">Fit to Image</option>
              </select>
            </div>

            {imageToPdfSettings.pageSize !== 'fit' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="img2pdf-orient"
                  className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
                >
                  Orientation
                </label>
                <select
                  id="img2pdf-orient"
                  value={imageToPdfSettings.orientation}
                  onChange={(e) =>
                    setImageToPdfSettings((s) => ({
                      ...s,
                      orientation: e.target.value as ImageToPdfOrientation,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  <option value="auto">Auto (match image)</option>
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]">
                <label htmlFor="img2pdf-margin">Margin</label>
                <span className="tabular-nums">{imageToPdfSettings.marginPt} pt</span>
              </div>
              <input
                id="img2pdf-margin"
                type="range"
                min={0}
                max={72}
                step={6}
                value={imageToPdfSettings.marginPt}
                onChange={(e) =>
                  setImageToPdfSettings((s) => ({
                    ...s,
                    marginPt: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#2563EB]"
              />
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting || imageItems.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'Building PDF…' : `Create PDF (${imageItems.length})`}</span>
            </button>
          </aside>

          <div className="flex-1 w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {imageItems.map((img, idx) => (
              <div
                key={img.id}
                className="rounded-xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] p-3 space-y-2.5"
              >
                <div className="aspect-[3/4] rounded-lg bg-[#F1F5F9] dark:bg-[#0B1120] overflow-hidden flex items-center justify-center p-2">
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    className="max-w-full max-h-full object-contain rounded"
                  />
                </div>
                <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                  {idx + 1}. {img.name}
                </p>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onReorderImages(idx, idx - 1)}
                    aria-label={`Move ${img.name} left`}
                    className="h-7 rounded border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center disabled:opacity-30"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === imageItems.length - 1}
                    onClick={() => onReorderImages(idx, idx + 1)}
                    aria-label={`Move ${img.name} right`}
                    className="h-7 rounded border border-[#E2E8F0] dark:border-[#334155] flex items-center justify-center disabled:opacity-30"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveImage(img.id)}
                    aria-label={`Remove ${img.name}`}
                    className="h-7 rounded border border-[#E2E8F0] dark:border-[#334155] text-[#64748B] hover:text-[#DC2626] flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === INTERACTIVE PDF EDITOR / SIGN / WATERMARK WORKBENCH === */}
      {(mode === 'pdf-editor' || mode === 'sign-pdf' || mode === 'watermark-pdf') && activePage && (
        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row gap-4 lg:h-[calc(100vh-140px)] lg:min-h-[560px] lg:max-h-[820px]">
          {/* Left Tool Controls Sidebar */}
          <aside className="w-full lg:w-[290px] shrink-0 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] p-4 flex flex-col gap-4 lg:overflow-y-auto">
            {mode !== 'watermark-pdf' && (
              <div className="space-y-3">
                <h2 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-wide">
                  Annotation Tools
                </h2>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'select' as const, label: 'Select', icon: MousePointer2 },
                    { id: 'text' as const, label: 'Text', icon: Type },
                    { id: 'highlight' as const, label: 'Highlight', icon: Highlighter },
                    { id: 'rectangle' as const, label: 'Shape', icon: Square },
                    { id: 'drawing' as const, label: 'Draw', icon: PenTool },
                    { id: 'signature' as const, label: 'Sign', icon: Stamp },
                  ].map((tool) => {
                    const Icon = tool.icon;
                    const active = editorTool === tool.id;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => {
                          if (tool.id === 'signature' && !savedSignatureUrl) {
                            setSigModalOpen(true);
                          }
                          setEditorTool(tool.id);
                        }}
                        className={`py-2.5 px-2 rounded-lg border text-[11px] font-semibold flex flex-col items-center gap-1 transition-colors ${
                          active
                            ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA]'
                            : 'border-[#E2E8F0] dark:border-[#243247] text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{tool.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Color swatches for drawing/shapes/text */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                    Color
                  </span>
                  <div className="flex items-center gap-1.5">
                    {COLOR_SWATCHES.map((swatch) => (
                      <button
                        key={swatch}
                        type="button"
                        aria-label={`Set color ${swatch}`}
                        onClick={() => {
                          setStrokeColor(swatch);
                          setTextColor(swatch);
                          if (selectedAnnotation) {
                            updateAnnotation(selectedAnnotation.id, { color: swatch });
                          }
                        }}
                        className={`w-6 h-6 rounded-full border-2 transition-transform ${
                          (editorTool === 'text' ? textColor : strokeColor) === swatch
                            ? 'ring-2 ring-[#2563EB] ring-offset-2 dark:ring-offset-[#111827] border-white scale-105'
                            : swatch === '#0F172A'
                            ? 'border-[#64748B] dark:border-[#94A3B8]/80'
                            : 'border-[#CBD5E1] dark:border-[#475569]'
                        }`}
                        style={{ backgroundColor: swatch }}
                      />
                    ))}
                  </div>
                </div>

                {/* Signature action shortcut */}
                {(mode === 'sign-pdf' || editorTool === 'signature' || savedSignatureUrl) && (
                  <button
                    type="button"
                    onClick={() => setSigModalOpen(true)}
                    className="w-full py-2 px-3 rounded-lg border border-[#2563EB] text-[#2563EB] dark:text-[#60A5FA] hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/30 text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Stamp className="w-3.5 h-3.5" />
                    <span>{savedSignatureUrl ? 'Update / Add Signature' : 'Create Signature'}</span>
                  </button>
                )}

                {selectedAnnotation && (
                  <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                        Selected Item
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteAnnotation(selectedAnnotation.id)}
                        className="text-xs font-semibold text-[#DC2626] hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    {selectedAnnotation.type === 'text' && (
                      <>
                        <textarea
                          rows={2}
                          value={selectedAnnotation.text ?? ''}
                          onChange={(e) =>
                            updateAnnotation(selectedAnnotation.id, { text: e.target.value })
                          }
                          aria-label="Edit annotation text"
                          className="w-full px-2.5 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-xs text-[#0F172A] dark:text-[#F8FAFC]"
                        />
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                            Size
                          </label>
                          <input
                            type="number"
                            min={8}
                            max={72}
                            value={selectedAnnotation.fontSize ?? 16}
                            onChange={(e) => {
                              const next = Math.max(8, Math.min(72, Number(e.target.value) || 16));
                              setTextSize(next);
                              updateAnnotation(selectedAnnotation.id, { fontSize: next });
                            }}
                            className="w-16 px-2 py-1 rounded border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-xs tabular-nums"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = !selectedAnnotation.bold;
                              setTextBold(next);
                              updateAnnotation(selectedAnnotation.id, { bold: next });
                            }}
                            className={`px-2.5 py-1 rounded border text-xs font-bold ${
                              selectedAnnotation.bold
                                ? 'border-[#2563EB] bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA]'
                                : 'border-[#CBD5E1] dark:border-[#334155] text-[#475569] dark:text-[#CBD5E1]'
                            }`}
                          >
                            B
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {annotations.length > 0 && (
                  <button
                    type="button"
                    onClick={undoLastAnnotation}
                    className="w-full py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] inline-flex items-center justify-center gap-1.5"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Undo Last ({annotations.length})</span>
                  </button>
                )}
              </div>
            )}

            {/* Watermark & Page Numbers Panel */}
            {mode === 'watermark-pdf' && (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      Watermark Overlay
                    </span>
                    <input
                      type="checkbox"
                      checked={watermark.enabled}
                      onChange={(e) =>
                        setWatermark((w) => ({ ...w, enabled: e.target.checked }))
                      }
                      className="accent-[#2563EB] w-4 h-4"
                    />
                  </label>
                  {watermark.enabled && (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={watermark.text}
                        onChange={(e) => setWatermark((w) => ({ ...w, text: e.target.value }))}
                        placeholder="Watermark text"
                        aria-label="Watermark text"
                        className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-sm text-[#0F172A] dark:text-[#F8FAFC]"
                      />
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                          <span>Opacity</span>
                          <span className="tabular-nums">{Math.round(watermark.opacity * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0.05}
                          max={0.85}
                          step={0.05}
                          value={watermark.opacity}
                          onChange={(e) =>
                            setWatermark((w) => ({ ...w, opacity: Number(e.target.value) }))
                          }
                          className="w-full accent-[#2563EB]"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                          <span>Font Size</span>
                          <span className="tabular-nums">{watermark.fontSize} pt</span>
                        </div>
                        <input
                          type="range"
                          min={18}
                          max={110}
                          value={watermark.fontSize}
                          onChange={(e) =>
                            setWatermark((w) => ({ ...w, fontSize: Number(e.target.value) }))
                          }
                          className="w-full accent-[#2563EB]"
                        />
                      </div>
                      <div className="flex items-center gap-1.5">
                        {COLOR_SWATCHES.slice(0, 4).map((swatch) => (
                          <button
                            key={swatch}
                            type="button"
                            onClick={() => setWatermark((w) => ({ ...w, color: swatch }))}
                            aria-label={`Watermark color ${swatch}`}
                            className={`w-6 h-6 rounded-full border-2 transition-transform ${
                              watermark.color === swatch
                                ? 'ring-2 ring-[#2563EB] ring-offset-2 dark:ring-offset-[#111827] border-white scale-105'
                                : swatch === '#0F172A'
                                ? 'border-[#64748B] dark:border-[#94A3B8]/80'
                                : 'border-[#CBD5E1] dark:border-[#475569]'
                            }`}
                            style={{ backgroundColor: swatch }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-2.5">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      Page Numbers
                    </span>
                    <input
                      type="checkbox"
                      checked={pageNumbers.enabled}
                      onChange={(e) =>
                        setPageNumbers((p) => ({ ...p, enabled: e.target.checked }))
                      }
                      className="accent-[#2563EB] w-4 h-4"
                    />
                  </label>
                  {pageNumbers.enabled && (
                    <div className="space-y-2.5">
                      <select
                        value={pageNumbers.style}
                        onChange={(e) =>
                          setPageNumbers((p) => ({
                            ...p,
                            style: e.target.value as PageNumberStyle,
                          }))
                        }
                        aria-label="Page number format"
                        className="w-full px-2.5 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-xs text-[#0F172A] dark:text-[#F8FAFC]"
                      >
                        <option value="numeric">1, 2, 3</option>
                        <option value="slash">1 / N</option>
                        <option value="page-of">Page 1 of N</option>
                      </select>
                      <select
                        value={pageNumbers.position}
                        onChange={(e) =>
                          setPageNumbers((p) => ({
                            ...p,
                            position: e.target.value as PageNumberPosition,
                          }))
                        }
                        aria-label="Page number position"
                        className="w-full px-2.5 py-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-xs text-[#0F172A] dark:text-[#F8FAFC]"
                      >
                        <option value="bottom-center">Bottom Center</option>
                        <option value="bottom-right">Bottom Right</option>
                        <option value="bottom-left">Bottom Left</option>
                        <option value="top-center">Top Center</option>
                        <option value="top-right">Top Right</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Quick Page Rotate & Add Blank */}
            <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] space-y-2">
              <span className="block text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Active Page
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onRotatePage(activePage.id, 270)}
                  aria-label="Rotate active page left"
                  title="Rotate left 90°"
                  className="py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center justify-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRotatePage(activePage.id, 90)}
                  aria-label="Rotate active page right"
                  title="Rotate right 90°"
                  className="py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center justify-center gap-1"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>90°</span>
                </button>
                <button
                  type="button"
                  onClick={onAddBlankPage}
                  aria-label="Add blank page"
                  title="Append blank page"
                  className="py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] flex items-center justify-center gap-1"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  <span>Blank</span>
                </button>
              </div>
            </div>

            <div className="mt-auto pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B]">
              <button
                type="button"
                onClick={handleExport}
                disabled={isExporting || pages.every((p) => p.deleted)}
                data-testid="pdf-export-button"
                className="w-full py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>{isExporting ? 'Exporting PDF…' : 'Export Edited PDF'}</span>
              </button>
            </div>
          </aside>

          {/* Center Interactive PDF Page Stage */}
          <div className="flex-1 min-w-0 min-h-[480px] rounded-2xl bg-[#E2E8F0]/60 dark:bg-[#080E1A] border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col overflow-hidden">
            {/* Stage toolbar */}
            <div className="px-4 py-2.5 bg-white dark:bg-[#111827] border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-3">
              <div className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] tabular-nums">
                Page {activePageIndex} of {activeAliveTotal} · {Math.round(activePageDims.widthPt)} ×{' '}
                {Math.round(activePageDims.heightPt)} pt
                {editorTool !== 'select' && mode !== 'watermark-pdf' && (
                  <span className="ml-2 text-[#2563EB] dark:text-[#60A5FA]">
                    · Click on page to place {editorTool}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
                  aria-label="Zoom out"
                  className="w-7 h-7 rounded-md flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] w-11 text-center tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))}
                  aria-label="Zoom in"
                  className="w-7 h-7 rounded-md flex items-center justify-center text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Scrollable Canvas */}
            <div className="flex-1 overflow-auto p-6 flex items-start justify-center min-h-[500px]">
              <div
                ref={stageOverlayRef}
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={handleStagePointerUp}
                onPointerCancel={handleStagePointerUp}
                className={`relative bg-white shadow-xl select-none touch-none ${
                  editorTool === 'drawing'
                    ? 'cursor-crosshair'
                    : editorTool === 'text'
                    ? 'cursor-text'
                    : editorTool !== 'select'
                    ? 'cursor-crosshair'
                    : 'cursor-default'
                }`}
                style={{
                  width: `${Math.round(620 * zoom)}px`,
                  aspectRatio: `${activePageDims.widthPt} / ${activePageDims.heightPt}`,
                }}
              >
                {pagePreview.dataUrl ? (
                  <img
                    src={pagePreview.dataUrl}
                    alt={`PDF ${activePage.label}`}
                    draggable={false}
                    className="w-full h-full object-contain pointer-events-none block"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-[#94A3B8] pointer-events-none">
                    {pagePreview.loading ? 'Rendering page…' : 'Blank Page'}
                  </div>
                )}

                {/* Freehand SVG Layer */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                >
                  {activePageAnnotations
                    .filter((a) => a.type === 'drawing' && a.points && a.points.length >= 2)
                    .map((ann) => (
                      <polyline
                        key={ann.id}
                        fill="none"
                        stroke={ann.color ?? '#2563EB'}
                        strokeWidth={Math.max(0.35, (ann.strokeWidth ?? 2.5) * 0.25)}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={ann.points!.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
                      />
                    ))}
                  {draftDrawing && draftDrawing.length >= 2 && (
                    <polyline
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={0.65}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={draftDrawing.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
                    />
                  )}
                </svg>

                {/* Live Watermark Preview */}
                {mode === 'watermark-pdf' && watermark.enabled && watermark.text.trim() && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
                    <span
                      className="font-bold whitespace-nowrap select-none"
                      style={{
                        color: watermark.color,
                        opacity: watermark.opacity,
                        fontSize: `${Math.round(watermark.fontSize * zoom)}px`,
                        transform: `rotate(${-watermark.rotation}deg)`,
                      }}
                    >
                      {watermark.text}
                    </span>
                  </div>
                )}

                {/* Live Page Number Preview */}
                {mode === 'watermark-pdf' && pageNumbers.enabled && (
                  <div
                    className="pointer-events-none absolute inset-0 flex p-5"
                    style={{
                      alignItems: pageNumbers.position.startsWith('top') ? 'flex-start' : 'flex-end',
                      justifyContent: pageNumbers.position.endsWith('left')
                        ? 'flex-start'
                        : pageNumbers.position.endsWith('right')
                        ? 'flex-end'
                        : 'center',
                    }}
                  >
                    <span
                      className="font-sans"
                      style={{
                        color: pageNumbers.color,
                        fontSize: `${Math.max(10, Math.round(pageNumbers.fontSize * zoom))}px`,
                      }}
                    >
                      {formatPageNumberLabel(
                        pageNumbers.style,
                        activePageIndex - 1 + pageNumbers.startAt,
                        activeAliveTotal - 1 + pageNumbers.startAt
                      )}
                    </span>
                  </div>
                )}

                {/* Draggable / Resizable Annotation Boxes */}
                {activePageAnnotations
                  .filter((a) => a.type !== 'drawing')
                  .map((ann) => {
                    const isSelected = selectedAnnId === ann.id;
                    return (
                      <div
                        key={ann.id}
                        onPointerDown={(e) => startAnnDrag(e, ann, 'move')}
                        style={{
                          left: `${ann.x * 100}%`,
                          top: `${ann.y * 100}%`,
                          width: `${ann.width * 100}%`,
                          height: `${ann.height * 100}%`,
                          backgroundColor:
                            ann.type === 'highlight'
                              ? ann.color ?? '#FACC15'
                              : undefined,
                          opacity: ann.type === 'highlight' ? ann.opacity ?? 0.38 : 1,
                          border:
                            ann.type === 'rectangle'
                              ? `2px solid ${ann.color ?? '#2563EB'}`
                              : isSelected
                              ? '1.5px dashed #2563EB'
                              : '1px solid transparent',
                        }}
                        className="absolute cursor-move group"
                      >
                        {ann.type === 'text' && (
                          <div
                            className="w-full h-full leading-tight overflow-hidden whitespace-pre-wrap"
                            style={{
                              color: ann.color ?? '#0F172A',
                              fontSize: `${Math.max(9, Math.round((ann.fontSize ?? 16) * zoom))}px`,
                              fontWeight: ann.bold ? 700 : 400,
                            }}
                          >
                            {ann.text}
                          </div>
                        )}

                        {ann.type === 'signature' && ann.imageDataUrl && (
                          <img
                            src={ann.imageDataUrl}
                            alt="Signature"
                            draggable={false}
                            className="w-full h-full object-contain pointer-events-none"
                          />
                        )}

                        {isSelected && (
                          <div
                            onPointerDown={(e) => startAnnDrag(e, ann, 'resize')}
                            title="Drag to resize"
                            className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-sm bg-[#2563EB] border border-white cursor-se-resize"
                          />
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Right Page Thumbnail Rail */}
          <aside className="w-full lg:w-[144px] shrink-0 rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] p-3 flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-y-auto">
            {pages.map((p, idx) => {
              const isCurrent = p.id === activePage.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePageId(p.id);
                    setSelectedAnnId(null);
                  }}
                  className={`shrink-0 w-[96px] lg:w-full rounded-xl p-1.5 border-2 transition-colors ${
                    isCurrent
                      ? 'border-[#2563EB] bg-[#EFF6FF]/60 dark:bg-[#1E3A8A]/25'
                      : 'border-[#E2E8F0] dark:border-[#243247] hover:border-[#94A3B8]'
                  } ${p.deleted ? 'opacity-45' : ''}`}
                >
                  <div className="aspect-[3/4] rounded-md bg-[#F1F5F9] dark:bg-[#0B1120] overflow-hidden flex items-center justify-center">
                    {p.thumbnailUrl ? (
                      <img
                        src={p.thumbnailUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        className="max-w-full max-h-full object-contain"
                        style={{ transform: `rotate(${p.rotation}deg)` }}
                      />
                    ) : (
                      <span className="text-[10px] text-[#64748B]">Blank</span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] font-semibold text-[#475569] dark:text-[#CBD5E1] text-center tabular-nums">
                    {idx + 1}
                  </p>
                </button>
              );
            })}
          </aside>
        </div>
      )}

      <SignatureModal
        open={sigModalOpen}
        onClose={() => setSigModalOpen(false)}
        onConfirm={handlePlaceSignature}
      />
    </div>
  );
}

// Keep lint clean if reorderArray is referenced elsewhere or future drag-drop
void reorderArray;
