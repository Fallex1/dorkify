import { OPERATORS, OPERATOR_GROUPS } from '../data/catalog';
import { useLanguage } from '../state/useLanguage';

const copy = {
  id: {
    title: 'Referensi',
    lead: 'Semua operator yang dikenal Dorkify, dengan satu baris tentang fungsinya dan contoh kueri yang menunjukkan cara kerjanya. Pembangun mencakup operator yang bisa berdiri sendiri; sisanya ada di sini karena hanya bekerja di dalam istilah lain.',
    patterns: 'Pola pencarian',
    patternsNote:
      'Ini bukan operator. Google mungkin menjawabnya langsung di atas halaman hasil, mungkin juga tidak, tergantung negara dan pertanyaannya.',
    footnote:
      'Google tidak mendokumentasikan sebagian besar operator ini secara resmi, dan perilakunya berubah tanpa pemberitahuan. Perlakukan setiap kueri sebagai titik awal dan periksa sendiri hasilnya.',
  },
  en: {
    title: 'Reference',
    lead: 'Every operator Dorkify knows, with one line on what it does and a query that shows it working. The builder covers the ones that make sense on their own; the rest are listed here because they only work inside another term.',
    patterns: 'Search patterns',
    patternsNote:
      'These are not operators. Google may answer them directly at the top of the results page, or may not, depending on the country and the question.',
    footnote:
      'Google does not document most of these operators officially, and behaviour changes without notice. Treat every query as a starting point and check the results yourself.',
  },
} as const;

export const Reference = () => {
  const { lang } = useLanguage();
  const t = copy[lang];

  return (
    <section className="section" id="reference" aria-labelledby="reference-title">
      <div className="wrap">
        <div className="section__head">
          <h2 id="reference-title">{t.title}</h2>
          <p className="section__lead">{t.lead}</p>
        </div>

        <div className="ref-groups">
          {OPERATOR_GROUPS.map((group) => (
            <div className="ref-group" key={group}>
              <h3>{group}</h3>
              {OPERATORS.filter((operator) => operator.group === group).map((operator) => (
                <div className="ref-row" key={operator.id}>
                  <code className="ref-syntax">{operator.label}</code>
                  <p className="ref-desc">{operator.description}</p>
                  <code className="ref-example">{operator.example}</code>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="ref-group ref-group--wide">
          <h3>{t.patterns}</h3>
          <p className="ref-note">{t.patternsNote}</p>
          {patterns.map((pattern) => (
            <div className="ref-row" key={pattern.label}>
              <code className="ref-syntax">{pattern.label}</code>
              <p className="ref-desc">{pattern.description}</p>
              <code className="ref-example">{pattern.example}</code>
            </div>
          ))}
        </div>

        <p className="ref-note">{t.footnote}</p>
      </div>
    </section>
  );
};

const patterns = [
  {
    label: 'Conversion',
    example: '10 USD in IDR, 5 km in miles',
    description: 'Currency and unit conversion.',
  },
  {
    label: 'Weather and time',
    example: 'weather Jakarta, time in Tokyo',
    description: 'Local weather or the current time in a city.',
  },
  {
    label: 'Calculator',
    example: '15% of 2400',
    description: 'Sums, percentages and simple maths.',
  },
];
