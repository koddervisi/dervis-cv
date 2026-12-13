import { useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Reorder, motion, useDragControls } from 'motion/react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  GripVertical,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CertificationItem,
  CvDocument,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  PersonalInfo,
  ProjectItem,
} from '../../types/cv';
import { SPRING_SWAP } from '../MotionPrimitives';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function moveItem<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const next = index + delta;
  if (next < 0 || next >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item);
  return copy;
}

function DraggableItemCard<T extends { id: string }>({
  item,
  index,
  total,
  title,
  onMove,
  onDelete,
  children,
}: {
  item: T;
  index: number;
  total: number;
  title: string;
  onMove: (delta: -1 | 1) => void;
  onDelete: () => void;
  children: ReactNode;
}) {
  const controls = useDragControls();

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      transition={SPRING_SWAP}
      className="rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] p-3"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[#EAE8E0] pb-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onPointerDown={(e) => controls.start(e)}
            aria-label="Sıralamak için sürükle"
            title="Sürükleyip sırala"
            className="flex h-6 w-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-[#8E8C85] transition-[background-color,color] duration-150 ease-out hover:bg-[#ECEAE2] hover:text-[#141413] active:cursor-grabbing"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
          <span className="truncate text-[12px] font-semibold text-[#141413]">{title}</span>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            aria-label="Yukarı taşı"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#787772] transition-[background-color,color] duration-150 ease-out hover:bg-[#ECEAE2] hover:text-[#141413] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            aria-label="Aşağı taşı"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#787772] transition-[background-color,color] duration-150 ease-out hover:bg-[#ECEAE2] hover:text-[#141413] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Kaydı sil"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[#787772] transition-[background-color,color] duration-150 ease-out hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {children}
    </Reorder.Item>
  );
}

/** Downscale image locally in browser canvas so localStorage never overflows. */
function readPhotoAsCompactDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Fotoğraf okunamadı.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Geçersiz görsel dosyası.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function PersonalEditor({
  personal,
  onChange,
}: {
  personal: PersonalInfo;
  onChange: (next: PersonalInfo) => void;
}) {
  const [photoError, setPhotoError] = useState<string | null>(null);

  const patch = (key: keyof PersonalInfo, value: string) => {
    onChange({ ...personal, [key]: value });
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Yalnızca görsel dosyaları (JPG, PNG, WebP) desteklenir.');
      return;
    }
    try {
      setPhotoError(null);
      const dataUrl = await readPhotoAsCompactDataUrl(file);
      patch('photoDataUrl', dataUrl);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Fotoğraf işlenemedi.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label className="studio-label" htmlFor="cv-fullname">
            Ad Soyad
          </label>
          <input
            id="cv-fullname"
            className="studio-input"
            value={personal.fullName}
            onChange={(e) => patch('fullName', e.target.value)}
            placeholder="Deniz Çağıl Özdemir"
          />
        </div>
        <div>
          <label className="studio-label" htmlFor="cv-title">
            Unvan / Rol
          </label>
          <input
            id="cv-title"
            className="studio-input"
            value={personal.title}
            onChange={(e) => patch('title', e.target.value)}
            placeholder="Kıdemli Yazılım Mühendisi"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label className="studio-label" htmlFor="cv-email">
            E-posta
          </label>
          <input
            id="cv-email"
            type="email"
            className="studio-input"
            value={personal.email}
            onChange={(e) => patch('email', e.target.value)}
            placeholder="ad.soyad@ornekposta.com"
          />
        </div>
        <div>
          <label className="studio-label" htmlFor="cv-phone">
            Telefon
          </label>
          <input
            id="cv-phone"
            className="studio-input"
            value={personal.phone}
            onChange={(e) => patch('phone', e.target.value)}
            placeholder="+90 532 000 00 00"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label className="studio-label" htmlFor="cv-location">
            Konum
          </label>
          <input
            id="cv-location"
            className="studio-input"
            value={personal.location}
            onChange={(e) => patch('location', e.target.value)}
            placeholder="Kadıköy, İstanbul"
          />
        </div>
        <div>
          <label className="studio-label" htmlFor="cv-linkedin">
            LinkedIn
          </label>
          <input
            id="cv-linkedin"
            className="studio-input"
            value={personal.linkedin}
            onChange={(e) => patch('linkedin', e.target.value)}
            placeholder="linkedin.com/in/kullanici"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label className="studio-label" htmlFor="cv-github">
            GitHub
          </label>
          <input
            id="cv-github"
            className="studio-input"
            value={personal.github}
            onChange={(e) => patch('github', e.target.value)}
            placeholder="github.com/kullanici"
          />
        </div>
        <div>
          <label className="studio-label" htmlFor="cv-website">
            Web Sitesi / Portföy
          </label>
          <input
            id="cv-website"
            className="studio-input"
            value={personal.website}
            onChange={(e) => patch('website', e.target.value)}
            placeholder="alanadiniz.dev"
          />
        </div>
      </div>

      {/* Optional Photo + ATS Warning */}
      <div className="rounded-md border border-[#E4E2DA] bg-[#FAF9F6] p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {personal.photoDataUrl ? (
              <img
                src={personal.photoDataUrl}
                alt="Yüklenen CV fotoğrafı"
                className="h-11 w-11 rounded-full border border-[#E4E2DA] object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-[#D3D0C5] bg-white text-[#8E8C85]">
                <ImagePlus className="h-4 w-4" />
              </div>
            )}
            <div>
              <p className="text-[12px] font-medium text-[#141413]">
                Vesikalık Fotoğraf (Opsiyonel)
              </p>
              <p className="text-[11px] text-[#6B6A65]">
                Yalnızca tarayıcınızda işlenir; sunucuya gönderilmez.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <label className="cursor-pointer rounded-md border border-[#E4E2DA] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#141413] transition-[background-color,border-color] duration-150 ease-out hover:border-[#D3D0C5] hover:bg-[#F6F5F1]">
              {personal.photoDataUrl ? 'Değiştir' : 'Fotoğraf Seç'}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {personal.photoDataUrl ? (
              <button
                type="button"
                onClick={() => patch('photoDataUrl', '')}
                className="cursor-pointer rounded-md border border-[#E4E2DA] bg-white px-2 py-1 text-[11.5px] font-medium text-[#B91C1C] transition-[background-color] duration-150 ease-out hover:bg-[#FEF2F2]"
              >
                Kaldır
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-2.5 flex items-start gap-2 rounded bg-[#FEF3C7]/65 px-2.5 py-1.5 text-[11px] leading-snug text-[#92400E]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <strong>ATS Uyarısı:</strong> Global teknoloji şirketleri ve ABD/İngiltere
            başvurularında fotoğrafsız CV önerilir. Yalnızca yerel/fotoğraf talep eden
            ilanlarda ekleyin.
          </span>
        </div>

        {photoError ? (
          <p className="mt-2 text-[11.5px] text-[#B91C1C]">{photoError}</p>
        ) : null}
      </div>
    </div>
  );
}

export function SummaryEditor({
  summary,
  onChange,
}: {
  summary: string;
  onChange: (next: string) => void;
}) {
  const words = summary.trim() ? summary.trim().split(/\s+/).length : 0;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="studio-label mb-0" htmlFor="cv-summary">
          2–3 cümlelik rol ve etki özeti
        </label>
        <span
          className={`text-[11px] tabular-nums ${
            words >= 22 && words <= 85 ? 'text-[#0F766E]' : 'text-[#787772]'
          }`}
        >
          {words} kelime (ideal: 25–75)
        </span>
      </div>
      <textarea
        id="cv-summary"
        rows={4}
        className="studio-input resize-y"
        value={summary}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Deneyim yılınız, uzmanlık alanlarınız ve ölçülebilir katkılarınızı sade bir dille özetleyin..."
      />
    </div>
  );
}

export function ExperienceEditor({
  items,
  onChange,
}: {
  items: ExperienceItem[];
  onChange: (next: ExperienceItem[]) => void;
}) {
  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        id: uid('exp'),
        role: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        bullets: [''],
      },
    ]);
  };

  return (
    <div className="space-y-3">
      <Reorder.Group axis="y" values={items} onReorder={onChange} className="space-y-2.5">
        {items.map((item, index) => (
          <DraggableItemCard
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            title={
              item.role.trim() || item.company.trim()
                ? `${item.role.trim() || 'Pozisyon'}${item.company.trim() ? ` · ${item.company.trim()}` : ''}`
                : `Deneyim #${index + 1}`
            }
            onMove={(delta) => onChange(moveItem(items, index, delta))}
            onDelete={() => onChange(items.filter((x) => x.id !== item.id))}
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="studio-label">Pozisyon</label>
                  <input
                    className="studio-input"
                    value={item.role}
                    onChange={(e) => updateItem(item.id, { role: e.target.value })}
                    placeholder="Kıdemli Önyüz Mühendisi"
                  />
                </div>
                <div>
                  <label className="studio-label">Şirket</label>
                  <input
                    className="studio-input"
                    value={item.company}
                    onChange={(e) => updateItem(item.id, { company: e.target.value })}
                    placeholder="Kuzey Finans Teknolojileri"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div>
                  <label className="studio-label">Başlangıç</label>
                  <input
                    className="studio-input"
                    value={item.startDate}
                    onChange={(e) => updateItem(item.id, { startDate: e.target.value })}
                    placeholder="Mar 2023"
                  />
                </div>
                <div>
                  <label className="studio-label">Bitiş</label>
                  <input
                    className="studio-input disabled:bg-[#F2F0E9] disabled:text-[#8E8C85]"
                    value={item.current ? '' : item.endDate}
                    disabled={item.current}
                    onChange={(e) => updateItem(item.id, { endDate: e.target.value })}
                    placeholder={item.current ? 'Halen' : 'Şub 2025'}
                  />
                </div>
                <div>
                  <label className="studio-label">Konum</label>
                  <input
                    className="studio-input"
                    value={item.location}
                    onChange={(e) => updateItem(item.id, { location: e.target.value })}
                    placeholder="İstanbul"
                  />
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-[#575652]">
                <input
                  type="checkbox"
                  checked={item.current}
                  onChange={(e) => updateItem(item.id, { current: e.target.checked })}
                  className="h-3.5 w-3.5 rounded accent-[#0F766E]"
                />
                <span>Halen bu rolde çalışıyorum</span>
              </label>

              {/* Achievement Bullets */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="studio-label mb-0">Başarı ve Sorumluluk Maddeleri</span>
                  <button
                    type="button"
                    onClick={() => updateItem(item.id, { bullets: [...item.bullets, ''] })}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-medium text-[#0F766E] hover:underline"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Madde ekle</span>
                  </button>
                </div>

                {item.bullets.map((bullet, bIdx) => (
                  <div key={bIdx} className="flex items-start gap-1.5">
                    <span className="mt-2 select-none text-[12px] text-[#8E8C85]">•</span>
                    <textarea
                      rows={2}
                      className="studio-input flex-1 resize-y"
                      value={bullet}
                      onChange={(e) => {
                        const nextBullets = [...item.bullets];
                        nextBullets[bIdx] = e.target.value;
                        updateItem(item.id, { bullets: nextBullets });
                      }}
                      placeholder="Ölçülebilir sonuç ekleyin (örn. yanıt süresini %38 düşürdü)..."
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextBullets = item.bullets.filter((_, i) => i !== bIdx);
                        updateItem(item.id, { bullets: nextBullets.length ? nextBullets : [''] });
                      }}
                      aria-label="Maddeyi sil"
                      className="mt-1.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[#8E8C85] transition-[background-color,color] duration-150 ease-out hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </DraggableItemCard>
        ))}
      </Reorder.Group>

      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        onClick={addItem}
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-[#CFCBC0] bg-white py-2 text-[12px] font-medium text-[#141413] transition-[background-color,border-color] duration-150 ease-out hover:border-[#0F766E] hover:bg-[#0F766E]/4 hover:text-[#0F766E]"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>İş Deneyimi Ekle</span>
      </motion.button>
    </div>
  );
}

export function EducationEditor({
  items,
  onChange,
}: {
  items: EducationItem[];
  onChange: (next: EducationItem[]) => void;
}) {
  const updateItem = (id: string, patch: Partial<EducationItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        id: uid('edu'),
        school: '',
        degree: '',
        field: '',
        location: '',
        startDate: '',
        endDate: '',
        gpa: '',
      },
    ]);
  };

  return (
    <div className="space-y-3">
      <Reorder.Group axis="y" values={items} onReorder={onChange} className="space-y-2.5">
        {items.map((item, index) => (
          <DraggableItemCard
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            title={item.school.trim() || `Eğitim #${index + 1}`}
            onMove={(delta) => onChange(moveItem(items, index, delta))}
            onDelete={() => onChange(items.filter((x) => x.id !== item.id))}
          >
            <div className="space-y-2.5">
              <div>
                <label className="studio-label">Okul / Üniversite</label>
                <input
                  className="studio-input"
                  value={item.school}
                  onChange={(e) => updateItem(item.id, { school: e.target.value })}
                  placeholder="İstanbul Teknik Üniversitesi"
                />
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="studio-label">Derece</label>
                  <input
                    className="studio-input"
                    value={item.degree}
                    onChange={(e) => updateItem(item.id, { degree: e.target.value })}
                    placeholder="Lisans"
                  />
                </div>
                <div>
                  <label className="studio-label">Bölüm</label>
                  <input
                    className="studio-input"
                    value={item.field}
                    onChange={(e) => updateItem(item.id, { field: e.target.value })}
                    placeholder="Bilgisayar Mühendisliği"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div>
                  <label className="studio-label">Başlangıç</label>
                  <input
                    className="studio-input"
                    value={item.startDate}
                    onChange={(e) => updateItem(item.id, { startDate: e.target.value })}
                    placeholder="2016"
                  />
                </div>
                <div>
                  <label className="studio-label">Bitiş</label>
                  <input
                    className="studio-input"
                    value={item.endDate}
                    onChange={(e) => updateItem(item.id, { endDate: e.target.value })}
                    placeholder="2020"
                  />
                </div>
                <div>
                  <label className="studio-label">GANO / GPA</label>
                  <input
                    className="studio-input"
                    value={item.gpa}
                    onChange={(e) => updateItem(item.id, { gpa: e.target.value })}
                    placeholder="3.54 / 4.00"
                  />
                </div>
                <div>
                  <label className="studio-label">Şehir</label>
                  <input
                    className="studio-input"
                    value={item.location}
                    onChange={(e) => updateItem(item.id, { location: e.target.value })}
                    placeholder="İstanbul"
                  />
                </div>
              </div>
            </div>
          </DraggableItemCard>
        ))}
      </Reorder.Group>

      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        onClick={addItem}
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-[#CFCBC0] bg-white py-2 text-[12px] font-medium text-[#141413] transition-[background-color,border-color] duration-150 ease-out hover:border-[#0F766E] hover:bg-[#0F766E]/4 hover:text-[#0F766E]"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>Eğitim Ekle</span>
      </motion.button>
    </div>
  );
}

export function SkillsEditor({
  skills,
  onChange,
}: {
  skills: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState('');

  const commitDraft = () => {
    const pieces = draft
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    if (pieces.length === 0) return;
    const existingLower = new Set(skills.map((s) => s.toLowerCase()));
    const fresh = pieces.filter((p) => !existingLower.has(p.toLowerCase()));
    if (fresh.length > 0) {
      onChange([...skills, ...fresh]);
    }
    setDraft('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commitDraft();
    } else if (e.key === 'Backspace' && !draft && skills.length > 0) {
      onChange(skills.slice(0, -1));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          className="studio-input flex-1"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Yetenek yazın ve Enter’a basın (virgülle çoklu eklenebilir)"
        />
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          onClick={commitDraft}
          className="shrink-0 cursor-pointer rounded-md border border-[#E4E2DA] bg-white px-3 text-[12px] font-medium text-[#141413] transition-[background-color,border-color] duration-150 ease-out hover:border-[#0F766E] hover:text-[#0F766E]"
        >
          Ekle
        </motion.button>
      </div>

      {skills.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {skills.map((skill, idx) => (
            <span
              key={`${skill}-${idx}`}
              className="inline-flex items-center gap-1 rounded-md border border-[#E4E2DA] bg-[#FAF9F6] py-1 pl-2.5 pr-1.5 text-[12px] font-medium text-[#141413]"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => onChange(skills.filter((_, i) => i !== idx))}
                aria-label={`${skill} yeteneğini kaldır`}
                className="flex h-4 w-4 cursor-pointer items-center justify-center rounded text-[#8E8C85] transition-[background-color,color] duration-150 ease-out hover:bg-[#ECEAE2] hover:text-[#141413]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[12px] text-[#787772]">
          Henüz yetenek eklenmedi. İlan anahtar kelimelerine uygun 6–12 yetenek ekleyin.
        </p>
      )}
    </div>
  );
}

export function ProjectsEditor({
  items,
  onChange,
}: {
  items: ProjectItem[];
  onChange: (next: ProjectItem[]) => void;
}) {
  const updateItem = (id: string, patch: Partial<ProjectItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    onChange([
      ...items,
      {
        id: uid('proj'),
        name: '',
        role: '',
        link: '',
        date: '',
        summary: '',
        highlights: [''],
      },
    ]);
  };

  return (
    <div className="space-y-3">
      <Reorder.Group axis="y" values={items} onReorder={onChange} className="space-y-2.5">
        {items.map((item, index) => (
          <DraggableItemCard
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            title={item.name.trim() || `Proje #${index + 1}`}
            onMove={(delta) => onChange(moveItem(items, index, delta))}
            onDelete={() => onChange(items.filter((x) => x.id !== item.id))}
          >
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="studio-label">Proje Adı</label>
                  <input
                    className="studio-input"
                    value={item.name}
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                    placeholder="Açık Fatura Doğrulayıcı"
                  />
                </div>
                <div>
                  <label className="studio-label">Rol</label>
                  <input
                    className="studio-input"
                    value={item.role}
                    onChange={(e) => updateItem(item.id, { role: e.target.value })}
                    placeholder="Geliştirici & Bakımcı"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="studio-label">Bağlantı</label>
                  <input
                    className="studio-input"
                    value={item.link}
                    onChange={(e) => updateItem(item.id, { link: e.target.value })}
                    placeholder="github.com/kullanici/proje"
                  />
                </div>
                <div>
                  <label className="studio-label">Yıl / Tarih</label>
                  <input
                    className="studio-input"
                    value={item.date}
                    onChange={(e) => updateItem(item.id, { date: e.target.value })}
                    placeholder="2025"
                  />
                </div>
              </div>

              <div>
                <label className="studio-label">Kısa Açıklama</label>
                <input
                  className="studio-input"
                  value={item.summary}
                  onChange={(e) => updateItem(item.id, { summary: e.target.value })}
                  placeholder="Projenin çözdüğü problem ve temel mimari..."
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="studio-label mb-0">Öne Çıkan Sonuçlar</span>
                  <button
                    type="button"
                    onClick={() => updateItem(item.id, { highlights: [...item.highlights, ''] })}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-medium text-[#0F766E] hover:underline"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Madde ekle</span>
                  </button>
                </div>
                {item.highlights.map((hl, hIdx) => (
                  <div key={hIdx} className="flex items-start gap-1.5">
                    <span className="mt-2 select-none text-[12px] text-[#8E8C85]">•</span>
                    <textarea
                      rows={2}
                      className="studio-input flex-1 resize-y"
                      value={hl}
                      onChange={(e) => {
                        const next = [...item.highlights];
                        next[hIdx] = e.target.value;
                        updateItem(item.id, { highlights: next });
                      }}
                      placeholder="Performans, kullanıcı veya etki metriği..."
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = item.highlights.filter((_, i) => i !== hIdx);
                        updateItem(item.id, { highlights: next.length ? next : [''] });
                      }}
                      aria-label="Maddeyi sil"
                      className="mt-1.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[#8E8C85] transition-[background-color,color] duration-150 ease-out hover:bg-[#FEE2E2] hover:text-[#B91C1C]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </DraggableItemCard>
        ))}
      </Reorder.Group>

      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        onClick={addItem}
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-[#CFCBC0] bg-white py-2 text-[12px] font-medium text-[#141413] transition-[background-color,border-color] duration-150 ease-out hover:border-[#0F766E] hover:bg-[#0F766E]/4 hover:text-[#0F766E]"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>Proje Ekle</span>
      </motion.button>
    </div>
  );
}

export function CredentialsEditor({
  certifications,
  languages,
  onChangeCertifications,
  onChangeLanguages,
}: {
  certifications: CertificationItem[];
  languages: LanguageItem[];
  onChangeCertifications: (next: CertificationItem[]) => void;
  onChangeLanguages: (next: LanguageItem[]) => void;
}) {
  const updateCert = (id: string, patch: Partial<CertificationItem>) => {
    onChangeCertifications(certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const updateLang = (id: string, patch: Partial<LanguageItem>) => {
    onChangeLanguages(languages.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  return (
    <div className="space-y-5">
      {/* Certifications */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-[12px] font-semibold text-[#141413]">Sertifikalar</h4>
          <button
            type="button"
            onClick={() =>
              onChangeCertifications([
                ...certifications,
                { id: uid('cert'), name: '', issuer: '', date: '' },
              ])
            }
            className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-medium text-[#0F766E] hover:underline"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Sertifika Ekle</span>
          </button>
        </div>

        <Reorder.Group
          axis="y"
          values={certifications}
          onReorder={onChangeCertifications}
          className="space-y-2"
        >
          {certifications.map((cert, index) => (
            <DraggableItemCard
              key={cert.id}
              item={cert}
              index={index}
              total={certifications.length}
              title={cert.name.trim() || `Sertifika #${index + 1}`}
              onMove={(delta) =>
                onChangeCertifications(moveItem(certifications, index, delta))
              }
              onDelete={() =>
                onChangeCertifications(certifications.filter((c) => c.id !== cert.id))
              }
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-6">
                <div className="sm:col-span-3">
                  <label className="studio-label">Sertifika Adı</label>
                  <input
                    className="studio-input"
                    value={cert.name}
                    onChange={(e) => updateCert(cert.id, { name: e.target.value })}
                    placeholder="AWS Certified Solutions Architect"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="studio-label">Kurum</label>
                  <input
                    className="studio-input"
                    value={cert.issuer}
                    onChange={(e) => updateCert(cert.id, { issuer: e.target.value })}
                    placeholder="Amazon Web Services"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="studio-label">Yıl</label>
                  <input
                    className="studio-input"
                    value={cert.date}
                    onChange={(e) => updateCert(cert.id, { date: e.target.value })}
                    placeholder="2024"
                  />
                </div>
              </div>
            </DraggableItemCard>
          ))}
        </Reorder.Group>
      </div>

      {/* Languages */}
      <div className="space-y-2.5 border-t border-[#ECEAE2] pt-4">
        <div className="flex items-center justify-between">
          <h4 className="text-[12px] font-semibold text-[#141413]">Yabancı Diller</h4>
          <button
            type="button"
            onClick={() =>
              onChangeLanguages([...languages, { id: uid('lang'), name: '', level: '' }])
            }
            className="inline-flex cursor-pointer items-center gap-1 text-[11.5px] font-medium text-[#0F766E] hover:underline"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Dil Ekle</span>
          </button>
        </div>

        <Reorder.Group
          axis="y"
          values={languages}
          onReorder={onChangeLanguages}
          className="space-y-2"
        >
          {languages.map((lang, index) => (
            <DraggableItemCard
              key={lang.id}
              item={lang}
              index={index}
              total={languages.length}
              title={
                lang.name.trim()
                  ? `${lang.name.trim()}${lang.level.trim() ? ` (${lang.level.trim()})` : ''}`
                  : `Dil #${index + 1}`
              }
              onMove={(delta) => onChangeLanguages(moveItem(languages, index, delta))}
              onDelete={() =>
                onChangeLanguages(languages.filter((l) => l.id !== lang.id))
              }
            >
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <label className="studio-label">Dil</label>
                  <input
                    className="studio-input"
                    value={lang.name}
                    onChange={(e) => updateLang(lang.id, { name: e.target.value })}
                    placeholder="İngilizce"
                  />
                </div>
                <div>
                  <label className="studio-label">Seviye</label>
                  <input
                    className="studio-input"
                    value={lang.level}
                    onChange={(e) => updateLang(lang.id, { level: e.target.value })}
                    placeholder="İleri (C1)"
                  />
                </div>
              </div>
            </DraggableItemCard>
          ))}
        </Reorder.Group>
      </div>
    </div>
  );
}

export type CvUpdater = (updater: (prev: CvDocument) => CvDocument) => void;
