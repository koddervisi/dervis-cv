import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { AlertCircle, CheckCircle2, ChevronDown, FileWarning } from 'lucide-react';
import type { SectionKey } from '../types/cv';
import type { AtsReport } from '../utils/atsScore';
import { AnimatedHeight } from './MotionPrimitives';

interface AtsScoreCardProps {
  report: AtsReport;
  onJumpToSection: (section: SectionKey | 'personal') => void;
}

const RADIUS = 18;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function AtsScoreCard({ report, onJumpToSection }: AtsScoreCardProps) {
  const [expanded, setExpanded] = useState(false);
  const prefersReduced = useReducedMotion();

  const targetScore = useMotionValue(report.score);
  const smoothScore = useSpring(targetScore, { duration: 0.45, bounce: 0 });
  const [displayScore, setDisplayScore] = useState(report.score);

  useEffect(() => {
    targetScore.set(report.score);
    if (prefersReduced) {
      setDisplayScore(report.score);
    }
  }, [report.score, prefersReduced, targetScore]);

  useEffect(() => {
    if (prefersReduced) return;
    return smoothScore.on('change', (latest) => {
      setDisplayScore(Math.round(latest));
    });
  }, [smoothScore, prefersReduced]);

  const strokeColor =
    report.grade === 'strong'
      ? '#0F766E'
      : report.grade === 'good'
        ? '#B45309'
        : '#B91C1C';

  const gradeLabel =
    report.grade === 'strong'
      ? 'ATS Hazır'
      : report.grade === 'good'
        ? 'İyileştirilebilir'
        : 'Eksik Alan Var';

  const dashOffset = CIRCUMFERENCE * (1 - report.score / 100);
  const topTip = report.suggestions[0];

  return (
    <section
      aria-label="Canlı ATS Sağlık Skoru"
      className="border-b border-[#E4E2DA] bg-white px-4 py-3"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {/* Score Ring */}
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
            <svg className="h-11 w-11 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
              <circle
                cx="22"
                cy="22"
                r={RADIUS}
                fill="none"
                stroke="#ECEAE2"
                strokeWidth="3.2"
              />
              <motion.circle
                cx="22"
                cy="22"
                r={RADIUS}
                fill="none"
                stroke={strokeColor}
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                initial={false}
                animate={{ strokeDashoffset: dashOffset }}
                transition={
                  prefersReduced
                    ? { duration: 0.1 }
                    : { duration: 0.45, ease: 'easeOut' }
                }
              />
            </svg>
            <span className="absolute text-[12px] font-semibold tabular-nums text-[#141413]">
              {displayScore}
            </span>
          </div>

          {/* Label & Single-Line Summary */}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[12.5px] font-semibold text-[#141413]">
                ATS Sağlık Skoru
              </span>
              <span
                className="rounded px-1.5 py-0.5 text-[10.5px] font-medium"
                style={{
                  color: strokeColor,
                  backgroundColor:
                    report.grade === 'strong'
                      ? 'rgba(15, 118, 110, 0.09)'
                      : report.grade === 'good'
                        ? 'rgba(180, 83, 9, 0.1)'
                        : 'rgba(185, 28, 28, 0.09)',
                }}
              >
                {gradeLabel}
              </span>
              <span className="text-[11px] tabular-nums text-[#787772]">
                · ~{report.estimatedPages} sayfa
              </span>
            </div>

            {topTip ? (
              <p className="mt-0.5 truncate text-[11.5px] text-[#575652]">
                {topTip.text}
              </p>
            ) : (
              <p className="mt-0.5 truncate text-[11.5px] text-[#0F766E]">
                Tüm temel ATS kontrollerinden geçiyor.
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[#E4E2DA] bg-[#FAF9F6] px-2 py-1 text-[11.5px] font-medium text-[#575652] transition-[background-color,color] duration-150 ease-out hover:bg-[#F2F0E9] hover:text-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
        >
          <span className="tabular-nums">
            {report.suggestions.length > 0
              ? `${report.suggestions.length} öneri`
              : 'Detay'}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ease-out ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      <AnimatedHeight open={expanded}>
        <div className="mt-3 space-y-1.5 border-t border-[#ECEAE2] pt-2.5">
          {report.suggestions.length === 0 ? (
            <div className="flex items-center gap-2 rounded-md bg-[#0F766E]/6 px-2.5 py-2 text-[12px] text-[#0F766E]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>İletişim, metrikler, özet ve sayfa dengesi ATS standartlarında.</span>
            </div>
          ) : (
            report.suggestions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onJumpToSection(s.section)}
                className="flex w-full cursor-pointer items-start gap-2 rounded-md border border-transparent px-2 py-1.5 text-left text-[12px] text-[#3F3E3B] transition-[background-color,border-color] duration-150 ease-out hover:border-[#E4E2DA] hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F766E]"
              >
                {s.severity === 'fail' ? (
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]" />
                ) : (
                  <FileWarning className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                )}
                <span className="leading-snug">{s.text}</span>
              </button>
            ))
          )}
        </div>
      </AnimatedHeight>
    </section>
  );
}
