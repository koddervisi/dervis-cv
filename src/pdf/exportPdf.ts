import { pdf } from '@react-pdf/renderer';
import type { CvDocument } from '../types/cv';
import { CvPdfDocument } from './CvPdfDocument';
import { registerPdfFonts } from './fonts';

function buildPdfFilename(cv: CvDocument): string {
  const base = (cv.personal.fullName || 'ozgecmis')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9ğüşıöçĞÜŞİÖÇ_-]/g, '');
  const langSuffix = cv.language.toUpperCase();
  return `${base || 'dervis-cv'}-CV-${langSuffix}.pdf`;
}

export async function downloadVectorPdf(cv: CvDocument): Promise<void> {
  const baseUrl = import.meta.env.BASE_URL || '/';
  registerPdfFonts(`${baseUrl.replace(/\/$/, '')}/fonts`);

  const blob = await pdf(CvPdfDocument({ cv })).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildPdfFilename(cv);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
