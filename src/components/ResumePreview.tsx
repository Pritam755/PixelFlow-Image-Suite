import type { ResumeData } from '../types/resume';
import { formatDateRange, parseBulletLines } from '../utils/resumeHelpers';

interface ResumePreviewProps {
  data: ResumeData;
}

export function ResumePreview({ data }: ResumePreviewProps) {
  const { personal, experience, education, projects, skills, style } = data;
  const isClassic = style.template === 'classic';
  const isModern = style.template === 'modern';
  const accent = style.accentColor || '#2563EB';
  const minAspectClass = style.pageSize === 'a4' ? 'min-h-[920px]' : 'min-h-[860px]';

  const contactItems = [
    personal.email.trim(),
    personal.phone.trim(),
    personal.location.trim(),
    personal.website.trim(),
  ].filter(Boolean);

  const fontFamilyClass = isClassic ? 'font-serif' : 'font-sans';

  return (
    <div
      data-testid="resume-paper-preview"
      className={`relative w-full max-w-[740px] mx-auto bg-white text-[#0F172A] shadow-xl rounded-sm border border-[#E2E8F0] print:shadow-none print:border-0 print:max-w-none print:rounded-none print:min-h-0 ${minAspectClass} ${fontFamilyClass}`}
    >
      {/* Top accent bar on Modern template */}
      {isModern && (
        <div
          className="h-2 w-full rounded-t-sm print:rounded-none"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        />
      )}

      <div className="px-7 sm:px-9 py-6 sm:py-7 text-[11.5px] sm:text-[12.25px] leading-[1.42] flex flex-col gap-3.5">
        {/* Header */}
        <header
          className={
            isClassic
              ? 'text-center pb-3 border-b'
              : 'pb-3 border-b border-[#E2E8F0]'
          }
          style={isClassic ? { borderColor: accent } : undefined}
        >
          <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#0F172A] leading-tight">
            {personal.fullName.trim() || 'Your Name'}
          </h1>
          {personal.jobTitle.trim() && (
            <p
              className={`mt-1 text-sm font-semibold ${isClassic ? 'italic' : ''}`}
              style={{ color: style.template === 'minimal' ? '#64748B' : accent }}
            >
              {personal.jobTitle.trim()}
            </p>
          )}
          {contactItems.length > 0 && (
            <p className="mt-1.5 text-[11px] sm:text-[11.5px] text-[#64748B] flex flex-wrap items-center gap-x-2 gap-y-0.5 justify-start data-[centered=true]:justify-center" data-centered={isClassic}>
              {contactItems.map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-2">
                  {idx > 0 && (
                    <span className="text-[#CBD5E1]" aria-hidden="true">
                      |
                    </span>
                  )}
                  <span>{item}</span>
                </span>
              ))}
            </p>
          )}
        </header>

        {/* Summary */}
        {personal.summary.trim() && (
          <section>
            <SectionTitle title="Summary" template={style.template} accent={accent} />
            <p className="text-[#334155] whitespace-pre-line">{personal.summary.trim()}</p>
          </section>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <section>
            <SectionTitle title="Experience" template={style.template} accent={accent} />
            <div className="space-y-3.5">
              {experience.map((exp) => {
                const dateRange = formatDateRange(exp.startDate, exp.endDate, exp.current);
                const bullets = parseBulletLines(exp.bullets);
                return (
                  <div key={exp.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[13px] sm:text-[13.5px] font-bold text-[#0F172A]">
                        {exp.role.trim() || 'Role Title'}
                      </h3>
                      {dateRange && (
                        <span className="text-[11px] text-[#64748B] font-medium shrink-0">
                          {dateRange}
                        </span>
                      )}
                    </div>
                    {(exp.company.trim() || exp.location.trim()) && (
                      <p
                        className="text-[11.5px] font-medium italic mt-0.5"
                        style={{ color: isClassic ? '#334155' : accent }}
                      >
                        {[exp.company.trim(), exp.location.trim()].filter(Boolean).join('  ·  ')}
                      </p>
                    )}
                    {bullets.length > 0 && (
                      <ul className="mt-1.5 space-y-1 pl-4">
                        {bullets.map((line, i) => (
                          <li
                            key={i}
                            className="relative text-[#334155] pl-1"
                          >
                            <span
                              className="absolute -left-3.5 top-0 font-bold"
                              style={{ color: accent }}
                              aria-hidden="true"
                            >
                              •
                            </span>
                            {line}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section>
            <SectionTitle title="Projects" template={style.template} accent={accent} />
            <div className="space-y-2.5">
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[13px] font-bold text-[#0F172A]">
                      {proj.name.trim() || 'Project Name'}
                    </h3>
                    {proj.link.trim() && (
                      <span
                        className="text-[11px] font-medium"
                        style={{ color: accent }}
                      >
                        {proj.link.trim()}
                      </span>
                    )}
                  </div>
                  {proj.roleOrTech.trim() && (
                    <p className="text-[11px] italic text-[#64748B] mt-0.5">
                      {proj.roleOrTech.trim()}
                    </p>
                  )}
                  {proj.description.trim() && (
                    <p className="text-[#334155] mt-1">{proj.description.trim()}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {education.length > 0 && (
          <section>
            <SectionTitle title="Education" template={style.template} accent={accent} />
            <div className="space-y-2.5">
              {education.map((edu) => (
                <div key={edu.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[13px] font-bold text-[#0F172A]">
                      {edu.degree.trim() || 'Degree'}
                    </h3>
                    {edu.graduationDate.trim() && (
                      <span className="text-[11px] text-[#64748B] font-medium shrink-0">
                        {edu.graduationDate.trim()}
                      </span>
                    )}
                  </div>
                  {(edu.school.trim() || edu.location.trim()) && (
                    <p className="text-[11.5px] italic text-[#334155] mt-0.5">
                      {[edu.school.trim(), edu.location.trim()].filter(Boolean).join('  ·  ')}
                    </p>
                  )}
                  {edu.details.trim() && (
                    <p className="text-[11px] text-[#64748B] mt-0.5">{edu.details.trim()}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <section>
            <SectionTitle title="Skills" template={style.template} accent={accent} />
            <p className="text-[#334155] leading-relaxed">
              {skills.join('  ·  ')}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

function SectionTitle({
  title,
  template,
  accent,
}: {
  title: string;
  template: ResumeData['style']['template'];
  accent: string;
}) {
  if (template === 'modern') {
    return (
      <div className="flex items-center gap-2 pb-1 mb-2 border-b border-[#E2E8F0]">
        <span
          className="w-1 h-3.5 rounded-xs shrink-0"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        />
        <h2
          className="text-[11px] font-bold tracking-[0.08em] uppercase"
          style={{ color: accent }}
        >
          {title}
        </h2>
      </div>
    );
  }

  if (template === 'classic') {
    return (
      <h2
        className="text-[11.5px] font-bold tracking-[0.08em] uppercase text-[#0F172A] pb-1 mb-2 border-b"
        style={{ borderColor: accent }}
      >
        {title}
      </h2>
    );
  }

  return (
    <h2 className="text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#64748B] pb-1 mb-2 border-b border-[#E2E8F0]">
      {title}
    </h2>
  );
}
