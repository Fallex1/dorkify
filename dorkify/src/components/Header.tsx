import { useLanguage } from '../state/useLanguage';
import type { Theme } from '../state/useTheme';
import { MoonIcon, SunIcon } from './Icons';

const copy = {
  id: {
    skip: 'Lewati ke konten',
    sections: 'Bagian',
    builder: 'Bangun',
    recipes: 'Resep',
    reference: 'Referensi',
    language: 'Ganti ke bahasa Inggris',
    light: 'Terang',
    dark: 'Gelap',
    toLight: 'Gunakan tema terang',
    toDark: 'Gunakan tema gelap',
  },
  en: {
    skip: 'Skip to content',
    sections: 'Sections',
    builder: 'Builder',
    recipes: 'Recipes',
    reference: 'Reference',
    language: 'Switch to Indonesian',
    light: 'Light',
    dark: 'Dark',
    toLight: 'Use light theme',
    toDark: 'Use dark theme',
  },
};

export const Header = ({
  theme,
  onToggleTheme,
}: {
  theme: Theme;
  onToggleTheme: () => void;
}) => {
  const { lang, toggle } = useLanguage();
  const t = copy[lang];

  return (
    <header className="nav">
      <div className="wrap nav__inner">
        <a className="skip-link" href="#main">
          {t.skip}
        </a>
        <a className="brand" href="#top">
          Dorkify
        </a>
        <nav className="nav__links" aria-label={t.sections}>
          <a href="#builder">{t.builder}</a>
          <a href="#recipes">{t.recipes}</a>
          <a href="#reference">{t.reference}</a>
        </nav>
        <div className="nav__right">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label={t.language}
            title={t.language}
          >
            {lang === 'id' ? 'EN' : 'ID'}
          </button>
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.toLight : t.toDark}
            title={theme === 'dark' ? t.toLight : t.toDark}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            <span className="theme-toggle__text">
              {theme === 'dark' ? t.light : t.dark}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
