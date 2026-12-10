import { useState } from 'react';
import {
  Archive,
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { ProcessedImageResult } from '../types/editor';
import { computeSavingsPercent, formatBytes } from '../utils/imageMath';
import { downloadBatchAsZip, downloadBlob } from '../utils/imageProcessor';
import { Tilt3DCard } from './Tilt3DCard';

interface ResultsViewProps {
  results: ProcessedImageResult[];
  onBackToEditor: () => void;
  onStartOver: () => void;
}

export function ResultsView({
  results,
  onBackToEditor,
  onStartOver,
}: ResultsViewProps) {
  const [isZipping, setIsZipping] = useState(false);

  const totalOriginalBytes = results.reduce((acc, r) => acc + r.originalSize, 0);
  const totalOutputBytes = results.reduce((acc, r) => acc + r.outputSize, 0);
  const totalSavingsPct = computeSavingsPercent(totalOriginalBytes, totalOutputBytes);

  async function handleDownloadAllZip() {
    if (results.length < 2 || isZipping) return;
    setIsZipping(true);
    try {
      await downloadBatchAsZip(results, 'imageresizer-batch.zip');
    } finally {
      setIsZipping(false);
    }
  }

  return (
    <section
      aria-label="Processed download results"
      data-testid="results-view"
      className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 scene-3d-stage"
    >
      {/* Summary Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 14, rotateX: 6 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_12px_28px_-18px_rgba(15,23,42,0.12)] dark:shadow-[0_18px_36px_-18px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#DCFCE7] dark:bg-[#052E16] text-[#166534] dark:text-[#86EFAC] border border-transparent dark:border-[#166534]/50 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {results.length === 1 ? 'Your image is ready!' : 'Your images are ready!'}
            </h1>
            <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8] tabular-nums">
              {results.length} {results.length === 1 ? 'file' : 'files'} processed locally ·{' '}
              <span className="font-mono whitespace-nowrap">{formatBytes(totalOriginalBytes)}</span> →{' '}
              <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F8FAFC] whitespace-nowrap">
                {formatBytes(totalOutputBytes)}
              </span>
              {totalSavingsPct > 0 && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full bg-[#DCFCE7] dark:bg-[#052E16] text-[#166534] dark:text-[#86EFAC] text-xs font-semibold">
                  -{totalSavingsPct}% smaller overall
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBackToEditor}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:bg-[#F8FAFC] dark:hover:bg-[#273549] text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Editor</span>
          </button>

          <button
            type="button"
            onClick={onStartOver}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#0F172A] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] text-sm font-semibold text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Start Over</span>
          </button>
        </div>
      </motion.div>

      {/* Prominent Batch ZIP Download CTA when 2+ files */}
      {results.length >= 2 && (
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={handleDownloadAllZip}
            disabled={isZipping}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#93C5FD] dark:disabled:bg-[#1E3A8A] text-white font-semibold text-sm shadow-xs transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B1120] focus-visible:ring-[#2563EB]"
          >
            {isZipping ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Archive className="w-4 h-4" />
            )}
            <span>
              {isZipping
                ? 'Packaging ZIP Archive...'
                : `Download All as ZIP (${results.length} files)`}
            </span>
          </button>
        </div>
      )}

      {/* Results Cards List */}
      <div className="mt-6 space-y-3" data-testid="results-list">
        {results.map((item, idx) => {
          const savings = computeSavingsPercent(item.originalSize, item.outputSize);
          const formatLabel = item.outputMimeType.replace('image/', '').toUpperCase().replace('JPEG', 'JPG');
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16, rotateX: 7 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{
                duration: 0.34,
                delay: Math.min(idx * 0.05, 0.3),
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <Tilt3DCard maxTilt={3.5} liftPx={2} className="rounded-xl">
                <article className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="depth-layer-sm w-16 h-16 rounded-lg overflow-hidden border border-[#E2E8F0] dark:border-[#243247] checkerboard-bg shrink-0 flex items-center justify-center">
                      <img
                        src={item.previewUrl}
                        alt={item.outputName}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <h2
                        className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate"
                        title={item.outputName}
                      >
                        {item.outputName}
                      </h2>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
                        <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                          {item.outputWidth} × {item.outputHeight} px
                        </span>
                        <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">·</span>
                        <span className="font-mono">{formatLabel}</span>
                        <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#334155]">·</span>
                        <span className="font-mono font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                          {formatBytes(item.outputSize)}
                        </span>
                        <span className="text-[#64748B] dark:text-[#94A3B8]">
                          (was {formatBytes(item.originalSize)})
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        {savings > 0 ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#DCFCE7] dark:bg-[#052E16] text-[#166534] dark:text-[#86EFAC] text-xs font-semibold tabular-nums">
                            -{savings}% smaller
                          </span>
                        ) : savings < 0 ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] text-xs font-semibold tabular-nums">
                            +{Math.abs(savings)}% size
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] text-xs font-semibold">
                            Same file size
                          </span>
                        )}

                        {item.targetHit === false && (
                          <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                            Smallest possible at these dimensions
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => downloadBlob(item.blob, item.outputName)}
                    aria-label={`Download ${item.outputName}`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827] focus-visible:ring-[#2563EB]"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                </article>
              </Tilt3DCard>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
