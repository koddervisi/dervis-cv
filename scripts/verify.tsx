import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderToBuffer } from '@react-pdf/renderer';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createEmptyCv, createSampleCv } from '../src/data/sampleCv';
import { CvPdfDocument } from '../src/pdf/CvPdfDocument';
import { registerPdfFonts } from '../src/pdf/fonts';
import type { TemplateId } from '../src/types/cv';
import { evaluateAts } from '../src/utils/atsScore';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fontsDir = path.resolve(__dirname, '../public/fonts');

async function extractPdfText(buffer: Buffer): Promise<{ pages: number; text: string }> {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: false,
    disableFontFace: true,
    verbosity: 0,
  });
  const doc = await loadingTask.promise;
  const parts: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    parts.push(
      content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' '),
    );
  }
  const pages = doc.numPages;
  await loadingTask.destroy();
  return { pages, text: parts.join('\n') };
}

async function main() {
  // 1. ATS rule engine checks
  const sample = createSampleCv();
  const sampleReport = evaluateAts(sample);
  assert.ok(
    sampleReport.score >= 85,
    `Expected sample CV ATS score >= 85, got ${sampleReport.score}`,
  );
  assert.equal(sampleReport.grade, 'strong');

  const emptyReport = evaluateAts(createEmptyCv());
  assert.ok(
    emptyReport.score <= 25,
    `Expected empty CV ATS score <= 25, got ${emptyReport.score}`,
  );
  assert.ok(emptyReport.suggestions.length >= 4, 'Expected actionable suggestions on empty CV');

  const withPhoto = {
    ...sample,
    personal: { ...sample.personal, photoDataUrl: 'data:image/jpeg;base64,AA==' },
  };
  const photoReport = evaluateAts(withPhoto);
  assert.ok(
    photoReport.suggestions.some((s) => s.id === 'photo-ats'),
    'Expected ATS photo warning suggestion when photo is attached',
  );

  // 2. Vector PDF generation + Turkish glyph extraction across all 3 templates
  registerPdfFonts(fontsDir);

  const turkishProbe = 'ĞÜŞİÖÇ ğüşıöç — İstanbul Çağıl Özdemir';
  const templates: TemplateId[] = ['classic', 'editorial', 'technical'];

  for (const templateId of templates) {
    const cv = {
      ...createSampleCv(),
      templateId,
      summary: `${sample.summary} (${turkishProbe})`,
    };
    const buffer = await renderToBuffer(CvPdfDocument({ cv }));
    assert.ok(buffer.length > 5000, `PDF too small for ${templateId}: ${buffer.length} bytes`);
    assert.equal(buffer.subarray(0, 5).toString('ascii'), '%PDF-', 'Missing %PDF- header');

    const { pages, text } = await extractPdfText(buffer);
    assert.ok(pages >= 1, `Expected >= 1 PDF page for ${templateId}`);

    for (const ch of ['ğ', 'ü', 'ş', 'ı', 'ö', 'ç', 'İ', 'Ğ', 'Ş', 'Ü', 'Ö', 'Ç']) {
      assert.ok(
        text.includes(ch),
        `Template "${templateId}" PDF extracted text is missing Turkish character "${ch}"`,
      );
    }
    assert.ok(
      text.includes('Deniz Çağıl Özdemir'),
      `Template "${templateId}" PDF missing full name text`,
    );
    assert.ok(
      text.includes('İstanbul Teknik Üniversitesi'),
      `Template "${templateId}" PDF missing Turkish university name`,
    );

    console.log(
      `[PASS] PDF (${templateId}): ${buffer.length} bytes, ${pages} page(s), all Turkish glyphs selectable`,
    );
  }

  // 3. Verify English headings switch in PDF
  const enCv = { ...createSampleCv(), language: 'en' as const };
  const enBuf = await renderToBuffer(CvPdfDocument({ cv: enCv }));
  const { text: enText } = await extractPdfText(enBuf);
  assert.ok(enText.includes('Work Experience') || enText.includes('WORK EXPERIENCE'));
  assert.ok(enText.includes('Present'));
  console.log(`[PASS] PDF (en headings): ${enBuf.length} bytes, English headings verified`);

  console.log('[PASS] ATS engine & vector PDF Turkish verification succeeded.');
}

main().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
