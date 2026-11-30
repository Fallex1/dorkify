import { useLanguage } from '../state/useLanguage';

const copy = {
  id: {
    title: 'Bangun di sini. Cari di sana.',
    desc: 'Dorkify menulis kueri dan mengirimkannya ke Google di tab baru. Ia tidak mengambil, membaca, atau menyimpan apa yang dikembalikan Google.',
    about: 'Tentang',
    aboutText: 'Alat gratis untuk mempelajari operator pencarian Google.',
    product: 'Produk',
    builder: 'Bangun',
    recipes: 'Resep',
    reference: 'Referensi',
    legal: 'Hukum',
    privacy: 'Privasi',
    terms: 'Terma dan penggunaan yang bertanggung jawab',
    back: 'Kembali ke pembangun',
  },
  en: {
    title: 'Build the query here. Search there.',
    desc: 'Dorkify writes the query and hands it to Google in a new tab. It does not fetch, read or store what Google returns.',
    about: 'About',
    aboutText: 'A free tool for learning Google search operators.',
    product: 'Product',
    builder: 'Builder',
    recipes: 'Recipes',
    reference: 'Reference',
    legal: 'Legal',
    privacy: 'Privacy',
    terms: 'Terms and responsible use',
    back: 'Back to builder',
  },
} as const;

export const Footer = ({ compact = false }: { compact?: boolean }) => {
  const { lang } = useLanguage();
  const t = copy[lang];

  return (
    <footer className="footer">
      <div className="wrap">
        {!compact && (
          <div className="footer__close">
            <div>
              <h2>{t.title}</h2>
              <p>{t.desc}</p>
            </div>
            <a className="btn btn--secondary" href="#builder">
              {t.back}
            </a>
          </div>
        )}

        <div className="footer__body">
          <div className="footer__col">
            <h3>{t.about}</h3>
            <p className="footer__note">{t.aboutText}</p>
          </div>
          <nav className="footer__col" aria-label={t.product}>
            <h3>{t.product}</h3>
            <a href="#builder">{t.builder}</a>
            <a href="#recipes">{t.recipes}</a>
            <a href="#reference">{t.reference}</a>
          </nav>
          <nav className="footer__col" aria-label={t.legal}>
            <h3>{t.legal}</h3>
            <a href="#/privacy">{t.privacy}</a>
            <a href="#/terms">{t.terms}</a>
          </nav>
        </div>

        <div className="footer__wordmark" aria-hidden="true">
          Dorkify
        </div>
      </div>
    </footer>
  );
};
