import type { Language } from '../state/useLanguage';

interface LegalProps {
  kind: 'privacy' | 'terms';
  lang?: Language;
}

const copy = {
  id: {
    back: '\u2190 Kembali ke Dorkify',
    updated: 'Terakhir diperbarui 30 November 2026',
    privacy: {
      title: 'Privasi',
      lead: 'Dorkify tidak punya akun, tidak punya server aplikasi, dan tidak mengumpulkan data pribadi. Semua yang Anda ketik tetap di browser Anda.',
      sections: [
        [
          'Yang tidak dikumpulkan',
          'Dorkify tidak mengumpulkan nama, alamat email, akun, atau data pribadi lain. Tidak ada cookie, tidak ada analitik, tidak ada piksel pelacak, dan tidak ada kueri yang dikirim ke server kami.',
        ],
        [
          'Yang tetap di browser Anda',
          'Teks yang Anda ketik, teknik yang dipilih, dan pratinjau kueri hanya ada di memori halaman ini. Dua preferensi disimpan di localStorage perangkat Anda: tema terang/gelap dan bahasa. Keduanya bisa dihapus kapan saja lewat pengaturan browser.',
        ],
        [
          'Saat kueri dikirim ke Google',
          'Tombol "Buka di Google" membuka google.com di tab baru dengan kueri yang sudah selesai. Di sana berlaku kebijakan privasi dan syarat Google sendiri. Dorkify tidak pernah melihat, membaca, atau menyimpan hasilnya.',
        ],
        [
          'Hosting',
          'Situs ini adalah berkas statis. Penyedia hosting dapat mencatat permintaan berkas biasa seperti alamat IP dan user-agent, sebagaimana layanan web pada umumnya. Dorkify tidak menambahkan pelacakan apa pun di atas itu.',
        ],
        [
          'Anak dan data sensitif',
          'Jangan memasukkan data pribadi sensitif, kredensial, atau informasi rahasia ke kolom mana pun. Dorkify tidak membutuhkannya, dan teks yang Anda ketik tetap terlihat di layar serta di riwayat browser Anda.',
        ],
        [
          'Pemeriksaan own-site',
          'Resep pemeriksaan own-site hanya untuk domain yang Anda miliki atau yang Anda punya izin tertulis untuk diuji. Anda bertanggung jawab memastikan otorisasi sebelum memakai resep tersebut.',
        ],
        [
          'Perubahan',
          'Kebijakan ini dapat diperbarui bila perilaku situs berubah. Tanggal di bawah menunjukkan versi terakhir.',
        ],
      ],
    },
    terms: {
      title: 'Terma dan penggunaan yang bertanggung jawab',
      lead: 'Dorkify adalah alat gratis untuk menyusun kueri pencarian. Dengan memakainya, Anda setuju memakai hasilnya secara sah dan bertanggung jawab.',
      sections: [
        [
          'Untuk riset Anda sendiri',
          'Gunakan Dorkify untuk riset, belajar, dan audit yang sah. Anda bertanggung jawab atas kueri yang Anda buat dan atas tindakan yang Anda lakukan terhadap hasilnya.',
        ],
        [
          'Pemeriksaan own-site memerlukan otorisasi',
          'Resep own-site mencari berkas dan halaman yang terekspos. Jalankan hanya pada domain milik Anda atau domain yang Anda punya izin tertulis untuk diuji. Jangan pernah memakainya pada situs orang lain.',
        ],
        [
          'Tidak ada scraping atau otomatisasi',
          'Dorkify hanya menyusun teks kueri dan membuka Google di tab baru. Dorkify tidak mengambil hasil, tidak melakukan pencarian massal, dan tidak mengotomatiskan permintaan apa pun.',
        ],
        [
          'Tidak ada jaminan',
          'Operator Google tidak terdokumentasi resmi dan dapat berubah tanpa pemberitahuan. Dorkify disediakan "sebagaimana adanya", tanpa jaminan bahwa kueri akan memberi hasil tertentu.',
        ],
        [
          'Batasan tanggung jawab',
          'Sepanjang diizinkan hukum, Dorkify dan pembuatnya tidak bertanggung jawab atas kerugian yang timbul dari penggunaan situs ini atau dari kueri yang Anda jalankan.',
        ],
        [
          'Ketersediaan dan perubahan',
          'Situs dapat berubah, tidak tersedia sementara, atau dihentikan kapan saja. Tanggal di bawah menunjukkan versi terakhir.',
        ],
      ],
    },
  },
  en: {
    back: '\u2190 Back to Dorkify',
    updated: 'Last updated 30 November 2026',
    privacy: {
      title: 'Privacy',
      lead: 'Dorkify has no accounts, no application server, and collects no personal data. Everything you type stays in your browser.',
      sections: [
        [
          'What is not collected',
          'Dorkify does not collect names, email addresses, accounts, or other personal data. There are no cookies, no analytics, no tracking pixels, and no queries sent to our servers.',
        ],
        [
          'What stays in your browser',
          'The text you type, the techniques you select, and the query preview live only in this page\u2019s memory. Two preferences are stored in your device\u2019s localStorage: light/dark theme and language. You can clear both at any time through your browser settings.',
        ],
        [
          'When a query goes to Google',
          'The "Open in Google" button opens google.com in a new tab with the finished query. Google\u2019s own privacy policy and terms apply there. Dorkify never sees, reads, or stores the results.',
        ],
        [
          'Hosting',
          'This site is made of static files. A hosting provider may log ordinary file requests such as IP address and user-agent, as most web services do. Dorkify adds no tracking on top of that.',
        ],
        [
          'Children and sensitive data',
          'Do not enter sensitive personal data, credentials, or confidential information into any field. Dorkify does not need it, and what you type stays visible on screen and in your browser history.',
        ],
        [
          'Own-site checks',
          'Own-site exposure recipes are only for domains you own or have written permission to test. You are responsible for confirming authorisation before using them.',
        ],
        [
          'Changes',
          'This policy may be updated when the site\u2019s behaviour changes. The date below marks the latest version.',
        ],
      ],
    },
    terms: {
      title: 'Terms and responsible use',
      lead: 'Dorkify is a free tool for assembling search queries. By using it, you agree to use the results lawfully and responsibly.',
      sections: [
        [
          'For your own research',
          'Use Dorkify for lawful research, learning, and audits. You are responsible for the queries you build and for what you do with the results.',
        ],
        [
          'Own-site checks require authorisation',
          'Own-site recipes look for exposed files and pages. Run them only on domains you own or have written permission to test. Never use them against someone else\u2019s site.',
        ],
        [
          'No scraping or automation',
          'Dorkify only assembles query text and opens Google in a new tab. It does not fetch results, run bulk searches, or automate any request.',
        ],
        [
          'No warranty',
          'Google\u2019s operators are not officially documented and may change without notice. Dorkify is provided "as is", with no guarantee that a query will return particular results.',
        ],
        [
          'Limitation of liability',
          'To the extent permitted by law, Dorkify and its authors are not liable for any loss arising from use of this site or from queries you run.',
        ],
        [
          'Availability and changes',
          'The site may change, be temporarily unavailable, or be discontinued at any time. The date below marks the latest version.',
        ],
      ],
    },
  },
} as const;

export const Legal = ({ kind, lang = 'id' }: LegalProps) => {
  const text = copy[lang][kind];

  return (
    <article className="doc">
      <a className="doc__back" href="#top">
        {copy[lang].back}
      </a>
      <h1>{text.title}</h1>
      <p className="doc__lead">{text.lead}</p>

      {text.sections.map(([heading, body]) => (
        <section key={heading}>
          <h2>{heading}</h2>
          <p>{body}</p>
        </section>
      ))}

      <p className="doc__updated">{copy[lang].updated}</p>
    </article>
  );
};
