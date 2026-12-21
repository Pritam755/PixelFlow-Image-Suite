import { motion } from 'motion/react';
import { PDF_GUIDES } from '../data/pdfGuides';
import { TOOL_GUIDES } from '../data/toolGuides';
import type { ToolMode } from '../types/editor';
import type { PdfToolMode } from '../types/pdf';

interface ToolGuideSectionProps {
  activeTool: ToolMode;
  activePdfMode?: PdfToolMode;
}

export function ToolGuideSection({ activeTool, activePdfMode }: ToolGuideSectionProps) {
  const guide = activePdfMode ? PDF_GUIDES[activePdfMode] : TOOL_GUIDES[activeTool];
  const animKey = activePdfMode ?? activeTool;

  return (
    <section
      aria-label={guide.eyebrow}
      data-testid="tool-guide-section"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-t border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0B1120] scene-3d-stage"
    >
      <motion.div
        key={animKey}
        initial={{ opacity: 0, y: 12, rotateX: 5 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-[760px] mx-auto"
      >
        <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA] tracking-wide mb-2">
          {guide.eyebrow}
        </p>
        <h2
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-snug"
          style={{ textWrap: 'balance' }}
        >
          {guide.title}
        </h2>
        <p className="mt-4 text-base text-[#475569] dark:text-[#94A3B8] leading-relaxed">
          {guide.intro}
        </p>

        <div className="mt-8 space-y-8">
          {guide.sections.map((section) => (
            <div key={section.heading} className="space-y-3">
              <h3 className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {section.heading}
              </h3>
              {section.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-[15px] sm:text-base text-[#475569] dark:text-[#94A3B8] leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-3 space-y-2.5 pl-5 list-disc text-[15px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed marker:text-[#2563EB] dark:marker:text-[#60A5FA]">
                  {section.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>

        {guide.table && (
          <div className="mt-10">
            <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-3">
              {guide.table.caption}
            </h3>
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#111827] overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#162033]">
                    {guide.table.headers.map((header) => (
                      <th
                        key={header}
                        scope="col"
                        className="px-4 py-3 text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
                  {guide.table.rows.map((row, rowIdx) => (
                    <tr
                      key={rowIdx}
                      className="hover:bg-[#F8FAFC] dark:hover:bg-[#162033]/70 transition-colors"
                    >
                      {row.map((cell, cellIdx) => (
                        <td
                          key={cellIdx}
                          className={`px-4 py-3 ${
                            cellIdx === 0
                              ? 'font-semibold text-[#0F172A] dark:text-[#F1F5F9]'
                              : 'text-[#475569] dark:text-[#94A3B8] tabular-nums'
                          }`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
}
