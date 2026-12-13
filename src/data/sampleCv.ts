import type { CvDocument, SectionKey } from '../types/cv';

export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  'summary',
  'experience',
  'projects',
  'skills',
  'education',
  'credentials',
];

export function createSampleCv(): CvDocument {
  return {
    version: 1,
    language: 'tr',
    templateId: 'classic',
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    personal: {
      fullName: 'Deniz Çağıl Özdemir',
      title: 'Kıdemli Yazılım Mühendisi · Önyüz & Dağıtık Sistemler',
      email: 'deniz.ozdemir@ornekposta.com',
      phone: '+90 532 000 48 19',
      location: 'Kadıköy, İstanbul',
      linkedin: 'linkedin.com/in/denizcagilozdemir',
      github: 'github.com/denizozdemir',
      website: 'denizozdemir.dev',
      photoDataUrl: '',
    },
    summary:
      'Ölçeklenebilir web uygulamaları ve finansal işlem arayüzleri geliştirmede 6+ yıl deneyimli yazılım mühendisi. TypeScript, React ve yüksek erişilebilirlikli API mimarilerinde uzman; ölçülebilir performans iyileştirmeleri, tasarım sistemi kurulumu ve ekip içi kod kalitesi standartlarıyla ürün teslim hızını artırmaya odaklı.',
    experience: [
      {
        id: 'exp-1',
        role: 'Kıdemli Önyüz Mühendisi',
        company: 'Kuzey Finans Teknolojileri',
        location: 'İstanbul (Hibrit)',
        startDate: 'Mar 2023',
        endDate: '',
        current: true,
        bullets: [
          'Aylık 1,4 milyon aktif kullanıcıya hizmet veren kurumsal ödeme panelini React 19 ve TypeScript ile yeniden yapılandırarak ilk yükleme süresini %42 azalttı.',
          'Ortak bileşen kütüphanesi ve erişilebilirlik (WCAG AA) test hattını kurarak 4 ürün ekibinin arayüz geliştirme süresini %31 kısalttı.',
          'Gerçek zamanlı döviz ve nakit akışı tablolarında sanallaştırma uygulayarak yoğun işlem saatlerindeki bellek tüketimini 240 MB’tan 85 MB’a düşürdü.',
        ],
      },
      {
        id: 'exp-2',
        role: 'Yazılım Geliştirme Uzmanı',
        company: 'Arı Lojistik Sistemleri',
        location: 'İstanbul',
        startDate: 'Eyl 2020',
        endDate: 'Şub 2023',
        current: false,
        bullets: [
          'Filo rota optimizasyonu ve canlı takip uygulamasını uçtan uca geliştirerek günlük 18.000+ sevkiyatın izlenmesini sağladı.',
          'Node.js ve PostgreSQL tabanlı raporlama servisinde sorgu indeksleme ve önbellekleme yaparak p95 yanıt süresini 1.250 ms’ten 190 ms’e indirdi.',
          'Otomatik uçtan uca test kapsamını %22’den %78’e çıkararak üretim ortamındaki kritik arayüz hatalarını yıllık %64 azalttı.',
        ],
      },
    ],
    education: [
      {
        id: 'edu-1',
        school: 'İstanbul Teknik Üniversitesi',
        degree: 'Lisans',
        field: 'Bilgisayar Mühendisliği',
        location: 'İstanbul',
        startDate: '2016',
        endDate: '2020',
        gpa: '3.54 / 4.00',
      },
    ],
    skills: [
      'TypeScript',
      'React',
      'Next.js',
      'Node.js',
      'PostgreSQL',
      'Tailwind CSS',
      'REST & GraphQL',
      'Web Performansı',
      'Erişilebilirlik (WCAG)',
      'Playwright & Vitest',
      'Docker',
      'CI/CD',
    ],
    projects: [
      {
        id: 'proj-1',
        name: 'Açık Fatura Doğrulayıcı',
        role: 'Geliştirici & Bakımcı',
        link: 'github.com/denizozdemir/acik-fatura',
        date: '2025',
        summary: 'e-Fatura XML şemalarını tarayıcı içinde sunucusuz doğrulayan açık kaynak araç.',
        highlights: [
          'WebAssembly tabanlı şema doğrulama ile 10 MB üstü XML dosyalarını 400 ms altında analiz eder; 620+ GitHub yıldızına ulaştı.',
        ],
      },
    ],
    certifications: [
      {
        id: 'cert-1',
        name: 'AWS Certified Solutions Architect – Associate',
        issuer: 'Amazon Web Services',
        date: '2024',
      },
      {
        id: 'cert-2',
        name: 'Web Accessibility Specialist (WAS) Hazırlık Programı',
        issuer: 'Deque University',
        date: '2023',
      },
    ],
    languages: [
      { id: 'lang-1', name: 'Türkçe', level: 'Ana dil' },
      { id: 'lang-2', name: 'İngilizce', level: 'İleri (C1)' },
      { id: 'lang-3', name: 'Almanca', level: 'Orta (B1)' },
    ],
  };
}

export function createEmptyCv(): CvDocument {
  return {
    version: 1,
    language: 'tr',
    templateId: 'classic',
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    personal: {
      fullName: '',
      title: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      website: '',
      photoDataUrl: '',
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
  };
}
