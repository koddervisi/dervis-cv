import type { CvLanguage, SectionKey, TemplateId } from '../types/cv';

export interface CvHeadings {
  summary: string;
  experience: string;
  education: string;
  skills: string;
  projects: string;
  credentials: string;
  certifications: string;
  languages: string;
  present: string;
  gpa: string;
}

export const CV_HEADINGS: Record<CvLanguage, CvHeadings> = {
  tr: {
    summary: 'Profesyonel Özet',
    experience: 'İş Deneyimi',
    education: 'Eğitim',
    skills: 'Yetenekler',
    projects: 'Seçili Projeler',
    credentials: 'Sertifikalar ve Diller',
    certifications: 'Sertifikalar',
    languages: 'Diller',
    present: 'Halen',
    gpa: 'GANO',
  },
  en: {
    summary: 'Professional Summary',
    experience: 'Work Experience',
    education: 'Education',
    skills: 'Skills',
    projects: 'Selected Projects',
    credentials: 'Certifications & Languages',
    certifications: 'Certifications',
    languages: 'Languages',
    present: 'Present',
    gpa: 'GPA',
  },
};

export const EDITOR_SECTION_LABELS: Record<SectionKey | 'personal', string> = {
  personal: 'Kişisel Bilgiler',
  summary: 'Özet',
  experience: 'İş Deneyimi',
  education: 'Eğitim',
  skills: 'Yetenekler',
  projects: 'Projeler',
  credentials: 'Sertifikalar & Diller',
};

export const TEMPLATE_META: Record<
  TemplateId,
  { name: string; subtitle: string; badge: string }
> = {
  classic: {
    name: 'Klasik ATS',
    subtitle: 'Tek sütun, kurumsal ve global başvurular için en yüksek uyumluluk',
    badge: 'Kurumsal',
  },
  editorial: {
    name: 'Editoryal',
    subtitle: 'Serif başlık hiyerarşisi ve ince ayırıcı çizgilerle rafine düzen',
    badge: 'Tipografik',
  },
  technical: {
    name: 'Minimal Teknik',
    subtitle: 'Yazılım ve mühendislik rolleri için yoğun, hızlı taranan düzen',
    badge: 'Mühendislik',
  },
};
