import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CV_HEADINGS } from '../data/i18n';
import type { CvDocument, SectionKey } from '../types/cv';

export const A4_WIDTH_PX = 794;
export const A4_HEIGHT_PX = 1123;

function formatDateRange(start: string, end: string, current: boolean, presentLabel: string): string {
  const s = start.trim();
  const e = current ? presentLabel : end.trim();
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

export function A4Sheet({ cv }: { cv: CvDocument }) {
  const prefersReduced = useReducedMotion();
  const sheetRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(A4_HEIGHT_PX);

  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const measure = () => setContentHeight(el.scrollHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cv]);

  const h = CV_HEADINGS[cv.language];
  const { personal, templateId } = cv;
  const isClassic = templateId === 'classic';
  const isEditorial = templateId === 'editorial';
  const isTech = templateId === 'technical';

  const contacts = [
    personal.email.trim(),
    personal.phone.trim(),
    personal.location.trim(),
    personal.linkedin.trim(),
    personal.github.trim(),
    personal.website.trim(),
  ].filter(Boolean);

  const sectionHeadingClass = isClassic
    ? 'border-b border-[#141413] pb-1 mb-2.5 text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#141413]'
    : isEditorial
      ? 'font-editorial border-b border-[#D6D3C8] pb-1 mb-2.5 text-[14.5px] font-semibold tracking-[0.01em] text-[#0F766E]'
      : 'font-mono-tech border-b border-[#C9C6BC] pb-1 mb-2 text-[11.5px] font-medium uppercase tracking-[0.1em] text-[#141413]';

  const sectionGapClass = isTech ? 'mb-3' : isEditorial ? 'mb-3.5' : 'mb-3.5';
  const bodySizeClass = isTech
    ? 'text-[11.8px] leading-[1.36]'
    : isEditorial
      ? 'text-[12.1px] leading-[1.4]'
      : 'text-[12.1px] leading-[1.38]';
  const metaClass = isTech
    ? 'font-mono-tech text-[10.8px] text-[#4B4B47] tabular-nums'
    : 'text-[11.4px] text-[#575652] tabular-nums';

  const renderSection = (key: SectionKey) => {
    switch (key) {
      case 'summary': {
        if (!cv.summary.trim()) return null;
        return (
          <section key={key} className={sectionGapClass}>
            <h3 className={sectionHeadingClass}>{h.summary}</h3>
            <p className={`${bodySizeClass} whitespace-pre-line text-[#141413]`}>
              {cv.summary.trim()}
            </p>
          </section>
        );
      }

      case 'experience': {
        const items = cv.experience.filter(
          (e) => e.role.trim() || e.company.trim() || e.bullets.some((b) => b.trim()),
        );
        if (items.length === 0) return null;
        return (
          <section key={key} className={sectionGapClass}>
            <h3 className={sectionHeadingClass}>{h.experience}</h3>
            <div className={isTech ? 'space-y-2.5' : 'space-y-3.5'}>
              {items.map((exp) => {
                const range = formatDateRange(exp.startDate, exp.endDate, exp.current, h.present);
                const bullets = exp.bullets.map((b) => b.trim()).filter(Boolean);
                return (
                  <article key={exp.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 className="text-[13.4px] font-semibold text-[#141413]">
                        {exp.role.trim() || exp.company.trim()}
                      </h4>
                      {range ? <span className={`${metaClass} shrink-0`}>{range}</span> : null}
                    </div>
                    {(exp.company.trim() || exp.location.trim()) ? (
                      <div className="mt-0.5 flex items-baseline justify-between gap-3">
                        <span className="text-[12.2px] font-medium text-[#52524E]">
                          {exp.company.trim()}
                        </span>
                        {exp.location.trim() ? (
                          <span className={`${metaClass} shrink-0`}>{exp.location.trim()}</span>
                        ) : null}
                      </div>
                    ) : null}
                    {bullets.length > 0 ? (
                      <ul className="mt-1.5 space-y-1">
                        {bullets.map((b, idx) => (
                          <li key={idx} className={`flex items-start gap-2 ${bodySizeClass} text-[#141413]`}>
                            <span
                              aria-hidden="true"
                              className={`mt-[1px] select-none ${
                                isClassic ? 'text-[#141413]' : 'text-[#0F766E]'
                              }`}
                            >
                              •
                            </span>
                            <span className="flex-1">{b}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        );
      }

      case 'education': {
        const items = cv.education.filter((e) => e.school.trim() || e.field.trim() || e.degree.trim());
        if (items.length === 0) return null;
        return (
          <section key={key} className={sectionGapClass}>
            <h3 className={sectionHeadingClass}>{h.education}</h3>
            <div className={isTech ? 'space-y-2' : 'space-y-3'}>
              {items.map((edu) => {
                const range = formatDateRange(edu.startDate, edu.endDate, false, h.present);
                const degreeLine = [edu.degree.trim(), edu.field.trim()].filter(Boolean).join(' · ');
                const rightMeta = [
                  edu.gpa.trim() ? `${h.gpa}: ${edu.gpa.trim()}` : '',
                  edu.location.trim(),
                ]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <article key={edu.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 className="text-[13.2px] font-semibold text-[#141413]">
                        {edu.school.trim()}
                      </h4>
                      {range ? <span className={`${metaClass} shrink-0`}>{range}</span> : null}
                    </div>
                    {(degreeLine || rightMeta) ? (
                      <div className="mt-0.5 flex items-baseline justify-between gap-3">
                        <span className="text-[12.2px] font-medium text-[#52524E]">
                          {degreeLine}
                        </span>
                        {rightMeta ? (
                          <span className={`${metaClass} shrink-0`}>{rightMeta}</span>
                        ) : null}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        );
      }

      case 'skills': {
        const skills = cv.skills.map((s) => s.trim()).filter(Boolean);
        if (skills.length === 0) return null;
        return (
          <section key={key} className={sectionGapClass}>
            <h3 className={sectionHeadingClass}>{h.skills}</h3>
            {isTech ? (
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill, idx) => (
                  <span
                    key={`${skill}-${idx}`}
                    className="font-mono-tech rounded-[3px] bg-[#F3F2EE] px-2 py-0.5 text-[11px] text-[#141413]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className={`${bodySizeClass} text-[#141413]`}>{skills.join('  ·  ')}</p>
            )}
          </section>
        );
      }

      case 'projects': {
        const items = cv.projects.filter(
          (p) => p.name.trim() || p.summary.trim() || p.highlights.some((hl) => hl.trim()),
        );
        if (items.length === 0) return null;
        return (
          <section key={key} className={sectionGapClass}>
            <h3 className={sectionHeadingClass}>{h.projects}</h3>
            <div className={isTech ? 'space-y-2.5' : 'space-y-3'}>
              {items.map((proj) => {
                const highlights = proj.highlights.map((hl) => hl.trim()).filter(Boolean);
                return (
                  <article key={proj.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 className="text-[13.2px] font-semibold text-[#141413]">
                        {proj.name.trim()}
                        {proj.role.trim() ? (
                          <span className="font-normal text-[#52524E]"> — {proj.role.trim()}</span>
                        ) : null}
                      </h4>
                      {proj.date.trim() ? (
                        <span className={`${metaClass} shrink-0`}>{proj.date.trim()}</span>
                      ) : null}
                    </div>
                    {proj.link.trim() ? (
                      <div className={`mt-0.5 ${isTech ? 'font-mono-tech' : ''} text-[11px] text-[#0F766E]`}>
                        {proj.link.trim()}
                      </div>
                    ) : null}
                    {proj.summary.trim() ? (
                      <p className={`mt-1 ${bodySizeClass} text-[#141413]`}>{proj.summary.trim()}</p>
                    ) : null}
                    {highlights.length > 0 ? (
                      <ul className="mt-1 space-y-1">
                        {highlights.map((hl, idx) => (
                          <li key={idx} className={`flex items-start gap-2 ${bodySizeClass} text-[#141413]`}>
                            <span
                              aria-hidden="true"
                              className={`mt-[1px] select-none ${
                                isClassic ? 'text-[#141413]' : 'text-[#0F766E]'
                              }`}
                            >
                              •
                            </span>
                            <span className="flex-1">{hl}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        );
      }

      case 'credentials': {
        const certs = cv.certifications.filter((c) => c.name.trim() || c.issuer.trim());
        const langs = cv.languages.filter((l) => l.name.trim());
        if (certs.length === 0 && langs.length === 0) return null;
        return (
          <section key={key} className={sectionGapClass}>
            <h3 className={sectionHeadingClass}>{h.credentials}</h3>
            {certs.length > 0 ? (
              <div>
                {langs.length > 0 ? (
                  <p className="mb-1 text-[11.5px] font-semibold text-[#575652]">
                    {h.certifications}
                  </p>
                ) : null}
                <div className="space-y-1">
                  {certs.map((cert) => (
                    <div key={cert.id} className="flex items-baseline justify-between gap-3">
                      <p className={bodySizeClass}>
                        <span className="font-semibold text-[#141413]">{cert.name.trim()}</span>
                        {cert.issuer.trim() ? (
                          <span className="text-[#52524E]"> — {cert.issuer.trim()}</span>
                        ) : null}
                      </p>
                      {cert.date.trim() ? (
                        <span className={`${metaClass} shrink-0`}>{cert.date.trim()}</span>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {langs.length > 0 ? (
              <div className={certs.length > 0 ? 'mt-2.5' : undefined}>
                {certs.length > 0 ? (
                  <p className="mb-1 text-[11.5px] font-semibold text-[#575652]">{h.languages}</p>
                ) : null}
                <p className={`${bodySizeClass} text-[#141413]`}>
                  {langs
                    .map((l) => (l.level.trim() ? `${l.name.trim()} (${l.level.trim()})` : l.name.trim()))
                    .join('  ·  ')}
                </p>
              </div>
            ) : null}
          </section>
        );
      }
    }
  };

  const hasOverflow = contentHeight > A4_HEIGHT_PX + 12;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={`${templateId}-${cv.language}`}
        ref={sheetRef}
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
        animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.99 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        style={{
          width: A4_WIDTH_PX,
          minHeight: A4_HEIGHT_PX,
        }}
        className={`paper-shadow relative bg-white text-[#141413] ${
          isTech ? 'px-[45px] py-[36px]' : isEditorial ? 'px-[52px] py-[42px]' : 'px-[50px] py-[40px]'
        }`}
      >
        {/* Header */}
        <header
          className={`flex items-start justify-between gap-5 pb-3.5 ${
            isClassic
              ? 'mb-4.5 border-b-[1.5px] border-[#141413]'
              : isEditorial
                ? 'mb-5 border-b border-[#D6D3C8]'
                : 'mb-3.5 border-b border-[#C9C6BC]'
          }`}
        >
          <div className="min-w-0 flex-1">
            <h2
              className={`leading-[1.15] tracking-[-0.02em] text-[#141413] ${
                isEditorial
                  ? 'font-editorial text-[29px] font-semibold'
                  : isTech
                    ? 'text-[24.5px] font-bold'
                    : 'text-[26.5px] font-bold'
              }`}
            >
              {personal.fullName.trim() || 'Ad Soyad'}
            </h2>
            {personal.title.trim() ? (
              <p
                className={`mt-1 font-medium ${
                  isTech ? 'text-[13px]' : 'text-[14px]'
                } ${isClassic ? 'text-[#52524E]' : 'text-[#0F766E]'}`}
              >
                {personal.title.trim()}
              </p>
            ) : null}

            {contacts.length > 0 ? (
              <div className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 ${metaClass}`}>
                {contacts.map((c, idx) => (
                  <span key={`${c}-${idx}`} className="inline-flex items-center gap-2">
                    {idx > 0 ? (
                      <span aria-hidden="true" className="text-[#A8A69E]">
                        |
                      </span>
                    ) : null}
                    <span>{c}</span>
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {personal.photoDataUrl ? (
            <img
              src={personal.photoDataUrl}
              alt={personal.fullName ? `${personal.fullName} vesikalık fotoğraf` : 'Profil fotoğrafı'}
              className={`h-[74px] w-[74px] shrink-0 object-cover ${
                isTech ? 'rounded-[5px]' : 'rounded-full'
              }`}
            />
          ) : null}
        </header>

        {/* Ordered Body Sections */}
        {cv.sectionOrder.map((key) => renderSection(key))}

        {/* Visual A4 Page-1 Break Guide when overflowing */}
        {hasOverflow ? (
          <div
            aria-label="A4 1. sayfa sonu göstergesi"
            style={{ top: A4_HEIGHT_PX }}
            className="pointer-events-none absolute inset-x-0 flex items-center"
          >
            <div className="h-px flex-1 border-t border-dashed border-[#B45309]/70" />
            <span className="rounded bg-[#FEF3C7] px-2 py-0.5 text-[10.5px] font-medium text-[#92400E]">
              Sayfa 1 sonu · A4 (297 mm)
            </span>
            <div className="h-px flex-1 border-t border-dashed border-[#B45309]/70" />
          </div>
        ) : null}
      </motion.div>
    </AnimatePresence>
  );
}
