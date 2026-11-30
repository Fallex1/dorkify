import type { Language } from '../state/useLanguage';

const translations = {
  id: {
    eyebrow: 'Gratis, tidak perlu akun',
    title: 'Pembangun Kueri Google untuk Riset dan Audit',
    lead: 'Tulis topik yang Anda cari, tambah teknik yang Anda butuhkan, dan lihat kueri tersusun sendiri. Salin itu, atau buka Google saat sudah tepat. Segala yang Anda ketik tidak pernah keluar dari halaman ini sampai Anda melakukannya.',
    note: '22 operator dan 41 resep, masing-masing dijelaskan. Tidak ada cookie, tidak ada analitik, tidak ada hasil pencarian yang disimpan.',
    tapeLabel: 'Contoh',
    tapeNote: 'Laporan kualitas udara Indonesia, diformat PDF sejak 2025',
  },
  en: {
    eyebrow: 'Free tool, no account',
    title: 'Google dork builder for research and audits',
    lead: 'Type a topic, add the operators you need, and watch the query assemble itself. Copy it, or open Google when it reads right. Nothing you type leaves this page until you do.',
    note: '22 operators and 41 recipes, each one explained. No cookies, no analytics, no search results stored.',
    tapeLabel: 'For example',
    tapeNote: 'Indonesian air-quality reports, published as PDFs since 2025',
  },
} as const;

export const Hero = ({ lang }: { lang: Language }) => {
  const t = translations[lang];

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero__inner">
          <p className="eyebrow" data-enter="1">
            {t.eyebrow}
          </p>
          <h1 id="hero-title" data-enter="1">
            {t.title}
          </h1>
          <p className="hero__lead" data-enter="2">
            {t.lead}
          </p>
          <p className="hero__note" data-enter="3">
            {t.note}
          </p>
        </div>

        <div className="hero__tape" data-enter="3" aria-hidden="true">
          <span className="hero__tape-label">{t.tapeLabel}</span>
          <code className="hero__tape-query">
            <span>site:go.id</span> <span>filetype:pdf</span> <span>after:2025-01-01</span>
          </code>
          <span className="hero__tape-note">{t.tapeNote}</span>
        </div>
      </div>
    </section>
  );
};
