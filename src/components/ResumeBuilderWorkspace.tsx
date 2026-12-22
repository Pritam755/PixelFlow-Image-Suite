import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Download,
  Eye,
  FolderGit2,
  GraduationCap,
  Loader2,
  PencilLine,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import {
  RESUME_ACCENT_SWATCHES,
  type ResumeData,
  type ResumeEducation,
  type ResumeExperience,
  type ResumePageSize,
  type ResumeProject,
  type ResumeTemplateId,
} from '../types/resume';
import { downloadBlob } from '../utils/imageProcessor';
import {
  buildResumeFilename,
  createBlankResume,
  createResumeItemId,
  createSampleResume,
  loadStoredResume,
  parseSkillsInput,
  saveStoredResume,
} from '../utils/resumeHelpers';
import { generateResumePdfBlob } from '../utils/resumePdf';
import { ROUTE_HOW_TO_GUIDES } from '../data/routeCopy';
import { ResumePreview } from './ResumePreview';

type EditorSectionId = 'profile' | 'experience' | 'education' | 'projects' | 'skills';

const SECTION_TABS: { id: EditorSectionId; label: string; icon: typeof User }[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'experience', label: 'Work', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Wrench },
];

const TEMPLATE_OPTIONS: { id: ResumeTemplateId; label: string }[] = [
  { id: 'modern', label: 'Modern' },
  { id: 'classic', label: 'Classic' },
  { id: 'minimal', label: 'Minimal' },
];

export function ResumeBuilderWorkspace() {
  const [resume, setResume] = useState<ResumeData>(() => loadStoredResume());
  const [activeSection, setActiveSection] = useState<EditorSectionId>('profile');
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [skillDraft, setSkillDraft] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    saveStoredResume(resume);
  }, [resume]);

  function updatePersonal(patch: Partial<ResumeData['personal']>) {
    setResume((prev) => ({
      ...prev,
      personal: { ...prev.personal, ...patch },
    }));
  }

  function updateStyle(patch: Partial<ResumeData['style']>) {
    setResume((prev) => ({
      ...prev,
      style: { ...prev.style, ...patch },
    }));
  }

  // Experience helpers
  function addExperience() {
    const entry: ResumeExperience = {
      id: createResumeItemId('exp'),
      role: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      bullets: '',
    };
    setResume((prev) => ({ ...prev, experience: [...prev.experience, entry] }));
  }

  function updateExperience(id: string, patch: Partial<ResumeExperience>) {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  function moveExperience(index: number, direction: -1 | 1) {
    setResume((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.experience.length) return prev;
      const copy = [...prev.experience];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return { ...prev, experience: copy };
    });
  }

  function removeExperience(id: string) {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.filter((item) => item.id !== id),
    }));
  }

  // Education helpers
  function addEducation() {
    const entry: ResumeEducation = {
      id: createResumeItemId('edu'),
      degree: '',
      school: '',
      location: '',
      graduationDate: '',
      details: '',
    };
    setResume((prev) => ({ ...prev, education: [...prev.education, entry] }));
  }

  function updateEducation(id: string, patch: Partial<ResumeEducation>) {
    setResume((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  function removeEducation(id: string) {
    setResume((prev) => ({
      ...prev,
      education: prev.education.filter((item) => item.id !== id),
    }));
  }

  // Projects helpers
  function addProject() {
    const entry: ResumeProject = {
      id: createResumeItemId('proj'),
      name: '',
      roleOrTech: '',
      link: '',
      description: '',
    };
    setResume((prev) => ({ ...prev, projects: [...prev.projects, entry] }));
  }

  function updateProject(id: string, patch: Partial<ResumeProject>) {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  }

  function removeProject(id: string) {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }));
  }

  // Skills helpers
  function handleAddSkills() {
    const incoming = parseSkillsInput(skillDraft);
    if (incoming.length === 0) return;
    setResume((prev) => {
      const existingLower = new Set(prev.skills.map((s) => s.toLowerCase()));
      const merged = [...prev.skills];
      for (const s of incoming) {
        if (!existingLower.has(s.toLowerCase())) {
          merged.push(s);
          existingLower.add(s.toLowerCase());
        }
      }
      return { ...prev, skills: merged };
    });
    setSkillDraft('');
  }

  function removeSkill(skill: string) {
    setResume((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  }

  async function handleDownloadPdf() {
    if (isExporting) return;
    setExportError(null);
    setIsExporting(true);
    try {
      const blob = await generateResumePdfBlob(resume);
      downloadBlob(blob, buildResumeFilename(resume.personal.fullName));
    } catch {
      setExportError('Could not generate the PDF in this browser. Try using Print instead.');
    } finally {
      setIsExporting(false);
    }
  }

  const inputCls =
    'w-full h-9 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20';
  const textareaCls =
    'w-full p-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0B1120] text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20 leading-relaxed';
  const labelCls =
    'block text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8] mb-1';

  return (
    <section
      data-testid="resume-builder-workspace"
      aria-label="Resume Builder"
      className="flex-1 flex flex-col max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 gap-4 print:p-0 print:m-0"
    >
      {/* Top Toolbar */}
      <div className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] rounded-2xl p-4 sm:px-5 flex flex-col xl:flex-row xl:flex-wrap xl:items-center xl:justify-between gap-3.5 print:hidden min-w-0">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 min-w-0">
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] leading-tight">
              Resume Builder
            </h1>
            <p className="text-xs sm:text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
              Saved locally in your browser · Exports selectable vector PDF
            </p>
          </div>

          <div className="h-6 w-px bg-[#E2E8F0] dark:bg-[#243247] hidden sm:block" aria-hidden="true" />

          {/* Template Picker */}
          <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl sm:rounded-lg bg-[#F1F5F9] dark:bg-[#0B1120] p-1 sm:p-0.5 border border-[#E2E8F0] dark:border-[#243247] gap-1 sm:gap-0">
            {TEMPLATE_OPTIONS.map((tpl) => {
              const active = resume.style.template === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  data-testid={`resume-template-${tpl.id}`}
                  onClick={() => updateStyle({ template: tpl.id })}
                  className={`h-8 sm:h-auto px-2.5 sm:py-1 rounded-lg sm:rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-[#1E293B] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  {tpl.label}
                </button>
              );
            })}
          </div>

          {/* Accent Swatches + Page Size */}
          <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2 sm:gap-1.5" role="group" aria-label="Accent color">
              {RESUME_ACCENT_SWATCHES.map((swatch) => {
                const selected = resume.style.accentColor.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    title={swatch.label}
                    aria-label={`Accent color ${swatch.label}`}
                    aria-pressed={selected}
                    onClick={() => updateStyle({ accentColor: swatch.hex })}
                    className={`w-6 h-6 sm:w-5 sm:h-5 rounded-full transition-transform shrink-0 ${
                      selected
                        ? 'ring-2 ring-offset-2 ring-[#2563EB] dark:ring-offset-[#111827] scale-105'
                        : 'hover:scale-110 opacity-85 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
            </div>

            <select
              aria-label="Paper size"
              value={resume.style.pageSize}
              onChange={(e) => updateStyle({ pageSize: e.target.value as ResumePageSize })}
              className="h-9 sm:h-8 px-2.5 sm:px-2 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#2563EB] shrink-0"
            >
              <option value="letter">US Letter</option>
              <option value="a4">A4</option>
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap sm:items-center gap-2 w-full xl:w-auto sm:justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0] dark:border-[#1E293B]">
          <button
            type="button"
            onClick={() => setResume(createSampleResume())}
            className="h-10 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#1E293B] hover:bg-[#F1F5F9] dark:hover:bg-[#273549] text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
            <span>Sample</span>
          </button>

          <button
            type="button"
            onClick={() => setResume(createBlankResume())}
            className="h-10 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#1E293B] hover:bg-[#F1F5F9] dark:hover:bg-[#273549] text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="h-10 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#1E293B] hover:bg-[#F8FAFC] dark:hover:bg-[#273549] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" />
            <span>Print</span>
          </button>

          <button
            type="button"
            data-testid="resume-download-pdf"
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className="col-span-3 sm:col-span-1 h-10 sm:h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#93C5FD] dark:disabled:bg-[#1E3A8A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors whitespace-nowrap"
          >
            {isExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <Download className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{isExporting ? 'Exporting…' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {exportError && (
        <div
          role="alert"
          className="px-4 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-xs font-medium text-red-700 dark:text-red-300 print:hidden"
        >
          {exportError}
        </div>
      )}

      {/* Mobile / Tablet Pane Toggle */}
      <div className="lg:hidden grid grid-cols-2 p-1 rounded-xl bg-[#E2E8F0]/70 dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] print:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('edit')}
          className={`h-9 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
            mobilePane === 'edit'
              ? 'bg-white dark:bg-[#1E293B] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
              : 'text-[#475569] dark:text-[#94A3B8]'
          }`}
        >
          <PencilLine className="w-3.5 h-3.5" />
          <span>Edit Details</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`h-9 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
            mobilePane === 'preview'
              ? 'bg-white dark:bg-[#1E293B] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
              : 'text-[#475569] dark:text-[#94A3B8]'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Live Preview</span>
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[minmax(380px,460px)_1fr] gap-5 items-start print:block">
        {/* Left Editor Panel */}
        <div
          className={`bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] rounded-2xl overflow-hidden flex flex-col print:hidden ${
            mobilePane === 'preview' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Section Tabs */}
          <div
            role="tablist"
            aria-label="Resume sections"
            className="flex items-stretch justify-between sm:grid sm:grid-cols-5 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0F172A] p-1 gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {SECTION_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveSection(tab.id)}
                  className={`py-2 px-2 sm:px-1 rounded-lg flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors shrink-0 grow sm:min-w-0 whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-[#1E293B] text-[#2563EB] dark:text-[#60A5FA] shadow-xs'
                      : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Section Form */}
          <div className="p-4 sm:p-5 space-y-4 lg:max-h-[calc(100vh-225px)] lg:overflow-y-auto">
            {activeSection === 'profile' && (
              <div className="space-y-3.5">
                <div>
                  <label htmlFor="res-name" className={labelCls}>
                    Full Name
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    value={resume.personal.fullName}
                    onChange={(e) => updatePersonal({ fullName: e.target.value })}
                    placeholder="Jordan Taylor"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="res-title" className={labelCls}>
                    Target Job Title
                  </label>
                  <input
                    id="res-title"
                    type="text"
                    value={resume.personal.jobTitle}
                    onChange={(e) => updatePersonal({ jobTitle: e.target.value })}
                    placeholder="Senior Product Designer"
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="res-email" className={labelCls}>
                      Email
                    </label>
                    <input
                      id="res-email"
                      type="email"
                      value={resume.personal.email}
                      onChange={(e) => updatePersonal({ email: e.target.value })}
                      placeholder="you@example.com"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="res-phone" className={labelCls}>
                      Phone
                    </label>
                    <input
                      id="res-phone"
                      type="tel"
                      value={resume.personal.phone}
                      onChange={(e) => updatePersonal({ phone: e.target.value })}
                      placeholder="+1 (555) 234-5678"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="res-location" className={labelCls}>
                      Location
                    </label>
                    <input
                      id="res-location"
                      type="text"
                      value={resume.personal.location}
                      onChange={(e) => updatePersonal({ location: e.target.value })}
                      placeholder="Austin, TX"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label htmlFor="res-website" className={labelCls}>
                      Website / LinkedIn
                    </label>
                    <input
                      id="res-website"
                      type="text"
                      value={resume.personal.website}
                      onChange={(e) => updatePersonal({ website: e.target.value })}
                      placeholder="linkedin.com/in/you"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="res-summary" className={labelCls}>
                    Professional Summary
                  </label>
                  <textarea
                    id="res-summary"
                    rows={5}
                    value={resume.personal.summary}
                    onChange={(e) => updatePersonal({ summary: e.target.value })}
                    placeholder="Write 2–4 concise sentences highlighting your core strengths, experience, and measurable impact..."
                    className={textareaCls}
                  />
                </div>
              </div>
            )}

            {activeSection === 'experience' && (
              <div className="space-y-4">
                {resume.experience.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#0F172A] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {exp.role.trim() || `Position ${idx + 1}`}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveExperience(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move experience up"
                          className="w-7 h-7 rounded-md flex items-center justify-center text-[#64748B] hover:text-[#0F172A] dark:hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveExperience(idx, 1)}
                          disabled={idx === resume.experience.length - 1}
                          aria-label="Move experience down"
                          className="w-7 h-7 rounded-md flex items-center justify-center text-[#64748B] hover:text-[#0F172A] dark:hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeExperience(exp.id)}
                          aria-label="Remove experience"
                          className="w-7 h-7 rounded-md flex items-center justify-center text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelCls}>Role Title</label>
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) => updateExperience(exp.id, { role: e.target.value })}
                          placeholder="Software Engineer"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Company</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                          placeholder="Acme Inc."
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className={labelCls}>Location</label>
                        <input
                          type="text"
                          value={exp.location}
                          onChange={(e) => updateExperience(exp.id, { location: e.target.value })}
                          placeholder="Remote"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Start Date</label>
                        <input
                          type="text"
                          value={exp.startDate}
                          onChange={(e) => updateExperience(exp.id, { startDate: e.target.value })}
                          placeholder="Mar 2022"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>End Date</label>
                        <input
                          type="text"
                          value={exp.current ? 'Present' : exp.endDate}
                          disabled={exp.current}
                          onChange={(e) => updateExperience(exp.id, { endDate: e.target.value })}
                          placeholder="Dec 2024"
                          className={`${inputCls} disabled:opacity-60`}
                        />
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-[#475569] dark:text-[#CBD5E1] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exp.current}
                        onChange={(e) =>
                          updateExperience(exp.id, {
                            current: e.target.checked,
                            endDate: e.target.checked ? '' : exp.endDate,
                          })
                        }
                        className="rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                      />
                      <span>I currently work here</span>
                    </label>

                    <div>
                      <label className={labelCls}>
                        Key Achievements (one bullet per line)
                      </label>
                      <textarea
                        rows={4}
                        value={exp.bullets}
                        onChange={(e) => updateExperience(exp.id, { bullets: e.target.value })}
                        placeholder="Increased conversion by 19% through redesigned onboarding flow..."
                        className={textareaCls}
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addExperience}
                  className="w-full py-2.5 rounded-xl border border-dashed border-[#93C5FD] dark:border-[#3B82F6]/60 bg-[#EFF6FF]/60 dark:bg-[#1E3A8A]/20 hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/35 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Experience</span>
                </button>
              </div>
            )}

            {activeSection === 'education' && (
              <div className="space-y-4">
                {resume.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#0F172A] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {edu.degree.trim() || `Education ${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeEducation(edu.id)}
                        aria-label="Remove education"
                        className="w-7 h-7 rounded-md flex items-center justify-center text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div>
                      <label className={labelCls}>Degree / Program</label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => updateEducation(edu.id, { degree: e.target.value })}
                        placeholder="B.S. in Computer Science"
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelCls}>School / University</label>
                        <input
                          type="text"
                          value={edu.school}
                          onChange={(e) => updateEducation(edu.id, { school: e.target.value })}
                          placeholder="University of Texas"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Graduation Year</label>
                        <input
                          type="text"
                          value={edu.graduationDate}
                          onChange={(e) =>
                            updateEducation(edu.id, { graduationDate: e.target.value })
                          }
                          placeholder="2020"
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelCls}>Location</label>
                        <input
                          type="text"
                          value={edu.location}
                          onChange={(e) => updateEducation(edu.id, { location: e.target.value })}
                          placeholder="Austin, TX"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Honors / GPA (optional)</label>
                        <input
                          type="text"
                          value={edu.details}
                          onChange={(e) => updateEducation(edu.id, { details: e.target.value })}
                          placeholder="GPA 3.9 · Cum Laude"
                          className={inputCls}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addEducation}
                  className="w-full py-2.5 rounded-xl border border-dashed border-[#93C5FD] dark:border-[#3B82F6]/60 bg-[#EFF6FF]/60 dark:bg-[#1E3A8A]/20 hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/35 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Education</span>
                </button>
              </div>
            )}

            {activeSection === 'projects' && (
              <div className="space-y-4">
                {resume.projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#0F172A] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                        {proj.name.trim() || `Project ${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeProject(proj.id)}
                        aria-label="Remove project"
                        className="w-7 h-7 rounded-md flex items-center justify-center text-red-500 hover:bg-red-50 dark:hover:bg-red-950/50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelCls}>Project Name</label>
                        <input
                          type="text"
                          value={proj.name}
                          onChange={(e) => updateProject(proj.id, { name: e.target.value })}
                          placeholder="Portfolio Redesign"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Link (optional)</label>
                        <input
                          type="text"
                          value={proj.link}
                          onChange={(e) => updateProject(proj.id, { link: e.target.value })}
                          placeholder="github.com/you/project"
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Role / Technologies</label>
                      <input
                        type="text"
                        value={proj.roleOrTech}
                        onChange={(e) => updateProject(proj.id, { roleOrTech: e.target.value })}
                        placeholder="Creator · React, TypeScript"
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Description</label>
                      <textarea
                        rows={3}
                        value={proj.description}
                        onChange={(e) => updateProject(proj.id, { description: e.target.value })}
                        placeholder="Brief summary of what you built and the outcome..."
                        className={textareaCls}
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addProject}
                  className="w-full py-2.5 rounded-xl border border-dashed border-[#93C5FD] dark:border-[#3B82F6]/60 bg-[#EFF6FF]/60 dark:bg-[#1E3A8A]/20 hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/35 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Project</span>
                </button>
              </div>
            )}

            {activeSection === 'skills' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="res-skill-input" className={labelCls}>
                    Add Skills (comma-separated or one at a time)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="res-skill-input"
                      type="text"
                      value={skillDraft}
                      onChange={(e) => setSkillDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSkills();
                        }
                      }}
                      placeholder="React, TypeScript, SQL..."
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={handleAddSkills}
                      className="h-9 px-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shrink-0 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {resume.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {resume.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          aria-label={`Remove skill ${skill}`}
                          className="text-[#64748B] hover:text-red-500 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    No skills added yet. Enter one or more skills separated by commas above.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Live Preview Canvas */}
        <div
          className={`bg-[#E2E8F0]/60 dark:bg-[#0F172A] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-4 sm:p-6 lg:max-h-[calc(100vh-175px)] lg:overflow-y-auto print:bg-white print:border-0 print:p-0 print:max-h-none ${
            mobilePane === 'edit' ? 'hidden lg:block' : 'block'
          }`}
        >
          <ResumePreview data={resume} />
        </div>
      </div>

      {/* Resume-Specific 3-Step Guide (hidden when printing) */}
      {(() => {
        const guide = ROUTE_HOW_TO_GUIDES['/resume-builder'];
        return (
          <div className="mt-4 pt-8 pb-4 border-t border-[#E2E8F0] dark:border-[#1E293B] print:hidden">
            <div className="text-center max-w-xl mx-auto mb-6">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
                {guide.heading}
              </h2>
              <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8]">
                {guide.subtitle}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {guide.steps.map((step) => (
                <div
                  key={step.number}
                  className="rounded-xl border border-[#E2E8F0] dark:border-[#243247] bg-white dark:bg-[#111827] p-5 flex flex-col"
                >
                  <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white text-sm font-bold flex items-center justify-center tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-3 text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    {step.number}. {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </section>
  );
}
