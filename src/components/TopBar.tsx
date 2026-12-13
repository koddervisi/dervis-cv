import { useRef, type ChangeEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Check,
  Download,
  FileJson,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CvLanguage } from '../types/cv';
import { IconSwap, SPRING_SWAP } from './MotionPrimitives';

interface TopBarProps {
  language: CvLanguage;
  onLanguageChange: (lang: CvLanguage) => void;
  onDownloadPdf: () => void;
  pdfState: 'idle' | 'generating' | 'done' | 'error';
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onLoadSample: () => void;
  onClearAll: () => void;
  statusMessage: string | null;
}

export function TopBar({
  language,
  onLanguageChange,
  onDownloadPdf,
  pdfState,
  onExportJson,
  onImportJson,
  onLoadSample,
  onClearAll,
  statusMessage,
}: TopBarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prefersReduced = useReducedMotion();

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
      e.target.value = '';
    }
  };

  const isGenerating = pdfState === 'generating';

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E2DA] bg-[#F6F5F1]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-3 px-4 lg:px-6">
        {/* Left: Editorial Mark + Trust Line */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border border-[#141413] bg-[#141413] text-[12px] font-semibold tracking-tight text-[#F6F5F1]"
              aria-hidden="true"
            >
              D
            </div>
            <div className="flex items-baseline gap-2.5">
              <h1 className="text-[15px] font-semibold tracking-[-0.02em] text-[#141413]">
                Derviş CV
              </h1>
              <span className="hidden text-[12px] text-[#6B6A65] xl:inline">
                Sunucu yok · Verileriniz tarayıcıdan çıkmaz · 0 TL
              </span>
            </div>
          </div>

          {statusMessage ? (
            <span
              role="status"
              className="hidden rounded border border-[#0F766E]/25 bg-[#0F766E]/8 px-2 py-0.5 text-[11.5px] font-medium text-[#0F766E] md:inline-block"
            >
              {statusMessage}
            </span>
          ) : null}
        </div>

        {/* Right: Controls + Primary Vector PDF Download */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Language Switch (TR / EN) */}
          <div
            role="group"
            aria-label="CV başlık dili"
            className="relative flex items-center rounded-md border border-[#E4E2DA] bg-[#ECEAE2]/75 p-0.5"
          >
            {(['tr', 'en'] as const).map((lang) => {
              const active = language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange(lang)}
                  aria-pressed={active}
                  className={`relative z-10 cursor-pointer rounded-[4px] px-2.5 py-1 text-[11.5px] font-semibold tracking-wide transition-[color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F766E] ${
                    active ? 'text-[#141413]' : 'text-[#6B6A65] hover:text-[#141413]'
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="cv-lang-pill"
                      transition={prefersReduced ? { duration: 0.1 } : SPRING_SWAP}
                      className="absolute inset-0 -z-10 rounded-[4px] bg-white shadow-[0_1px_2px_rgba(20,20,19,0.08)]"
                    />
                  ) : null}
                  {lang.toUpperCase()}
                </button>
              );
            })}
          </div>

          <div className="hidden h-5 w-px bg-[#E4E2DA] sm:block" aria-hidden="true" />

          {/* Sample & Clear */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={onLoadSample}
            title="Gerçekçi Türkçe örnek CV verisini yükle"
            className="hidden cursor-pointer items-center gap-1.5 rounded-md border border-[#E4E2DA] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#141413] transition-[background-color,border-color] duration-150 ease-out hover:border-[#D3D0C5] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] md:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" />
            <span>Örnek Doldur</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={onClearAll}
            title="Tüm alanları temizle"
            className="hidden cursor-pointer items-center gap-1.5 rounded-md border border-[#E4E2DA] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#575652] transition-[background-color,border-color,color] duration-150 ease-out hover:border-[#D3D0C5] hover:bg-[#FAF9F6] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] lg:inline-flex"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Temizle</span>
          </motion.button>

          {/* JSON Backup & Restore */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={onExportJson}
            title="CV verisini JSON olarak yedekle"
            aria-label="JSON Yedekle"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E4E2DA] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#575652] transition-[background-color,border-color,color] duration-150 ease-out hover:border-[#D3D0C5] hover:bg-[#FAF9F6] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
          >
            <FileJson className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Yedekle</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={() => fileInputRef.current?.click()}
            title="JSON yedeğinden geri yükle"
            aria-label="JSON Geri Yükle"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E4E2DA] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#575652] transition-[background-color,border-color,color] duration-150 ease-out hover:border-[#D3D0C5] hover:bg-[#FAF9F6] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Geri Yükle</span>
          </motion.button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Primary Vector PDF Export CTA */}
          <motion.button
            type="button"
            disabled={isGenerating}
            whileTap={isGenerating ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            onClick={onDownloadPdf}
            className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#0F766E] px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition-[background-color,opacity] duration-150 ease-out hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <IconSwap iconKey={pdfState} className="h-3.5 w-3.5">
              {pdfState === 'generating' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : pdfState === 'done' ? (
                <Check className="h-3.5 w-3.5" />
              ) : pdfState === 'error' ? (
                <RotateCcw className="h-3.5 w-3.5" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
            </IconSwap>
            <span>
              {pdfState === 'generating'
                ? 'Hazırlanıyor…'
                : pdfState === 'done'
                  ? 'PDF İndirildi'
                  : pdfState === 'error'
                    ? 'Tekrar Dene'
                    : 'PDF İndir'}
            </span>
          </motion.button>
        </div>
      </div>

      {/* Compact Trust Strip on smaller screens */}
      <div className="flex items-center justify-between border-t border-[#E4E2DA]/80 bg-[#FAF9F6] px-4 py-1 text-[11px] text-[#6B6A65] xl:hidden">
        <span>Sunucu yok · Verileriniz tarayıcıdan çıkmaz · 0 TL</span>
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onLoadSample}
            className="cursor-pointer font-medium text-[#0F766E] underline-offset-2 hover:underline"
          >
            Örnek
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onClearAll}
            className="cursor-pointer font-medium text-[#575652] underline-offset-2 hover:underline"
          >
            Temizle
          </button>
        </div>
      </div>
    </header>
  );
}
