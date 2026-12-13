import { DEFAULT_SECTION_ORDER, createSampleCv } from '../data/sampleCv';
import type { CvDocument, SectionKey } from '../types/cv';

const STORAGE_KEY = 'dervis-cv:document:v1';

const VALID_SECTIONS = new Set<SectionKey>(DEFAULT_SECTION_ORDER);

function normalizeSectionOrder(raw: unknown): SectionKey[] {
  if (!Array.isArray(raw)) return [...DEFAULT_SECTION_ORDER];
  const unique: SectionKey[] = [];
  for (const key of raw) {
    if (typeof key === 'string' && VALID_SECTIONS.has(key as SectionKey) && !unique.includes(key as SectionKey)) {
      unique.push(key as SectionKey);
    }
  }
  for (const fallback of DEFAULT_SECTION_ORDER) {
    if (!unique.includes(fallback)) unique.push(fallback);
  }
  return unique;
}

export function validateCvImport(parsed: unknown): CvDocument | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const data = parsed as Partial<CvDocument>;
  if (!data.personal || typeof data.personal !== 'object') return null;

  const base = createSampleCv();
  return {
    version: 1,
    language: data.language === 'en' ? 'en' : 'tr',
    templateId:
      data.templateId === 'editorial' || data.templateId === 'technical'
        ? data.templateId
        : 'classic',
    sectionOrder: normalizeSectionOrder(data.sectionOrder),
    personal: {
      fullName: String(data.personal.fullName ?? ''),
      title: String(data.personal.title ?? ''),
      email: String(data.personal.email ?? ''),
      phone: String(data.personal.phone ?? ''),
      location: String(data.personal.location ?? ''),
      linkedin: String(data.personal.linkedin ?? ''),
      github: String(data.personal.github ?? ''),
      website: String(data.personal.website ?? ''),
      photoDataUrl: String(data.personal.photoDataUrl ?? ''),
    },
    summary: typeof data.summary === 'string' ? data.summary : '',
    experience: Array.isArray(data.experience) ? data.experience : base.experience,
    education: Array.isArray(data.education) ? data.education : base.education,
    skills: Array.isArray(data.skills)
      ? data.skills.filter((s): s is string => typeof s === 'string')
      : [],
    projects: Array.isArray(data.projects) ? data.projects : [],
    certifications: Array.isArray(data.certifications) ? data.certifications : [],
    languages: Array.isArray(data.languages) ? data.languages : [],
  };
}

export function loadCvFromStorage(): CvDocument {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSampleCv();
    const validated = validateCvImport(JSON.parse(raw));
    return validated ?? createSampleCv();
  } catch {
    return createSampleCv();
  }
}

export function saveCvToStorage(cv: CvDocument): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
  } catch {
    // Ignore quota errors (e.g., private browsing or oversized photo)
  }
}

export function downloadJsonBackup(cv: CvDocument): void {
  const safeName = (cv.personal.fullName || 'dervis-cv')
    .toLowerCase()
    .replace(/[^a-z0-9ğüşıöç]+/gi, '-')
    .replace(/^-|-$/g, '');
  const blob = new Blob([JSON.stringify(cv, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName || 'dervis-cv'}-yedek.json`;
  a.click();
  URL.revokeObjectURL(url);
}
