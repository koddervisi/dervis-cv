import type { CvDocument, SectionKey } from '../types/cv';

export type AtsSeverity = 'pass' | 'warn' | 'fail';

export interface AtsCheck {
  id: string;
  label: string;
  status: AtsSeverity;
  points: number;
  maxPoints: number;
  tip: string;
}

export interface AtsReport {
  score: number;
  grade: 'strong' | 'good' | 'needs_work';
  estimatedPages: number;
  pageFillRatio: number;
  checks: AtsCheck[];
  suggestions: { id: string; severity: 'warn' | 'fail'; text: string; section: SectionKey | 'personal' }[];
}

const METRIC_REGEX = /(\d+[.,]?\d*\s?(%|ms|sn|s\b|dk|saat|x|kat|tl|usd|eur|\$|€|₺|mb|gb|tb|k\+|m\+|\+|kişi|kullanıcı|ekip|yıl|ay|proje|sevkiyat))|%\s?\d+/i;

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function estimatePageUsage(cv: CvDocument): { pages: number; fillRatio: number } {
  // Approximate vertical units calibrated to a standard A4 ATS sheet (~56 readable lines).
  let units = 6; // Header block
  if (cv.summary.trim()) {
    units += 2.5 + Math.ceil(cv.summary.trim().length / 95);
  }
  if (cv.experience.length > 0) {
    units += 2;
    for (const exp of cv.experience) {
      units += 2.4;
      for (const b of exp.bullets) {
        if (b.trim()) units += Math.max(1, Math.ceil(b.trim().length / 88));
      }
    }
  }
  if (cv.projects.length > 0) {
    units += 2;
    for (const p of cv.projects) {
      units += 2;
      if (p.summary.trim()) units += Math.ceil(p.summary.trim().length / 92);
      for (const h of p.highlights) {
        if (h.trim()) units += Math.max(1, Math.ceil(h.trim().length / 88));
      }
    }
  }
  if (cv.education.length > 0) {
    units += 2 + cv.education.length * 2.3;
  }
  if (cv.skills.length > 0) {
    units += 2 + Math.ceil(cv.skills.join(', ').length / 90);
  }
  if (cv.certifications.length > 0 || cv.languages.length > 0) {
    units += 2 + cv.certifications.length * 1.3 + (cv.languages.length > 0 ? 1.5 : 0);
  }

  const singlePageCapacity = cv.templateId === 'technical' ? 62 : 55;
  const fillRatio = units / singlePageCapacity;
  const pages = Math.max(1, Math.ceil(fillRatio - 0.04));
  return { pages, fillRatio };
}

export function evaluateAts(cv: CvDocument): AtsReport {
  const checks: AtsCheck[] = [];
  const suggestions: AtsReport['suggestions'] = [];

  // 1. Contact completeness (25 pts)
  const { fullName, title, email, phone, location, linkedin, github, website, photoDataUrl } =
    cv.personal;
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const hasPhone = phone.replace(/\D/g, '').length >= 7;
  const hasLink = Boolean(linkedin.trim() || github.trim() || website.trim());
  let contactPts = 0;
  if (fullName.trim().length >= 3) contactPts += 6;
  if (title.trim().length >= 3) contactPts += 4;
  if (hasEmail) contactPts += 6;
  if (hasPhone) contactPts += 4;
  if (location.trim().length >= 2) contactPts += 2;
  if (hasLink) contactPts += 3;

  const missingContacts: string[] = [];
  if (fullName.trim().length < 3) missingContacts.push('ad soyad');
  if (!hasEmail) missingContacts.push('geçerli e-posta');
  if (!hasPhone) missingContacts.push('telefon');
  if (!hasLink) missingContacts.push('LinkedIn/GitHub linki');

  const contactStatus: AtsSeverity =
    contactPts >= 22 ? 'pass' : contactPts >= 15 ? 'warn' : 'fail';
  const contactTip =
    missingContacts.length === 0
      ? 'Tüm temel iletişim alanları eksiksiz.'
      : `Eksik iletişim bilgisini tamamlayın: ${missingContacts.join(', ')}.`;

  checks.push({
    id: 'contact',
    label: 'İletişim Bilgileri',
    status: contactStatus,
    points: contactPts,
    maxPoints: 25,
    tip: contactTip,
  });
  if (contactStatus !== 'pass') {
    suggestions.push({
      id: 'contact',
      severity: contactStatus,
      text: contactTip,
      section: 'personal',
    });
  }

  // 2. Summary quality & length (15 pts)
  const summaryWords = countWords(cv.summary);
  let summaryPts = 0;
  let summaryStatus: AtsSeverity = 'fail';
  let summaryTip = '25–75 kelime arası, rolünüze odaklı bir özet yazın.';
  if (summaryWords >= 22 && summaryWords <= 85) {
    summaryPts = 15;
    summaryStatus = 'pass';
    summaryTip = `Özet uzunluğu ideal (${summaryWords} kelime).`;
  } else if (summaryWords > 0 && summaryWords < 22) {
    summaryPts = 8;
    summaryStatus = 'warn';
    summaryTip = `Özet kısa (${summaryWords} kelime); uzmanlık ve etkiyi 2–3 cümleye çıkarın.`;
  } else if (summaryWords > 85) {
    summaryPts = 10;
    summaryStatus = 'warn';
    summaryTip = `Özet uzun (${summaryWords} kelime); ilk tarama için 75 kelimenin altına indirin.`;
  }

  checks.push({
    id: 'summary',
    label: 'Profesyonel Özet',
    status: summaryStatus,
    points: summaryPts,
    maxPoints: 15,
    tip: summaryTip,
  });
  if (summaryStatus !== 'pass') {
    suggestions.push({
      id: 'summary',
      severity: summaryStatus,
      text: summaryTip,
      section: 'summary',
    });
  }

  // 3. Measurable metrics in bullets (25 pts)
  const allBullets = [
    ...cv.experience.flatMap((e) => e.bullets),
    ...cv.projects.flatMap((p) => p.highlights),
  ]
    .map((b) => b.trim())
    .filter(Boolean);

  const metricBullets = allBullets.filter((b) => METRIC_REGEX.test(b));
  let metricPts = 0;
  let metricStatus: AtsSeverity = 'fail';
  let metricTip = 'Deneyim maddelerine %, süre, hacim veya sayısal sonuç ekleyin.';

  if (allBullets.length === 0) {
    metricPts = 0;
    metricStatus = 'fail';
    metricTip = 'İş deneyimi veya projelere ölçülebilir başarı maddeleri ekleyin.';
  } else {
    const ratio = metricBullets.length / allBullets.length;
    if (metricBullets.length >= 3 && ratio >= 0.4) {
      metricPts = 25;
      metricStatus = 'pass';
      metricTip = `${metricBullets.length}/${allBullets.length} madde somut rakam ve metrik içeriyor.`;
    } else if (metricBullets.length >= 1) {
      metricPts = Math.round(10 + Math.min(1, ratio / 0.4) * 12);
      metricStatus = 'warn';
      metricTip = `Yalnızca ${metricBullets.length} maddede rakam var; en az 3 maddede %, süre veya tutar belirtin.`;
    } else {
      metricPts = 5;
      metricStatus = 'fail';
      metricTip = 'Maddelerde sayısal etki yok; "%, ms, adet, TL" gibi ölçülebilir metrikler ekleyin.';
    }
  }

  checks.push({
    id: 'metrics',
    label: 'Ölçülebilir Metrikler',
    status: metricStatus,
    points: metricPts,
    maxPoints: 25,
    tip: metricTip,
  });
  if (metricStatus !== 'pass') {
    suggestions.push({
      id: 'metrics',
      severity: metricStatus,
      text: metricTip,
      section: 'experience',
    });
  }

  // 4. Core section completeness (20 pts)
  const hasExp = cv.experience.some((e) => e.role.trim() || e.company.trim());
  const hasEdu = cv.education.some((e) => e.school.trim() || e.field.trim());
  const hasSkills = cv.skills.length >= 5;
  const hasSomeSkills = cv.skills.length > 0;
  let sectionPts = 0;
  if (hasExp) sectionPts += 8;
  if (hasEdu) sectionPts += 6;
  if (hasSkills) sectionPts += 6;
  else if (hasSomeSkills) sectionPts += 3;

  const missingSections: string[] = [];
  if (!hasExp) missingSections.push('İş Deneyimi');
  if (!hasEdu) missingSections.push('Eğitim');
  if (!hasSkills) missingSections.push(hasSomeSkills ? 'Yetenekler (en az 5 etiket)' : 'Yetenekler');

  const sectionStatus: AtsSeverity =
    sectionPts === 20 ? 'pass' : sectionPts >= 12 ? 'warn' : 'fail';
  const sectionTip =
    missingSections.length === 0
      ? 'Deneyim, eğitim ve yetenek bölümleri dengeli dolu.'
      : `Boş veya zayıf temel bölüm: ${missingSections.join(', ')}.`;

  checks.push({
    id: 'sections',
    label: 'Bölüm Doluluğu',
    status: sectionStatus,
    points: sectionPts,
    maxPoints: 20,
    tip: sectionTip,
  });
  if (sectionStatus !== 'pass') {
    const targetSection: SectionKey = !hasExp
      ? 'experience'
      : !hasEdu
        ? 'education'
        : 'skills';
    suggestions.push({
      id: 'sections',
      severity: sectionStatus,
      text: sectionTip,
      section: targetSection,
    });
  }

  // 5. Page overflow & readability (15 pts)
  const { pages, fillRatio } = estimatePageUsage(cv);
  let pagePts = 15;
  let pageStatus: AtsSeverity = 'pass';
  let pageTip = 'İçerik tek A4 sayfasına dengeli sığıyor.';

  if (fillRatio < 0.35) {
    pagePts = 8;
    pageStatus = 'warn';
    pageTip = 'CV sayfası çok boş görünüyor; proje veya deneyim detaylarını zenginleştirin.';
  } else if (pages === 2 && fillRatio <= 1.2) {
    pagePts = 10;
    pageStatus = 'warn';
    pageTip = 'İçerik 2. sayfaya az farkla taşıyor; 1–2 satır kısaltarak tek sayfaya sığdırın.';
  } else if (pages > 2) {
    pagePts = 7;
    pageStatus = 'fail';
    pageTip = `Tahmini ${pages} sayfa — ATS ve işe alımcılar için 1–2 sayfada yoğunlaştırın.`;
  }

  // Slight advisory penalty if photo is attached (ATS best practice)
  if (photoDataUrl) {
    pagePts = Math.max(0, pagePts - 3);
    suggestions.push({
      id: 'photo-ats',
      severity: 'warn',
      text: 'Fotoğraf eklendi: ABD/AB ve sıkı ATS başvurularında fotoğrafı kaldırmanız önerilir.',
      section: 'personal',
    });
  }

  checks.push({
    id: 'layout',
    label: 'Sayfa Dengesi & ATS Yapısı',
    status: pageStatus,
    points: pagePts,
    maxPoints: 15,
    tip: pageTip,
  });
  if (pageStatus !== 'pass') {
    suggestions.push({
      id: 'layout',
      severity: pageStatus,
      text: pageTip,
      section: 'experience',
    });
  }

  const score = Math.min(
    100,
    Math.max(
      0,
      checks.reduce((acc, c) => acc + c.points, 0),
    ),
  );
  const grade: AtsReport['grade'] =
    score >= 82 ? 'strong' : score >= 60 ? 'good' : 'needs_work';

  return {
    score,
    grade,
    estimatedPages: pages,
    pageFillRatio: fillRatio,
    checks,
    suggestions,
  };
}
