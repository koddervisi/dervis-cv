import { Document, Image, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { CV_HEADINGS } from '../data/i18n';
import type { CvDocument, SectionKey, TemplateId } from '../types/cv';

interface TemplateTokens {
  paddingX: number;
  paddingY: number;
  bodyFont: string;
  headingFont: string;
  metaFont: string;
  nameSize: number;
  titleSize: number;
  sectionTitleSize: number;
  bodySize: number;
  metaSize: number;
  lineHeight: number;
  sectionGap: number;
  itemGap: number;
  accent: string;
  ink: string;
  muted: string;
  ruleColor: string;
  headerBorderWidth: number;
  sectionUppercase: boolean;
  sectionLetterSpacing: number;
}

const TEMPLATE_TOKENS: Record<TemplateId, TemplateTokens> = {
  classic: {
    paddingX: 38,
    paddingY: 30,
    bodyFont: 'IBMPlexSans',
    headingFont: 'IBMPlexSans',
    metaFont: 'IBMPlexSans',
    nameSize: 19,
    titleSize: 10,
    sectionTitleSize: 9.2,
    bodySize: 9.1,
    metaSize: 8.2,
    lineHeight: 1.36,
    sectionGap: 10,
    itemGap: 7,
    accent: '#141413',
    ink: '#141413',
    muted: '#52524E',
    ruleColor: '#141413',
    headerBorderWidth: 1.2,
    sectionUppercase: true,
    sectionLetterSpacing: 0.9,
  },
  editorial: {
    paddingX: 40,
    paddingY: 32,
    bodyFont: 'IBMPlexSans',
    headingFont: 'IBMPlexSerif',
    metaFont: 'IBMPlexSans',
    nameSize: 20.5,
    titleSize: 10,
    sectionTitleSize: 10,
    bodySize: 9.1,
    metaSize: 8.2,
    lineHeight: 1.38,
    sectionGap: 10.5,
    itemGap: 7.5,
    accent: '#0F766E',
    ink: '#141413',
    muted: '#575652',
    ruleColor: '#D6D3C8',
    headerBorderWidth: 0.8,
    sectionUppercase: false,
    sectionLetterSpacing: 0.2,
  },
  technical: {
    paddingX: 34,
    paddingY: 28,
    bodyFont: 'IBMPlexSans',
    headingFont: 'IBMPlexSans',
    metaFont: 'IBMPlexMono',
    nameSize: 18,
    titleSize: 9.5,
    sectionTitleSize: 8.6,
    bodySize: 8.9,
    metaSize: 7.9,
    lineHeight: 1.34,
    sectionGap: 9.5,
    itemGap: 6.5,
    accent: '#0F766E',
    ink: '#141413',
    muted: '#4B4B47',
    ruleColor: '#C9C6BC',
    headerBorderWidth: 0.9,
    sectionUppercase: true,
    sectionLetterSpacing: 1.1,
  },
};

function makeStyles(templateId: TemplateId) {
  const t = TEMPLATE_TOKENS[templateId];
  return StyleSheet.create({
    page: {
      paddingHorizontal: t.paddingX,
      paddingVertical: t.paddingY,
      fontFamily: t.bodyFont,
      fontSize: t.bodySize,
      lineHeight: t.lineHeight,
      color: t.ink,
      backgroundColor: '#FFFFFF',
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingBottom: 10,
      borderBottomWidth: t.headerBorderWidth,
      borderBottomColor: t.ruleColor,
      marginBottom: t.sectionGap,
      gap: 14,
    },
    headerMain: {
      flex: 1,
    },
    name: {
      fontFamily: t.headingFont,
      fontSize: t.nameSize,
      fontWeight: templateId === 'editorial' ? 600 : 700,
      lineHeight: 1.15,
      color: t.ink,
      letterSpacing: templateId === 'editorial' ? -0.3 : -0.2,
    },
    roleTitle: {
      fontSize: t.titleSize,
      fontWeight: 500,
      color: templateId === 'classic' ? t.muted : t.accent,
      marginTop: 3,
    },
    contactRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 6,
      gap: 4,
    },
    contactItem: {
      fontFamily: t.metaFont,
      fontSize: t.metaSize,
      color: t.muted,
      textDecoration: 'none',
    },
    contactSep: {
      fontFamily: t.metaFont,
      fontSize: t.metaSize,
      color: '#A19F98',
      marginHorizontal: 3,
    },
    photo: {
      width: 56,
      height: 56,
      borderRadius: templateId === 'technical' ? 4 : 28,
      objectFit: 'cover',
    },
    section: {
      marginBottom: t.sectionGap,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: 0.75,
      borderBottomColor: t.ruleColor,
      paddingBottom: 3,
      marginBottom: 6,
    },
    sectionTitle: {
      fontFamily: templateId === 'technical' ? t.metaFont : t.headingFont,
      fontSize: t.sectionTitleSize,
      fontWeight: templateId === 'editorial' ? 600 : 700,
      color: templateId === 'editorial' ? t.accent : t.ink,
      textTransform: t.sectionUppercase ? 'uppercase' : 'none',
      letterSpacing: t.sectionLetterSpacing,
    },
    summaryText: {
      fontSize: t.bodySize,
      color: t.ink,
    },
    itemBlock: {
      marginBottom: t.itemGap,
    },
    itemTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: 8,
    },
    itemPrimary: {
      fontSize: t.bodySize + 0.5,
      fontWeight: 600,
      color: t.ink,
      flex: 1,
    },
    itemDate: {
      fontFamily: t.metaFont,
      fontSize: t.metaSize,
      color: t.muted,
    },
    itemSubRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginTop: 1,
      gap: 8,
    },
    itemSecondary: {
      fontSize: t.bodySize - 0.2,
      fontWeight: 500,
      color: t.muted,
    },
    itemLocation: {
      fontFamily: t.metaFont,
      fontSize: t.metaSize,
      color: t.muted,
    },
    bulletList: {
      marginTop: 3.5,
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 2.2,
    },
    bulletMark: {
      width: 10,
      fontSize: t.bodySize,
      color: templateId === 'classic' ? t.ink : t.accent,
    },
    bulletText: {
      flex: 1,
      fontSize: t.bodySize,
      color: t.ink,
    },
    skillsInline: {
      fontSize: t.bodySize,
      color: t.ink,
      lineHeight: 1.5,
    },
    skillsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 5,
    },
    skillChip: {
      fontFamily: t.metaFont,
      fontSize: t.metaSize,
      color: t.ink,
      backgroundColor: '#F3F2EE',
      paddingHorizontal: 6,
      paddingVertical: 2.2,
      borderRadius: 2,
    },
    subBlockTitle: {
      fontSize: t.bodySize - 0.3,
      fontWeight: 600,
      color: t.muted,
      marginBottom: 3,
      marginTop: 4,
    },
    inlineRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: 2.5,
      gap: 8,
    },
    inlineLink: {
      fontFamily: t.metaFont,
      fontSize: t.metaSize,
      color: t.accent,
      textDecoration: 'none',
    },
  });
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function formatDateRange(start: string, end: string, current: boolean, presentLabel: string): string {
  const s = start.trim();
  const e = current ? presentLabel : end.trim();
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

export function CvPdfDocument({ cv }: { cv: CvDocument }) {
  const styles = makeStyles(cv.templateId);
  const h = CV_HEADINGS[cv.language];
  const { personal } = cv;

  const contacts: { label: string; href?: string }[] = [];
  if (personal.email.trim()) contacts.push({ label: personal.email.trim(), href: `mailto:${personal.email.trim()}` });
  if (personal.phone.trim()) contacts.push({ label: personal.phone.trim() });
  if (personal.location.trim()) contacts.push({ label: personal.location.trim() });
  if (personal.linkedin.trim()) contacts.push({ label: personal.linkedin.trim(), href: normalizeUrl(personal.linkedin) });
  if (personal.github.trim()) contacts.push({ label: personal.github.trim(), href: normalizeUrl(personal.github) });
  if (personal.website.trim()) contacts.push({ label: personal.website.trim(), href: normalizeUrl(personal.website) });

  const renderSection = (key: SectionKey) => {
    switch (key) {
      case 'summary': {
        if (!cv.summary.trim()) return null;
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{h.summary}</Text>
            </View>
            <Text style={styles.summaryText}>{cv.summary.trim()}</Text>
          </View>
        );
      }
      case 'experience': {
        const items = cv.experience.filter(
          (e) => e.role.trim() || e.company.trim() || e.bullets.some((b) => b.trim()),
        );
        if (items.length === 0) return null;
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{h.experience}</Text>
            </View>
            {items.map((exp, idx) => {
              const range = formatDateRange(exp.startDate, exp.endDate, exp.current, h.present);
              const bullets = exp.bullets.map((b) => b.trim()).filter(Boolean);
              return (
                <View
                  key={exp.id}
                  style={idx === items.length - 1 ? undefined : styles.itemBlock}
                  wrap={false}
                >
                  <View style={styles.itemTopRow}>
                    <Text style={styles.itemPrimary}>{exp.role.trim() || exp.company.trim()}</Text>
                    {range ? <Text style={styles.itemDate}>{range}</Text> : null}
                  </View>
                  {(exp.company.trim() || exp.location.trim()) ? (
                    <View style={styles.itemSubRow}>
                      <Text style={styles.itemSecondary}>{exp.company.trim()}</Text>
                      {exp.location.trim() ? (
                        <Text style={styles.itemLocation}>{exp.location.trim()}</Text>
                      ) : null}
                    </View>
                  ) : null}
                  {bullets.length > 0 ? (
                    <View style={styles.bulletList}>
                      {bullets.map((b, bIdx) => (
                        <View key={bIdx} style={styles.bulletRow}>
                          <Text style={styles.bulletMark}>•</Text>
                          <Text style={styles.bulletText}>{b}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      }
      case 'education': {
        const items = cv.education.filter((e) => e.school.trim() || e.field.trim() || e.degree.trim());
        if (items.length === 0) return null;
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{h.education}</Text>
            </View>
            {items.map((edu, idx) => {
              const range = formatDateRange(edu.startDate, edu.endDate, false, h.present);
              const degreeLine = [edu.degree.trim(), edu.field.trim()].filter(Boolean).join(' · ');
              const rightMeta = [
                edu.gpa.trim() ? `${h.gpa}: ${edu.gpa.trim()}` : '',
                edu.location.trim(),
              ]
                .filter(Boolean)
                .join(' · ');
              return (
                <View
                  key={edu.id}
                  style={idx === items.length - 1 ? undefined : styles.itemBlock}
                  wrap={false}
                >
                  <View style={styles.itemTopRow}>
                    <Text style={styles.itemPrimary}>{edu.school.trim()}</Text>
                    {range ? <Text style={styles.itemDate}>{range}</Text> : null}
                  </View>
                  {(degreeLine || rightMeta) ? (
                    <View style={styles.itemSubRow}>
                      <Text style={styles.itemSecondary}>{degreeLine}</Text>
                      {rightMeta ? <Text style={styles.itemLocation}>{rightMeta}</Text> : null}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      }
      case 'skills': {
        const skills = cv.skills.map((s) => s.trim()).filter(Boolean);
        if (skills.length === 0) return null;
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{h.skills}</Text>
            </View>
            {cv.templateId === 'technical' ? (
              <View style={styles.skillsWrap}>
                {skills.map((skill, idx) => (
                  <Text key={`${skill}-${idx}`} style={styles.skillChip}>
                    {skill}
                  </Text>
                ))}
              </View>
            ) : (
              <Text style={styles.skillsInline}>{skills.join('  ·  ')}</Text>
            )}
          </View>
        );
      }
      case 'projects': {
        const items = cv.projects.filter(
          (p) => p.name.trim() || p.summary.trim() || p.highlights.some((hl) => hl.trim()),
        );
        if (items.length === 0) return null;
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{h.projects}</Text>
            </View>
            {items.map((proj, idx) => {
              const highlights = proj.highlights.map((hl) => hl.trim()).filter(Boolean);
              return (
                <View
                  key={proj.id}
                  style={idx === items.length - 1 ? undefined : styles.itemBlock}
                  wrap={false}
                >
                  <View style={styles.itemTopRow}>
                    <Text style={styles.itemPrimary}>
                      {proj.name.trim()}
                      {proj.role.trim() ? ` — ${proj.role.trim()}` : ''}
                    </Text>
                    {proj.date.trim() ? <Text style={styles.itemDate}>{proj.date.trim()}</Text> : null}
                  </View>
                  {proj.link.trim() ? (
                    <Link src={normalizeUrl(proj.link)} style={styles.inlineLink}>
                      {proj.link.trim()}
                    </Link>
                  ) : null}
                  {proj.summary.trim() ? (
                    <Text style={{ marginTop: 2 }}>{proj.summary.trim()}</Text>
                  ) : null}
                  {highlights.length > 0 ? (
                    <View style={styles.bulletList}>
                      {highlights.map((hl, hIdx) => (
                        <View key={hIdx} style={styles.bulletRow}>
                          <Text style={styles.bulletMark}>•</Text>
                          <Text style={styles.bulletText}>{hl}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      }
      case 'credentials': {
        const certs = cv.certifications.filter((c) => c.name.trim() || c.issuer.trim());
        const langs = cv.languages.filter((l) => l.name.trim());
        if (certs.length === 0 && langs.length === 0) return null;
        return (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{h.credentials}</Text>
            </View>
            {certs.length > 0 ? (
              <View>
                {langs.length > 0 ? <Text style={styles.subBlockTitle}>{h.certifications}</Text> : null}
                {certs.map((cert) => (
                  <View key={cert.id} style={styles.inlineRow}>
                    <Text style={{ flex: 1 }}>
                      <Text style={{ fontWeight: 600 }}>{cert.name.trim()}</Text>
                      {cert.issuer.trim() ? ` — ${cert.issuer.trim()}` : ''}
                    </Text>
                    {cert.date.trim() ? <Text style={styles.itemDate}>{cert.date.trim()}</Text> : null}
                  </View>
                ))}
              </View>
            ) : null}
            {langs.length > 0 ? (
              <View style={certs.length > 0 ? { marginTop: 4 } : undefined}>
                {certs.length > 0 ? <Text style={styles.subBlockTitle}>{h.languages}</Text> : null}
                <Text style={styles.skillsInline}>
                  {langs
                    .map((l) => (l.level.trim() ? `${l.name.trim()} (${l.level.trim()})` : l.name.trim()))
                    .join('  ·  ')}
                </Text>
              </View>
            ) : null}
          </View>
        );
      }
    }
  };

  return (
    <Document
      title={personal.fullName ? `${personal.fullName} — CV` : 'Derviş CV'}
      author={personal.fullName || 'Derviş CV'}
      subject="ATS Uyumlu Özgeçmiş"
      creator="Derviş CV (Açık Kaynak)"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.headerRow}>
          <View style={styles.headerMain}>
            <Text style={styles.name}>{personal.fullName.trim() || 'Ad Soyad'}</Text>
            {personal.title.trim() ? <Text style={styles.roleTitle}>{personal.title.trim()}</Text> : null}
            {contacts.length > 0 ? (
              <View style={styles.contactRow}>
                {contacts.map((item, idx) => (
                  <View key={`${item.label}-${idx}`} style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {idx > 0 ? <Text style={styles.contactSep}>|</Text> : null}
                    {item.href ? (
                      <Link src={item.href} style={styles.contactItem}>
                        {item.label}
                      </Link>
                    ) : (
                      <Text style={styles.contactItem}>{item.label}</Text>
                    )}
                  </View>
                ))}
              </View>
            ) : null}
          </View>
          {personal.photoDataUrl ? <Image src={personal.photoDataUrl} style={styles.photo} /> : null}
        </View>

        {cv.sectionOrder.map((key) => renderSection(key))}
      </Page>
    </Document>
  );
}
