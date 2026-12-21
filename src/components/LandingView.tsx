import { useState, type DragEvent } from 'react';
import {
  ChevronDown,
  FileText,
  FolderOpen,
  Globe,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { ToolMode } from '../types/editor';
import type { PdfToolMode } from '../types/pdf';
import type { ThemeMode } from '../utils/theme';
import { Hero3DCanvas } from './Hero3DCanvas';
import { Tilt3DCard } from './Tilt3DCard';
import { ToolGuideSection } from './ToolGuideSection';

interface LandingViewProps {
  activeTool: ToolMode;
  activePdfMode?: PdfToolMode;
  theme: ThemeMode;
  headingOverride?: string;
  subtitleOverride?: string;
  onSelectFiles: (files: FileList | File[]) => void;
  onTriggerFilePicker: () => void;
  uploadError: string | null;
}

const TOOL_COPY: Record<ToolMode, { heading: string; subtitle: string; ctaLabel: string }> = {
  resize: {
    heading: 'Easily resize images online for free.',
    subtitle:
      'Scale photos by exact pixels, print units, percentages, or social media presets directly inside your browser — zero uploads required.',
    ctaLabel: 'Select Images',
  },
  crop: {
    heading: 'Crop images online for free.',
    subtitle:
      'Frame your images with freeform selection, rule-of-thirds guides, and aspect ratio presets locally on your device.',
    ctaLabel: 'Select Images',
  },
  compress: {
    heading: 'Compress images online for free.',
    subtitle:
      'Shrink JPG, PNG, and WebP file sizes using adjustable quality or an exact target KB limit without uploading a single byte.',
    ctaLabel: 'Select Images',
  },
  convert: {
    heading: 'Convert image formats online for free.',
    subtitle:
      'Instantly convert between JPG, PNG, and WebP with alpha transparency preservation or clean white backgrounds.',
    ctaLabel: 'Select Images',
  },
  rotate: {
    heading: 'Rotate and flip images online for free.',
    subtitle:
      'Turn images in 90° increments or mirror horizontally and vertically with instant browser-side canvas rendering.',
    ctaLabel: 'Select Images',
  },
  'color-picker': {
    heading: 'Pick exact colors from any image.',
    subtitle:
      'Inspect any pixel locally to copy accurate HEX, RGB, and HSL values and build a custom color palette in seconds.',
    ctaLabel: 'Select Images',
  },
  'bulk-resize': {
    heading: 'Bulk resize multiple images at once.',
    subtitle:
      'Drop dozens of images together, apply consistent dimensions or percentage scaling, and download everything in one ZIP archive.',
    ctaLabel: 'Select Images',
  },
};

const HOW_TO_STEPS = [
  {
    number: '1',
    title: 'Select your images',
    description:
      'Click "Select Images" or drag and drop one or multiple JPG, PNG, WebP, GIF, or BMP files straight from your computer.',
  },
  {
    number: '2',
    title: 'Choose size & settings',
    description:
      'Adjust pixel dimensions, percentages, crop bounds, rotation, format, quality, or an exact target file size in KB.',
  },
  {
    number: '3',
    title: 'Download instantly',
    description:
      'Export individual edited images or save your entire processed batch in one click as a clean ZIP archive.',
  },
];

const FEATURE_CARDS = [
  {
    icon: Sparkles,
    title: 'Perfect Quality',
    description:
      'High-precision progressive HTML5 canvas smoothing keeps edges sharp and colors faithful at every dimension.',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description:
      'Zero server uploads or queue wait times. Every resize, crop, and compression finishes locally in milliseconds.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Easy To Use',
    description:
      'Intuitive controls for pixels, centimeters, inches, percentages, aspect-ratio locking, and social media presets.',
  },
  {
    icon: Globe,
    title: 'Works Anywhere',
    description:
      'Runs smoothly across modern desktop, tablet, and mobile browsers on macOS, Windows, Linux, iOS, and Android.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy Guaranteed',
    description:
      'Your images never leave your device. All decoding, editing, and ZIP packaging happen strictly inside your browser memory.',
  },
  {
    icon: UserCheck,
    title: 'No Account Needed',
    description:
      'Unlimited single and batch processing with zero sign-ups, zero watermarks, and zero paywalls.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Which image formats are supported?',
    answer:
      'You can open JPG/JPEG, PNG, WebP, GIF, and BMP images directly from your device. You can export your edited images in their original format or convert them to JPG, PNG, or WebP.',
  },
  {
    question: 'Are my photos uploaded to a server?',
    answer:
      'No. Every operation runs 100% locally inside your browser using HTML5 Canvas APIs and in-memory file blobs. Your files never leave your computer or phone.',
  },
  {
    question: 'How is transparency handled when resizing or converting?',
    answer:
      'Alpha transparency is fully preserved when exporting to PNG or WebP. When exporting a transparent image to JPG (which does not support transparency), transparent areas are cleanly filled with solid white (#FFFFFF) instead of turning black.',
  },
  {
    question: 'How does the Target File Size (KB) feature work?',
    answer:
      'When you enter a target KB size for JPG or WebP exports, the editor runs a fast binary-search quality optimization loop on the canvas to find the highest visual quality that fits at or just under your target file size.',
  },
  {
    question: 'Can I resize or convert multiple images at the same time?',
    answer:
      'Yes. Select or drop multiple files at once to open them in the batch workspace strip. Once processed, you can download each image individually or click "Download All as ZIP" to get all files together.',
  },
];

export function LandingView({
  activeTool,
  activePdfMode,
  theme,
  headingOverride,
  subtitleOverride,
  onSelectFiles,
  onTriggerFilePicker,
  uploadError,
}: LandingViewProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const isPdfAcceptMode = Boolean(activePdfMode && activePdfMode !== 'image-to-pdf');
  const baseCopy = TOOL_COPY[activeTool];
  const copy = {
    heading: headingOverride ?? baseCopy.heading,
    subtitle: subtitleOverride ?? baseCopy.subtitle,
    ctaLabel: isPdfAcceptMode
      ? activePdfMode === 'merge-pdf'
        ? 'Select PDF Files'
        : 'Select PDF'
      : baseCopy.ctaLabel,
  };

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onSelectFiles(e.dataTransfer.files);
    }
  }

  return (
    <div className="flex flex-col">
      {/* Hero & Dropzone Section with Interactive Three.js 3D Backdrop */}
      <section className="relative overflow-hidden pt-10 sm:pt-14 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8">
        <Hero3DCanvas activeTool={activeTool} isDragging={isDragging} theme={theme} />

        {/* Soft center radial veil keeps hero copy & dropzone effortlessly legible while flanks stay crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(ellipse 38% 66% at 50% 48%, rgba(11, 17, 32, 0.88) 36%, rgba(11, 17, 32, 0.0) 80%)'
                : 'radial-gradient(ellipse 38% 66% at 50% 48%, rgba(248, 250, 252, 0.88) 36%, rgba(248, 250, 252, 0.0) 80%)',
          }}
        />

        <div className="relative z-10 max-w-[960px] mx-auto text-center scene-3d-stage">
          <motion.div
            key={`${activeTool}-${copy.heading}`}
            initial={{ opacity: 0, y: 12, rotateX: 8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: '50% 100%' }}
          >
            <h1
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-[1.15] mx-auto max-w-2xl"
              style={{ textWrap: 'balance' }}
            >
              {copy.heading}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#475569] dark:text-[#94A3B8] max-w-2xl mx-auto leading-relaxed">
              {copy.subtitle}
            </p>
          </motion.div>

          {/* Main Upload Dropzone Card with Interactive 3D Tilt & Floating Depth */}
          <motion.div
            initial={{ opacity: 0, y: 16, rotateX: 6 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.38, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 sm:mt-10 max-w-[720px] mx-auto"
          >
            <Tilt3DCard maxTilt={4.5} liftPx={3} className="rounded-2xl">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                data-testid="upload-dropzone"
                className={`rounded-2xl border-2 border-dashed transition-all duration-150 p-8 sm:p-12 shadow-[0_14px_34px_-18px_rgba(15,23,42,0.12)] dark:shadow-[0_20px_44px_-18px_rgba(0,0,0,0.65)] ${
                  isDragging
                    ? 'border-[#2563EB] dark:border-[#60A5FA] bg-[#EFF6FF] dark:bg-[#172554]/60 scale-[1.01]'
                    : 'border-[#93C5FD] dark:border-[#334155] bg-white dark:bg-[#111827] hover:bg-[#F8FBFF] dark:hover:bg-[#162033] hover:border-[#2563EB] dark:hover:border-[#3B82F6]'
                }`}
              >
                <div className="flex flex-col items-center justify-center">
                  {/* Floating 3D Image Graphic Badge */}
                  <div
                    className="animate-float-3d w-16 h-16 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA] border border-[#DBEAFE] dark:border-[#2563EB]/40 shadow-[0_10px_20px_-10px_rgba(37,99,235,0.35)] flex items-center justify-center mb-6"
                    aria-hidden="true"
                  >
                    {isPdfAcceptMode ? (
                      <FileText className="w-8 h-8" />
                    ) : (
                      <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
                        <rect
                          x="4"
                          y="6"
                          width="28"
                          height="24"
                          rx="4"
                          stroke="currentColor"
                          strokeWidth="2.2"
                        />
                        <circle cx="13" cy="14" r="2.5" fill="currentColor" />
                        <path
                          d="M6 26L13.5 18.5C14.3 17.7 15.6 17.7 16.4 18.5L21 23.1L24.2 19.9C25 19.1 26.3 19.1 27.1 19.9L31 23.8"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onTriggerFilePicker}
                    className="depth-layer-sm inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.99] text-white font-semibold text-base shadow-[0_8px_18px_-6px_rgba(37,99,235,0.5)] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827] focus-visible:ring-[#2563EB]"
                  >
                    <FolderOpen className="w-5 h-5 shrink-0" />
                    <span>{copy.ctaLabel}</span>
                  </button>

                  <p className="mt-4 text-sm font-medium text-[#475569] dark:text-[#CBD5E1]">
                    {isPdfAcceptMode
                      ? 'or, drag and drop PDF files here — Processed 100% locally in your browser'
                      : 'or, drag and drop images here — Supports JPG, PNG, WebP, GIF, BMP'}
                  </p>
                  <p className="mt-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {isPdfAcceptMode
                      ? 'Select one or multiple PDF files · Zero server uploads or account required'
                      : 'Select single or multiple files at once · You can also paste from clipboard (Ctrl+V)'}
                  </p>

                  {uploadError && (
                    <p
                      role="alert"
                      className="mt-4 px-3.5 py-2 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-sm text-red-700 dark:text-red-300 font-medium"
                    >
                      {uploadError}
                    </p>
                  )}
                </div>
              </div>
            </Tilt3DCard>
          </motion.div>
        </div>
      </section>

      {/* 3-Step How-To Strip with 3D Interactive Tilt Cards */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A]">
        <div className="max-w-[1120px] mx-auto">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              How to Edit Your Images in 3 Steps
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#475569] dark:text-[#94A3B8]">
              Fast, predictable local processing from selection to download.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 scene-3d-stage">
            {HOW_TO_STEPS.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 18, rotateX: 8 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.36,
                  delay: index * 0.07,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <Tilt3DCard
                  maxTilt={7}
                  liftPx={4}
                  className="h-full rounded-xl border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#111827] p-6 flex flex-col"
                >
                  <span className="depth-layer-sm w-9 h-9 rounded-lg bg-[#2563EB] text-white text-sm font-bold flex items-center justify-center tabular-nums shadow-[0_6px_14px_-4px_rgba(37,99,235,0.45)]">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {step.number}. {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    {step.description}
                  </p>
                </Tilt3DCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tool-Specific Educational Guide & Reference Tables */}
      <ToolGuideSection activeTool={activeTool} activePdfMode={activePdfMode} />

      {/* 6-Card Feature Grid (3x2 desktop, 1-col mobile) with 3D Tilt Depth */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A]">
        <div className="max-w-[1120px] mx-auto">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              Built for Speed, Quality, and Privacy
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#475569] dark:text-[#94A3B8]">
              Everything you need for everyday image preparation without leaving your browser.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 scene-3d-stage">
            {FEATURE_CARDS.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 18, rotateX: 8 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.34,
                    delay: (index % 3) * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <Tilt3DCard
                    maxTilt={7}
                    liftPx={4}
                    className="h-full rounded-xl border border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#111827] p-6 flex flex-col"
                  >
                    <div className="depth-layer-sm w-10 h-10 rounded-lg bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA] border border-[#DBEAFE] dark:border-[#2563EB]/40 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      {feature.description}
                    </p>
                  </Tilt3DCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Accordion FAQ Section */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-white dark:bg-[#0F172A]">
        <div className="max-w-[780px] mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#475569] dark:text-[#94A3B8]">
              Answers about formats, transparency, target file size compression, and privacy.
            </p>
          </div>

          <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B] border border-[#E2E8F0] dark:border-[#243247] rounded-xl bg-white dark:bg-[#111827] overflow-hidden">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] dark:hover:bg-[#162033] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#475569] dark:text-[#94A3B8] shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#2563EB] dark:text-[#60A5FA]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-0.5 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
