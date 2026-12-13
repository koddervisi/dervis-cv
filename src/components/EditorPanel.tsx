import { useState, type ReactNode } from 'react';
import { Reorder, motion, useDragControls, useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  ChevronDown,
  FileText,
  FolderGit2,
  GraduationCap,
  GripVertical,
  LayoutTemplate,
  ShieldCheck,
  SlidersHorizontal,
  User,
  Wrench,
} from 'lucide-react';
import { EDITOR_SECTION_LABELS } from '../data/i18n';
import type { CvDocument, SectionKey } from '../types/cv';
import type { AtsReport } from '../utils/atsScore';
import { AtsScoreCard } from './AtsScoreCard';
import { AnimatedHeight, SPRING_INDICATOR, SPRING_SWAP } from './MotionPrimitives';
import {
  CredentialsEditor,
  EducationEditor,
  ExperienceEditor,
  PersonalEditor,
  ProjectsEditor,
  SkillsEditor,
  SummaryEditor,
} from './editor/SectionEditors';
import { AtsBreakdownTab, TemplateSelectorTab } from './editor/TemplateAndAtsTabs';

type EditorTab = 'content' | 'templates' | 'ats';

const SECTION_ICONS: Record<SectionKey | 'personal', typeof User> = {
  personal: User,
  summary: FileText,
  experience: Briefcase,
  education: GraduationCap,
  skills: Wrench,
  projects: FolderGit2,
  credentials: Award,
};

function getSectionCountBadge(cv: CvDocument, key: SectionKey): string | null {
  switch (key) {
    case 'summary':
      return cv.summary.trim() ? `${cv.summary.trim().split(/\s+/).length} kelime` : 'Boş';
    case 'experience':
      return `${cv.experience.length}`;
    case 'education':
      return `${cv.education.length}`;
    case 'skills':
      return `${cv.skills.length}`;
    case 'projects':
      return `${cv.projects.length}`;
    case 'credentials':
      return `${cv.certifications.length + cv.languages.length}`;
  }
}

function DraggableSectionAccordion({
  sectionKey,
  index,
  total,
  open,
  badge,
  onToggle,
  onMove,
  children,
}: {
  sectionKey: SectionKey;
  index: number;
  total: number;
  open: boolean;
  badge: string | null;
  onToggle: () => void;
  onMove: (delta: -1 | 1) => void;
  children: ReactNode;
}) {
  const controls = useDragControls();
  const Icon = SECTION_ICONS[sectionKey];

  return (
    <Reorder.Item
      value={sectionKey}
      dragListener={false}
      dragControls={controls}
      transition={SPRING_SWAP}
      className="rounded-lg border border-[#E4E2DA] bg-white"
    >
      <div className="flex items-center gap-1 px-2 py-1.5">
        <button
          type="button"
          onPointerDown={(e) => controls.start(e)}
          aria-label={`${EDITOR_SECTION_LABELS[sectionKey]} bölümünü sürükle`}
          title="Bölümü sürükleyip sırala"
          className="flex h-7 w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded text-[#9A9890] transition-[background-color,color] duration-150 ease-out hover:bg-[#F2F0E9] hover:text-[#141413] active:cursor-grabbing"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded py-1 pr-1 text-left focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F766E]"
        >
          <div className="flex min-w-0 items-center gap-2">
            <Icon className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
            <span className="truncate text-[13px] font-semibold text-[#141413]">
              {EDITOR_SECTION_LABELS[sectionKey]}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {badge ? (
              <span className="rounded bg-[#F6F5F1] px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums text-[#6B6A65]">
                {badge}
              </span>
            ) : null}
            <ChevronDown
              className={`h-4 w-4 text-[#787772] transition-transform duration-200 ease-out ${
                open ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        <div className="hidden items-center sm:flex">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            aria-label="Bölümü yukarı taşı"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#9A9890] hover:bg-[#F2F0E9] hover:text-[#141413] disabled:cursor-not-allowed disabled:opacity-25"
          >
            <ArrowUp className="h-3 w-3" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            aria-label="Bölümü aşağı taşı"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#9A9890] hover:bg-[#F2F0E9] hover:text-[#141413] disabled:cursor-not-allowed disabled:opacity-25"
          >
            <ArrowDown className="h-3 w-3" />
          </button>
        </div>
      </div>

      <AnimatedHeight open={open}>
        <div className="border-t border-[#ECEAE2] px-3.5 py-3.5">{children}</div>
      </AnimatedHeight>
    </Reorder.Item>
  );
}

interface EditorPanelProps {
  cv: CvDocument;
  onChangeCv: (updater: (prev: CvDocument) => CvDocument) => void;
  atsReport: AtsReport;
}

export function EditorPanel({ cv, onChangeCv, atsReport }: EditorPanelProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('content');
  const [openSection, setOpenSection] = useState<SectionKey | 'personal' | null>('personal');
  const prefersReduced = useReducedMotion();

  const toggleSection = (key: SectionKey | 'personal') => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const jumpToSection = (key: SectionKey | 'personal') => {
    setActiveTab('content');
    setOpenSection(key);
  };

  const moveSectionOrder = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= cv.sectionOrder.length) return;
    const nextOrder = [...cv.sectionOrder];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(nextIdx, 0, moved);
    onChangeCv((prev) => ({ ...prev, sectionOrder: nextOrder }));
  };

  const tabs: { id: EditorTab; label: string; icon: typeof SlidersHorizontal }[] = [
    { id: 'content', label: 'İçerik', icon: SlidersHorizontal },
    { id: 'templates', label: 'Şablon & Sıra', icon: LayoutTemplate },
    { id: 'ats', label: 'ATS Analizi', icon: ShieldCheck },
  ];

  const renderSectionBody = (key: SectionKey) => {
    switch (key) {
      case 'summary':
        return (
          <SummaryEditor
            summary={cv.summary}
            onChange={(summary) => onChangeCv((prev) => ({ ...prev, summary }))}
          />
        );
      case 'experience':
        return (
          <ExperienceEditor
            items={cv.experience}
            onChange={(experience) => onChangeCv((prev) => ({ ...prev, experience }))}
          />
        );
      case 'education':
        return (
          <EducationEditor
            items={cv.education}
            onChange={(education) => onChangeCv((prev) => ({ ...prev, education }))}
          />
        );
      case 'skills':
        return (
          <SkillsEditor
            skills={cv.skills}
            onChange={(skills) => onChangeCv((prev) => ({ ...prev, skills }))}
          />
        );
      case 'projects':
        return (
          <ProjectsEditor
            items={cv.projects}
            onChange={(projects) => onChangeCv((prev) => ({ ...prev, projects }))}
          />
        );
      case 'credentials':
        return (
          <CredentialsEditor
            certifications={cv.certifications}
            languages={cv.languages}
            onChangeCertifications={(certifications) =>
              onChangeCv((prev) => ({ ...prev, certifications }))
            }
            onChangeLanguages={(languages) =>
              onChangeCv((prev) => ({ ...prev, languages }))
            }
          />
        );
    }
  };

  return (
    <aside className="flex h-full flex-col border-r border-[#E4E2DA] bg-[#F6F5F1]">
      {/* Always-visible Live ATS Health Score Strip */}
      <AtsScoreCard report={atsReport} onJumpToSection={jumpToSection} />

      {/* Clean Tab Bar with layoutId active indicator */}
      <nav
        aria-label="Editör sekmeleri"
        className="flex shrink-0 border-b border-[#E4E2DA] bg-[#FAF9F6] px-3 pt-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex cursor-pointer items-center gap-1.5 px-3 py-2.5 text-[12.5px] font-medium transition-[color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0F766E] ${
                active ? 'text-[#141413]' : 'text-[#6B6A65] hover:text-[#141413]'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#0F766E]' : 'text-[#8E8C85]'}`} />
              <span>{tab.label}</span>
              {active ? (
                <motion.span
                  layoutId="editor-tab-indicator"
                  transition={prefersReduced ? { duration: 0.1 } : SPRING_INDICATOR}
                  className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#0F766E]"
                />
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Scrollable Tab Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {activeTab === 'content' ? (
          <div className="space-y-2.5">
            {/* Fixed Top Section: Personal Information */}
            <div className="rounded-lg border border-[#E4E2DA] bg-white">
              <button
                type="button"
                onClick={() => toggleSection('personal')}
                aria-expanded={openSection === 'personal'}
                className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0F766E]"
              >
                <div className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-[#0F766E]" />
                  <span className="text-[13px] font-semibold text-[#141413]">
                    {EDITOR_SECTION_LABELS.personal}
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-[#787772] transition-transform duration-200 ease-out ${
                    openSection === 'personal' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatedHeight open={openSection === 'personal'}>
                <div className="border-t border-[#ECEAE2] px-3.5 py-3.5">
                  <PersonalEditor
                    personal={cv.personal}
                    onChange={(personal) => onChangeCv((prev) => ({ ...prev, personal }))}
                  />
                </div>
              </AnimatedHeight>
            </div>

            {/* Reorderable Body Sections */}
            <div className="pt-1">
              <p className="mb-2 px-0.5 text-[11px] font-medium text-[#787772]">
                Bölümleri sol tutamactan sürükleyerek sırasını değiştirebilirsiniz.
              </p>
              <Reorder.Group
                axis="y"
                values={cv.sectionOrder}
                onReorder={(sectionOrder) =>
                  onChangeCv((prev) => ({ ...prev, sectionOrder }))
                }
                className="space-y-2"
              >
                {cv.sectionOrder.map((key, idx) => (
                  <DraggableSectionAccordion
                    key={key}
                    sectionKey={key}
                    index={idx}
                    total={cv.sectionOrder.length}
                    open={openSection === key}
                    badge={getSectionCountBadge(cv, key)}
                    onToggle={() => toggleSection(key)}
                    onMove={(delta) => moveSectionOrder(idx, delta)}
                  >
                    {renderSectionBody(key)}
                  </DraggableSectionAccordion>
                ))}
              </Reorder.Group>
            </div>
          </div>
        ) : activeTab === 'templates' ? (
          <TemplateSelectorTab
            templateId={cv.templateId}
            onSelectTemplate={(templateId) =>
              onChangeCv((prev) => ({ ...prev, templateId }))
            }
            sectionOrder={cv.sectionOrder}
            onReorderSections={(sectionOrder) =>
              onChangeCv((prev) => ({ ...prev, sectionOrder }))
            }
          />
        ) : (
          <AtsBreakdownTab report={atsReport} onJumpToSection={jumpToSection} />
        )}
      </div>
    </aside>
  );
}
