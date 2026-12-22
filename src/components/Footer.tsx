import { getNavPresetById, type NavToolPreset } from '../utils/navPresets';
import {
  buildHashForPage,
  buildHashForPreset,
  type InfoPageId,
} from '../utils/routing';

interface FooterProps {
  onSelectPreset: (preset: NavToolPreset) => void;
  onSelectPage: (pageId: InfoPageId) => void;
}

const TOOL_LINKS: { presetId: string; label: string }[] = [
  { presetId: 'image-resizer', label: 'Image Resizer' },
  { presetId: 'crop-image', label: 'Crop Image' },
  { presetId: 'image-compressor', label: 'Image Compressor' },
  { presetId: 'image-converter', label: 'Image Converter' },
  { presetId: 'bulk-resize', label: 'Bulk Resize' },
  { presetId: 'rotate-image', label: 'Rotate & Flip' },
  { presetId: 'color-picker', label: 'Color Picker' },
];

const PRESET_LINKS: { presetId: string; label: string }[] = [
  { presetId: 'resize-png', label: 'Resize PNG' },
  { presetId: 'resize-jpg', label: 'Resize JPG' },
  { presetId: 'compress-jpeg', label: 'Compress JPEG' },
  { presetId: 'png-to-jpg', label: 'PNG to JPG' },
  { presetId: 'webp-to-png', label: 'WebP to PNG' },
  { presetId: 'image-enlarger', label: 'Image Enlarger' },
  { presetId: 'preset-youtube-thumbnail', label: 'YouTube Thumbnail' },
];

const PDF_LINKS: { presetId: string; label: string }[] = [
  { presetId: 'pdf-editor', label: 'PDF Editor' },
  { presetId: 'merge-pdf', label: 'Merge PDF' },
  { presetId: 'split-pdf', label: 'Split & Extract' },
  { presetId: 'rotate-pdf', label: 'Rotate & Organize' },
  { presetId: 'watermark-pdf', label: 'Watermark & Numbers' },
  { presetId: 'sign-pdf', label: 'Sign PDF' },
  { presetId: 'pdf-to-image', label: 'PDF to Images' },
  { presetId: 'image-to-pdf', label: 'Images to PDF' },
  { presetId: 'resume-builder', label: 'Resume Builder' },
];

const LEGAL_LINKS: { pageId: InfoPageId; label: string }[] = [
  { pageId: 'about', label: 'About Us' },
  { pageId: 'privacy', label: 'Privacy Policy' },
  { pageId: 'terms', label: 'Terms of Service' },
  { pageId: 'contact', label: 'Contact' },
];

export function Footer({ onSelectPreset, onSelectPage }: FooterProps) {
  return (
    <footer
      aria-label="Site footer"
      className="bg-white dark:bg-[#0F172A] border-t border-[#E2E8F0] dark:border-[#1E293B] mt-auto transition-colors duration-200 print:hidden"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-8">
          {/* Brand Summary Column */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5 text-[#0F172A] dark:text-[#F8FAFC]">
              <span
                className="w-7 h-7 rounded-lg bg-[#2563EB] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M4 7V4H7M13 4H16V7M16 13V16H13M7 16H4V13"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x="7" y="7" width="6" height="6" rx="1" fill="white" />
                </svg>
              </span>
              <span className="text-base font-bold tracking-tight">PixelFlows</span>
            </div>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Free, fast, browser-based image editing, PDF tools, and resume building powered locally in your browser.
            </p>
            <p className="text-xs font-medium text-[#166534] dark:text-[#86EFAC]">
              Files never leave your device.
            </p>
          </div>

          {/* Column 1: Core Image Tools */}
          <div>
            <h2 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-wide mb-3.5">
              Image Tools
            </h2>
            <ul className="space-y-2.5">
              {TOOL_LINKS.map((item) => (
                <li key={item.presetId}>
                  <a
                    href={buildHashForPreset(item.presetId)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectPreset(getNavPresetById(item.presetId));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-sm text-[#475569] dark:text-[#94A3B8] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: PDF Tools */}
          <div>
            <h2 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-wide mb-3.5">
              PDF Tools
            </h2>
            <ul className="space-y-2.5">
              {PDF_LINKS.map((item) => (
                <li key={item.presetId}>
                  <a
                    href={buildHashForPreset(item.presetId)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectPreset(getNavPresetById(item.presetId));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-sm text-[#475569] dark:text-[#94A3B8] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Converters & Quick Presets */}
          <div>
            <h2 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-wide mb-3.5">
              Converters &amp; Presets
            </h2>
            <ul className="space-y-2.5">
              {PRESET_LINKS.map((item) => (
                <li key={item.presetId}>
                  <a
                    href={buildHashForPreset(item.presetId)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectPreset(getNavPresetById(item.presetId));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-sm text-[#475569] dark:text-[#94A3B8] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Company & Legal */}
          <div>
            <h2 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] tracking-wide mb-3.5">
              Company &amp; Legal
            </h2>
            <ul className="space-y-2.5">
              {LEGAL_LINKS.map((item) => (
                <li key={item.pageId}>
                  <a
                    href={buildHashForPage(item.pageId)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectPage(item.pageId);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-sm text-[#475569] dark:text-[#94A3B8] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Quiet Copyright Strip */}
        <div className="mt-10 pt-6 border-t border-[#E2E8F0] dark:border-[#1E293B] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B] dark:text-[#64748B]">
          <p>© {new Date().getFullYear()} PixelFlows. All rights reserved.</p>
          <p>100% Client-Side Browser Utility · Zero Account Sign-Ups</p>
        </div>
      </div>
    </footer>
  );
}
