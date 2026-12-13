import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion, useReducedMotion } from 'motion/react';
import { Eye, PenLine } from 'lucide-react';
import { EditorPanel } from './components/EditorPanel';
import { SPRING_SWAP } from './components/MotionPrimitives';
import { PreviewStage } from './components/PreviewStage';
import { TopBar } from './components/TopBar';
import { createEmptyCv, createSampleCv } from './data/sampleCv';
import type { CvDocument, CvLanguage } from './types/cv';
import { evaluateAts } from './utils/atsScore';
import {
  downloadJsonBackup,
  loadCvFromStorage,
  saveCvToStorage,
  validateCvImport,
} from './utils/storage';

export function App() {
  const [cv, setCv] = useState<CvDocument>(() => loadCvFromStorage());
  const [pdfState, setPdfState] = useState<'idle' | 'generating' | 'done' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const statusTimerRef = useRef<number | null>(null);
  const pdfTimerRef = useRef<number | null>(null);
  const prefersReduced = useReducedMotion();

  const flashStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => setStatusMessage(null), 3200);
  }, []);

  useEffect(() => {
    saveCvToStorage(cv);
  }, [cv]);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
      if (pdfTimerRef.current) window.clearTimeout(pdfTimerRef.current);
    };
  }, []);

  const atsReport = useMemo(() => evaluateAts(cv), [cv]);

  const handleLanguageChange = (language: CvLanguage) => {
    setCv((prev) => ({ ...prev, language }));
  };

  const handleDownloadPdf = async () => {
    if (pdfState === 'generating') return;
    setPdfState('generating');
    try {
      const { downloadVectorPdf } = await import('./pdf/exportPdf');
      await downloadVectorPdf(cv);
      setPdfState('done');
      flashStatus('Vektörel ATS PDF indirildi');
      if (pdfTimerRef.current) window.clearTimeout(pdfTimerRef.current);
      pdfTimerRef.current = window.setTimeout(() => setPdfState('idle'), 2200);
    } catch (err) {
      console.error('PDF generation failed:', err);
      setPdfState('error');
      flashStatus('PDF oluşturulurken hata oluştu');
    }
  };

  const handleExportJson = () => {
    downloadJsonBackup(cv);
    flashStatus('JSON yedeği indirildi');
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const validated = validateCvImport(JSON.parse(text));
      if (!validated) {
        flashStatus('Geçersiz CV yedek dosyası');
        return;
      }
      setCv(validated);
      flashStatus('JSON yedeği geri yüklendi');
    } catch {
      flashStatus('JSON dosyası okunamadı');
    }
  };

  const handleLoadSample = () => {
    setCv((prev) => ({
      ...createSampleCv(),
      templateId: prev.templateId,
      language: prev.language,
    }));
    flashStatus('Türkçe örnek CV yüklendi');
  };

  const handleClearAll = () => {
    setCv((prev) => ({
      ...createEmptyCv(),
      templateId: prev.templateId,
      language: prev.language,
    }));
    flashStatus('Tüm alanlar temizlendi');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col bg-[#F6F5F1] text-[#141413]">
        <TopBar
          language={cv.language}
          onLanguageChange={handleLanguageChange}
          onDownloadPdf={handleDownloadPdf}
          pdfState={pdfState}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onLoadSample={handleLoadSample}
          onClearAll={handleClearAll}
          statusMessage={statusMessage}
        />

        {/* Mobile / Tablet Pane Switcher */}
        <div className="flex border-b border-[#E4E2DA] bg-[#FAF9F6] p-1.5 lg:hidden">
          {([
            { id: 'editor', label: 'Editör', icon: PenLine },
            { id: 'preview', label: 'A4 Önizleme', icon: Eye },
          ] as const).map((pane) => {
            const Icon = pane.icon;
            const active = mobilePane === pane.id;
            return (
              <button
                key={pane.id}
                type="button"
                onClick={() => setMobilePane(pane.id)}
                className={`relative z-10 flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 text-[12.5px] font-medium transition-[color] duration-150 ease-out ${
                  active ? 'text-[#141413]' : 'text-[#6B6A65]'
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="mobile-pane-pill"
                    transition={prefersReduced ? { duration: 0.1 } : SPRING_SWAP}
                    className="absolute inset-0 -z-10 rounded-md bg-white shadow-[0_1px_2px_rgba(20,20,19,0.08)]"
                  />
                ) : null}
                <Icon className="h-3.5 w-3.5" />
                <span>{pane.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Split Studio */}
        <main className="mx-auto grid w-full max-w-[1680px] flex-1 grid-cols-1 lg:h-[calc(100dvh-56px)] lg:grid-cols-[minmax(440px,530px)_1fr] lg:overflow-hidden">
          <div
            className={`${
              mobilePane === 'editor' ? 'block' : 'hidden'
            } h-full overflow-hidden lg:block`}
          >
            <EditorPanel cv={cv} onChangeCv={setCv} atsReport={atsReport} />
          </div>

          <div
            className={`${
              mobilePane === 'preview' ? 'block' : 'hidden'
            } h-full overflow-hidden lg:block`}
          >
            <PreviewStage cv={cv} estimatedPages={atsReport.estimatedPages} />
          </div>
        </main>
      </div>
    </MotionConfig>
  );
}

export default App;
