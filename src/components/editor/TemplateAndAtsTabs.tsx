import { Reorder, motion, useDragControls } from 'motion/react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  FileWarning,
  GripVertical,
} from 'lucide-react';
import { EDITOR_SECTION_LABELS, TEMPLATE_META } from '../../data/i18n';
import type { SectionKey, TemplateId } from '../../types/cv';
import type { AtsReport } from '../../utils/atsScore';
import { SPRING_SWAP } from '../MotionPrimitives';

function TemplateMiniSchematic({ id }: { id: TemplateId }) {
  if (id === 'classic') {
    return (
      <div className="h-16 w-12 shrink-0 rounded-[3px] border border-[#E4E2DA] bg-white p-1.5">
        <div className="h-1.5 w-7 rounded-[1px] bg-[#141413]" />
        <div className="mt-1 h-[1px] w-full bg-[#141413]" />
        <div className="mt-1.5 h-1 w-5 bg-[#575652]" />
        <div className="mt-1 space-y-0.5">
          <div className="h-[2px] w-full bg-[#D6D3C8]" />
          <div className="h-[2px] w-4/5 bg-[#D6D3C8]" />
        </div>
        <div className="mt-1.5 h-1 w-6 bg-[#575652]" />
        <div className="mt-1 space-y-0.5">
          <div className="h-[2px] w-full bg-[#D6D3C8]" />
          <div className="h-[2px] w-3/4 bg-[#D6D3C8]" />
        </div>
      </div>
    );
  }
  if (id === 'editorial') {
    return (
      <div className="h-16 w-12 shrink-0 rounded-[3px] border border-[#E4E2DA] bg-white p-1.5">
        <div className="font-editorial text-[6.5px] font-semibold leading-none text-[#141413]">
          Aa
        </div>
        <div className="mt-1 h-[1px] w-full bg-[#D6D3C8]" />
        <div className="mt-1.5 h-1 w-5 rounded-[1px] bg-[#0F766E]" />
        <div className="mt-1 space-y-0.5">
          <div className="h-[2px] w-full bg-[#D6D3C8]" />
          <div className="h-[2px] w-5/6 bg-[#D6D3C8]" />
        </div>
        <div className="mt-1.5 h-1 w-4 rounded-[1px] bg-[#0F766E]" />
        <div className="mt-1 h-[2px] w-full bg-[#D6D3C8]" />
      </div>
    );
  }
  return (
    <div className="h-16 w-12 shrink-0 rounded-[3px] border border-[#E4E2DA] bg-white p-1.5">
      <div className="flex items-center justify-between">
        <div className="h-1.5 w-5 bg-[#141413]" />
        <div className="h-1 w-3 bg-[#0F766E]" />
      </div>
      <div className="mt-1 h-[1px] w-full bg-[#C9C6BC]" />
      <div className="mt-1.5 flex gap-0.5">
        <div className="h-1.5 w-3 rounded-[1px] bg-[#ECEAE2]" />
        <div className="h-1.5 w-3 rounded-[1px] bg-[#ECEAE2]" />
        <div className="h-1.5 w-2 rounded-[1px] bg-[#ECEAE2]" />
      </div>
      <div className="mt-1.5 space-y-0.5">
        <div className="h-[2px] w-full bg-[#D6D3C8]" />
        <div className="h-[2px] w-11/12 bg-[#D6D3C8]" />
        <div className="h-[2px] w-4/5 bg-[#D6D3C8]" />
      </div>
    </div>
  );
}

function DraggableOrderRow({
  section,
  index,
  total,
  onMove,
}: {
  section: SectionKey;
  index: number;
  total: number;
  onMove: (delta: -1 | 1) => void;
}) {
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={section}
      dragListener={false}
      dragControls={controls}
      transition={SPRING_SWAP}
      className="flex items-center justify-between rounded-md border border-[#E4E2DA] bg-white px-2.5 py-2"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onPointerDown={(e) => controls.start(e)}
          aria-label={`${EDITOR_SECTION_LABELS[section]} bölümünü sürükle`}
          className="flex h-6 w-6 cursor-grab touch-none items-center justify-center rounded text-[#8E8C85] hover:bg-[#F2F0E9] hover:text-[#141413] active:cursor-grabbing"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        <span className="text-[11px] font-medium tabular-nums text-[#8E8C85]">
          {index + 1}.
        </span>
        <span className="text-[12.5px] font-medium text-[#141413]">
          {EDITOR_SECTION_LABELS[section]}
        </span>
      </div>

      <div className="flex items-center gap-0.5">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onMove(-1)}
          aria-label="Yukarı taşı"
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#787772] hover:bg-[#F2F0E9] hover:text-[#141413] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={() => onMove(1)}
          aria-label="Aşağı taşı"
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#787772] hover:bg-[#F2F0E9] hover:text-[#141413] disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>
    </Reorder.Item>
  );
}

export function TemplateSelectorTab({
  templateId,
  onSelectTemplate,
  sectionOrder,
  onReorderSections,
}: {
  templateId: TemplateId;
  onSelectTemplate: (id: TemplateId) => void;
  sectionOrder: SectionKey[];
  onReorderSections: (next: SectionKey[]) => void;
}) {
  const moveSection = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= sectionOrder.length) return;
    const copy = [...sectionOrder];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    onReorderSections(copy);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6B6A65]">
          ATS Uyumlu Şablon Seçimi
        </h3>
        <div className="space-y-2">
          {(['classic', 'editorial', 'technical'] as const).map((id) => {
            const meta = TEMPLATE_META[id];
            const active = templateId === id;
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                onClick={() => onSelectTemplate(id)}
                className={`flex w-full cursor-pointer items-start gap-3 rounded-lg border p-3 text-left transition-[background-color,border-color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                  active
                    ? 'border-[#0F766E] bg-[#0F766E]/[0.05]'
                    : 'border-[#E4E2DA] bg-white hover:border-[#CFCBC0]'
                }`}
              >
                <TemplateMiniSchematic id={id} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold text-[#141413]">
                        {meta.name}
                      </span>
                      <span className="rounded bg-[#F2F0E9] px-1.5 py-0.5 text-[10.5px] font-medium text-[#575652]">
                        {meta.badge}
                      </span>
                    </div>
                    {active ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F766E] text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[11.5px] leading-snug text-[#575652]">
                    {meta.subtitle}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6B6A65]">
            Bölüm Sıralaması
          </h3>
          <span className="text-[11px] text-[#787772]">Sürükleyip bırakın</span>
        </div>
        <Reorder.Group
          axis="y"
          values={sectionOrder}
          onReorder={onReorderSections}
          className="space-y-1.5"
        >
          {sectionOrder.map((sec, idx) => (
            <DraggableOrderRow
              key={sec}
              section={sec}
              index={idx}
              total={sectionOrder.length}
              onMove={(delta) => moveSection(idx, delta)}
            />
          ))}
        </Reorder.Group>
      </div>
    </div>
  );
}

export function AtsBreakdownTab({
  report,
  onJumpToSection,
}: {
  report: AtsReport;
  onJumpToSection: (section: SectionKey | 'personal') => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6B6A65]">
          Kural Motoru Kırılımı
        </h3>
        <div className="space-y-2">
          {report.checks.map((check) => {
            const pct = Math.round((check.points / check.maxPoints) * 100);
            const barColor =
              check.status === 'pass'
                ? '#0F766E'
                : check.status === 'warn'
                  ? '#B45309'
                  : '#B91C1C';
            return (
              <div
                key={check.id}
                className="rounded-lg border border-[#E4E2DA] bg-white p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-[#141413]">
                    {check.label}
                  </span>
                  <span className="text-[12px] font-semibold tabular-nums text-[#141413]">
                    {check.points}/{check.maxPoints}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE2]">
                  <div
                    className="h-full rounded-full transition-[width] duration-300 ease-out"
                    style={{ width: `${pct}%`, backgroundColor: barColor }}
                  />
                </div>
                <p className="mt-2 text-[11.5px] leading-snug text-[#575652]">
                  {check.tip}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6B6A65]">
          Hızlı İyileştirme Önerileri
        </h3>
        {report.suggestions.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg border border-[#0F766E]/25 bg-[#0F766E]/6 p-3 text-[12px] text-[#0F766E]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Harika: Şu an açık bir ATS uyarısı bulunmuyor.</span>
          </div>
        ) : (
          <div className="space-y-1.5">
            {report.suggestions.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onJumpToSection(s.section)}
                className="flex w-full cursor-pointer items-start gap-2 rounded-lg border border-[#E4E2DA] bg-white p-2.5 text-left text-[12px] text-[#141413] transition-[background-color,border-color] duration-150 ease-out hover:border-[#0F766E] hover:bg-[#FAF9F6]"
              >
                {s.severity === 'fail' ? (
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]" />
                ) : (
                  <FileWarning className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                )}
                <span className="flex-1 leading-snug">{s.text}</span>
                <span className="shrink-0 text-[11px] font-medium text-[#0F766E]">
                  Git →
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
