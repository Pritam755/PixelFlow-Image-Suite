import { ArrowLeft, FileText, FileUser, ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from './SeoHead';

export function NotFoundPage() {
  return (
    <section
      data-testid="not-found-page"
      className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      <SeoHead
        title="Page Not Found (404) – PixelFlows Browser Suite"
        description="The page you requested could not be found on PixelFlows. Return to our free browser-based image tools, PDF editor, or resume builder."
        canonicalPath="/404"
        robots="noindex, follow"
      />

      <div className="max-w-lg w-full text-center bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] rounded-2xl p-8 sm:p-10 shadow-xs">
        <p className="text-sm font-extrabold tracking-widest uppercase text-[#2563EB] dark:text-[#60A5FA]">
          Error 404
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] leading-relaxed">
          Sorry, we could not find that page on PixelFlows. Use the links below to jump back to our free, private browser tools.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Homepage</span>
          </Link>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E2E8F0] dark:border-[#1E293B]">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] mb-3">
            Popular Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <Link
              to="/"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
            >
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Image Resizer</span>
            </Link>
            <Link
              to="/pdf-editor/"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PDF Editor</span>
            </Link>
            <Link
              to="/resume-builder/"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
            >
              <FileUser className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Resume Builder</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
