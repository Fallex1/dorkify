import { useMemo, useState } from 'react';
import { PRESETS, PRESET_GROUPS } from '../engine/presets';
import type { PresetDef } from '../types/schema';
import { useLanguage } from '../state/useLanguage';

interface RecipesProps {
  onUse: (preset: PresetDef) => void;
  activePresetId?: string;
}

const copy = {
  id: {
    title: 'Resep',
    lead: 'Resep mengisi form untuk Anda. Pilih satu, lalu beri topik, produk, atau domain yang diminta. Setiap resep adalah pola yang bisa Anda salin setelah dilihat.',
    filterLabel: 'Saring resep berdasarkan kelompok',
    all: 'Semua resep',
    noticeStrong: 'Periksa situs Anda sendiri saja.',
    notice:
      'Resep own-site mencari berkas dan halaman yang terekspos. Gunakan pada domain yang Anda miliki atau punya izin tertulis untuk diuji. Jangan pernah menjalankannya pada situs orang lain.',
    shown: '{count} resep ditampilkan.',
    ownSite: 'Situs sendiri',
    inBuilder: 'Ada di pembangun',
    use: 'Pakai resep ini',
    footnote:
      'Resep adalah titik awal, bukan jaminan. Hasil Google berbeda menurut negara, tanggal, dan indeks, dan operator berubah tanpa pemberitahuan.',
  },
  en: {
    title: 'Recipes',
    lead: 'A recipe fills the form for you. Pick one, then give it the topic, product or domain it asks for. Every recipe is a pattern you can copy once you see it.',
    filterLabel: 'Filter recipes by group',
    all: 'All recipes',
    noticeStrong: 'Check your own site only.',
    notice:
      'The own-site recipes look for exposed files and pages. Use them on a domain you own or have written permission to test. Never run them against someone else\u2019s site.',
    shown: '{count} recipes shown.',
    ownSite: 'Own site',
    inBuilder: 'In the builder',
    use: 'Use this recipe',
    footnote:
      'Recipes are starting points, not guarantees. Google results differ by country, date and index, and operators change without notice.',
  },
} as const;

const ALL = '__all__';

export const Recipes = ({ onUse, activePresetId }: RecipesProps) => {
  const { lang } = useLanguage();
  const t = copy[lang];
  const [filter, setFilter] = useState(ALL);

  const visible = useMemo(
    () => (filter === ALL ? PRESETS : PRESETS.filter((preset) => preset.group === filter)),
    [filter]
  );

  const showsOwnSites = visible.some((preset) => preset.ownSite);

  return (
    <section className="section" id="recipes" aria-labelledby="recipes-title">
      <div className="wrap">
        <div className="section__head">
          <h2 id="recipes-title">{t.title}</h2>
          <p className="section__lead">{t.lead}</p>
        </div>

        <div className="filters" role="group" aria-label={t.filterLabel}>
          {[ALL, ...PRESET_GROUPS].map((group) => (
            <button
              key={group}
              type="button"
              className="filter"
              aria-pressed={filter === group}
              onClick={() => setFilter(group)}
            >
              {group === ALL ? t.all : group}
            </button>
          ))}
        </div>

        {showsOwnSites && (
          <p className="notice">
            <strong>{t.noticeStrong}</strong> {t.notice}
          </p>
        )}

        <p className="sr-only" aria-live="polite">
          {t.shown.replace('{count}', String(visible.length))}
        </p>

        <div className="preset-grid">
          {visible.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="preset"
              aria-pressed={activePresetId === preset.id}
              onClick={() => onUse(preset)}
            >
              <span className="preset__top">
                <span className="preset__label">{preset.label}</span>
                {preset.ownSite && <span className="preset__tag">{t.ownSite}</span>}
              </span>
              <code className="preset__pattern">{preset.pattern}</code>
              <span className="preset__action">
                {activePresetId === preset.id ? t.inBuilder : t.use} &rarr;
              </span>
            </button>
          ))}
        </div>

        <p className="ref-note">{t.footnote}</p>
      </div>
    </section>
  );
};
