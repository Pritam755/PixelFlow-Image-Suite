import type { ResumeData, ResumePageSize } from '../types/resume';

export const RESUME_STORAGE_KEY = 'pixelflow-resume-draft-v1';

export function createResumeItemId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createSampleResume(): ResumeData {
  return {
    personal: {
      fullName: 'Jordan Taylor',
      jobTitle: 'Senior Product Designer',
      email: 'jordan.taylor@example.com',
      phone: '+1 (555) 234-5678',
      location: 'Austin, TX',
      website: 'jordantaylor.design',
      summary:
        'User-focused product designer with 7+ years of experience crafting scalable SaaS interfaces, design systems, and data-heavy web workflows. Proven record partnering with engineering and product leadership to lift activation, simplify complex tasks, and ship accessible experiences.',
    },
    experience: [
      {
        id: 'exp-1',
        role: 'Senior Product Designer',
        company: 'Northstar Analytics',
        location: 'Austin, TX',
        startDate: 'Mar 2022',
        endDate: '',
        current: true,
        bullets: [
          'Led the end-to-end redesign of the core reporting dashboard, cutting average time-to-insight by 38% across 14,000+ active accounts.',
          'Architected and maintained a shared Figma-to-React design system with 60+ accessible components adopted by 4 product squads.',
          'Partnered with PMs and engineers to run weekly usability tests, improving trial-to-paid conversion by 19%.',
        ].join('\n'),
      },
      {
        id: 'exp-2',
        role: 'Product Designer',
        company: 'Brightline Studio',
        location: 'Denver, CO',
        startDate: 'Jun 2019',
        endDate: 'Feb 2022',
        current: false,
        bullets: [
          'Designed responsive web and mobile editing tools for creative teams, reaching 4.8/5 average customer satisfaction.',
          'Simplified onboarding flows from 7 steps to 3, reducing first-session drop-off by 27%.',
          'Mentored 2 junior designers through design critiques, prototyping workshops, and handoff reviews.',
        ].join('\n'),
      },
    ],
    education: [
      {
        id: 'edu-1',
        degree: 'B.S. in Human-Computer Interaction',
        school: 'University of Texas at Austin',
        location: 'Austin, TX',
        graduationDate: '2019',
        details: 'Graduated with Honors · Focus on Usability Engineering & Visual Systems',
      },
    ],
    skills: [
      'Product Design',
      'Design Systems',
      'Figma',
      'Prototyping',
      'User Research',
      'Accessibility (WCAG)',
      'HTML & CSS',
      'React Basics',
      'Information Architecture',
    ],
    projects: [
      {
        id: 'proj-1',
        name: 'GridFlow Token Kit',
        roleOrTech: 'Open Source · Figma Variables & CSS',
        link: 'github.com/example/gridflow',
        description:
          'Built a lightweight color, spacing, and typography token kit with dark/light mode presets downloaded by 3,200+ designers.',
      },
    ],
    style: {
      template: 'modern',
      accentColor: '#2563EB',
      pageSize: 'letter',
    },
  };
}

export function createBlankResume(): ResumeData {
  return {
    personal: {
      fullName: '',
      jobTitle: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      summary: '',
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    style: {
      template: 'modern',
      accentColor: '#2563EB',
      pageSize: 'letter',
    },
  };
}

export function parseBulletLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-*]+/, '').trim())
    .filter((line) => line.length > 0);
}

export function parseSkillsInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const piece of raw.split(',')) {
    const trimmed = piece.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  current: boolean
): string {
  const start = startDate.trim();
  const end = current ? 'Present' : endDate.trim();
  if (start && end) return `${start} – ${end}`;
  return start || end;
}

export function getResumePageDimensionsPt(pageSize: ResumePageSize): {
  width: number;
  height: number;
} {
  if (pageSize === 'a4') {
    return { width: 595.28, height: 841.89 };
  }
  return { width: 612, height: 792 };
}

export function buildResumeFilename(fullName: string): string {
  const cleaned = fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${cleaned || 'resume'}-resume.pdf`;
}

export function hexToNormalizedRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return { r: 37 / 255, g: 99 / 255, b: 235 / 255 };
  }
  const r = parseInt(cleaned.slice(0, 2), 16) / 255;
  const g = parseInt(cleaned.slice(2, 4), 16) / 255;
  const b = parseInt(cleaned.slice(4, 6), 16) / 255;
  return { r, g, b };
}

/**
 * Replaces characters outside standard WinAnsi encoding so pdf-lib's built-in
 * Helvetica/Times fonts never throw when exporting user resumes.
 */
export function sanitizePdfText(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, '');
}

/**
 * Greedy word-wrapping utility independent of DOM/canvas so it can be unit-tested
 * and reused cleanly with pdf-lib font.widthOfTextAtSize.
 */
export function wrapTextToWidth(
  text: string,
  maxWidth: number,
  measureWidth: (s: string) => number
): string[] {
  const normalized = sanitizePdfText(text).replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (maxWidth <= 0) return [normalized];

  const words = normalized.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureWidth(candidate) <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
      }
      if (measureWidth(word) <= maxWidth) {
        current = word;
      } else {
        // Hard-break very long tokens (e.g., long URLs)
        let chunk = '';
        for (const ch of word) {
          const next = chunk + ch;
          if (measureWidth(next) <= maxWidth || chunk.length === 0) {
            chunk = next;
          } else {
            lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      }
    }
  }

  if (current) lines.push(current);
  return lines;
}

export function loadStoredResume(): ResumeData {
  try {
    const raw = window.localStorage.getItem(RESUME_STORAGE_KEY);
    if (!raw) return createSampleResume();
    const parsed = JSON.parse(raw) as Partial<ResumeData>;
    if (!parsed || typeof parsed !== 'object' || !parsed.personal || !parsed.style) {
      return createSampleResume();
    }
    const base = createBlankResume();
    return {
      personal: { ...base.personal, ...parsed.personal },
      experience: Array.isArray(parsed.experience) ? parsed.experience : [],
      education: Array.isArray(parsed.education) ? parsed.education : [],
      skills: Array.isArray(parsed.skills) ? parsed.skills.filter((s) => typeof s === 'string') : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      style: { ...base.style, ...parsed.style },
    };
  } catch {
    return createSampleResume();
  }
}

export function saveStoredResume(data: ResumeData): void {
  try {
    window.localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private mode failures
  }
}
