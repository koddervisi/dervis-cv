import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Maximize2, Minimize2, Minus, Plus, RotateCcw } from 'lucide-react';
import { TEMPLATE_META } from '../data/i18n';
import type { CvDocument } from '../types/cv';
import { A4Sheet, A4_HEIGHT_PX, A4_WIDTH_PX } from './A4Sheet';

interface PreviewStageProps {
  cv: CvDocument;
  estimatedPages: number;
}

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 1.3;

export function PreviewStage({ cv, estimatedPages }: PreviewStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.8);
  const [autoFit, setAutoFit] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !autoFit) return;

    const recalc = () => {
      const availableWidth = el.clientWidth - 48;
      if (availableWidth <= 0) return;
      const fitted = Math.min(1, Math.max(MIN_ZOOM, availableWidth / A4_WIDTH_PX));
      setZoom(Number(fitted.toFixed(2)));
    };
    recalc();

    const ro = new ResizeObserver(recalc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [autoFit]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fullscreen]);

  const adjustZoom = (delta: number) => {
    setAutoFit(false);
    setZoom((prev) => Number(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev + delta)).toFixed(2)));
  };

  const resetFit = () => {
    setAutoFit(true);
    const el = containerRef.current;
    if (el) {
      const fitted = Math.min(1, Math.max(MIN_ZOOM, (el.clientWidth - 48) / A4_WIDTH_PX));
      setZoom(Number(fitted.toFixed(2)));
    }
  };

  return (
    <>
      <div className="flex h-full flex-col bg-[#ECEAE2]">
        {/* Preview Stage Toolbar */}
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-[#DEDCD2] bg-[#F3F1EA] px-4">
          <div className="flex items-center gap-2 text-[12px] text-[#575652]">
            <span className="font-medium text-[#141413]">
              {TEMPLATE_META[cv.templateId].name}
            </span>
            <span aria-hidden="true" className="text-[#B7B4AA]">
              ·
            </span>
            <span className="tabular-nums">A4 (210 × 297 mm)</span>
            <span aria-hidden="true" className="hidden text-[#B7B4AA] sm:inline">
              ·
            </span>
            <span
              className={`hidden tabular-nums sm:inline ${
                estimatedPages > 1 ? 'font-medium text-[#B45309]' : 'text-[#575652]'
              }`}
            >
              Tahmini {estimatedPages} sayfa
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => adjustZoom(-0.1)}
              aria-label="Uzaklaştır"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#DEDCD2] bg-white text-[#575652] transition-[background-color,color] duration-150 ease-out hover:bg-[#FAF9F6] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F766E]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetFit}
              title="Genişliğe sığdır"
              className="flex h-7 min-w-[54px] cursor-pointer items-center justify-center gap-1 rounded border border-[#DEDCD2] bg-white px-2 text-[11.5px] font-medium tabular-nums text-[#141413] transition-[background-color] duration-150 ease-out hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F766E]"
            >
              <span>{Math.round(zoom * 100)}%</span>
            </button>
            <button
              type="button"
              onClick={() => adjustZoom(0.1)}
              aria-label="Yakınlaştır"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#DEDCD2] bg-white text-[#575652] transition-[background-color,color] duration-150 ease-out hover:bg-[#FAF9F6] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F766E]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>

            {!autoFit ? (
              <button
                type="button"
                onClick={resetFit}
                title="Ekrana sığdır"
                aria-label="Ekrana sığdır"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#DEDCD2] bg-white text-[#575652] transition-[background-color,color] duration-150 ease-out hover:bg-[#FAF9F6] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F766E]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            ) : null}

            <div className="mx-1 h-4 w-px bg-[#DEDCD2]" aria-hidden="true" />

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              onClick={() => setFullscreen(true)}
              className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded border border-[#DEDCD2] bg-white px-2.5 text-[11.5px] font-medium text-[#141413] transition-[background-color] duration-150 ease-out hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F766E]"
            >
              <Maximize2 className="h-3.5 w-3.5 text-[#575652]" />
              <span className="hidden sm:inline">Tam Ekran</span>
            </motion.button>
          </div>
        </div>

        {/* Scrollable Paper Desk */}
        <div
          ref={containerRef}
          className="flex-1 overflow-auto px-6 py-7"
        >
          <div className="mx-auto flex justify-center">
            <div
              style={{
                width: Math.round(A4_WIDTH_PX * zoom),
                minHeight: Math.round(A4_HEIGHT_PX * zoom),
              }}
            >
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top left',
                  width: A4_WIDTH_PX,
                }}
              >
                <A4Sheet cv={cv} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen A4 Preview Modal */}
      <AnimatePresence>
        {fullscreen ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Tam ekran A4 CV önizlemesi"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex flex-col bg-[#141413]/75 backdrop-blur-[2px]"
            onClick={(e) => {
              if (e.target === e.currentTarget) setFullscreen(false);
            }}
          >
            <div className="flex h-12 shrink-0 items-center justify-between border-b border-white/10 bg-[#141413]/90 px-5 text-white">
              <div className="flex items-center gap-2.5 text-[12.5px]">
                <span className="font-semibold">Tam Ekran A4 Önizleme</span>
                <span className="text-white/50">·</span>
                <span className="text-white/75">{TEMPLATE_META[cv.templateId].name}</span>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                onClick={() => setFullscreen(false)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-3 py-1 text-[12px] font-medium text-white transition-[background-color] duration-150 ease-out hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Kapat (Esc)</span>
              </motion.button>
            </div>

            <div
              className="flex-1 overflow-auto p-6 sm:p-10"
              onClick={(e) => {
                if (e.target === e.currentTarget) setFullscreen(false);
              }}
            >
              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="mx-auto w-fit"
              >
                <A4Sheet cv={cv} />
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
