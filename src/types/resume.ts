export type ResumeTemplateId = 'modern' | 'classic' | 'minimal';

export type ResumePageSize = 'letter' | 'a4';

export interface ResumePersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
}

export interface ResumeExperience {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string;
}

export interface ResumeEducation {
  id: string;
  degree: string;
  school: string;
  location: string;
  graduationDate: string;
  details: string;
}

export interface ResumeProject {
  id: string;
  name: string;
  roleOrTech: string;
  link: string;
  description: string;
}

export interface ResumeStyleOptions {
  template: ResumeTemplateId;
  accentColor: string;
  pageSize: ResumePageSize;
}

export interface ResumeData {
  personal: ResumePersonalInfo;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  skills: string[];
  projects: ResumeProject[];
  style: ResumeStyleOptions;
}

export const RESUME_ACCENT_SWATCHES: { id: string; label: string; hex: string }[] = [
  { id: 'royal-blue', label: 'Royal Blue', hex: '#2563EB' },
  { id: 'slate', label: 'Slate', hex: '#334155' },
  { id: 'emerald', label: 'Emerald', hex: '#059669' },
  { id: 'indigo', label: 'Indigo', hex: '#4F46E5' },
  { id: 'burgundy', label: 'Burgundy', hex: '#9F1239' },
  { id: 'charcoal', label: 'Charcoal', hex: '#111827' },
];
