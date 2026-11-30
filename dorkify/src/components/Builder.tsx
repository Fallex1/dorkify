import { useEffect, useRef, useState } from 'react';
import type { QueryController } from '../state/useQueryState';
import { missingFromState, presetById } from '../engine/presets';
import { CheckIcon, CloseIcon, CopyIcon, OpenIcon, SlidersIcon } from './Icons';
import { OperatorPicker } from './OperatorPicker';
import { useLanguage } from '../state/useLanguage';

const copy = {
  id: {
    title: 'Bangun kueri',
    lead: 'Tulis topik, tambah teknik, lihat kueri berkembang. Salin atau buka Google saat sudah tepat.',
    recipe: 'Resep',
    noRecipe: 'Belum ada resep dipilih',
    browse: 'Lihat resep',
    fillIn: 'Isi {count} kolom',
    clear: 'Bersihkan form',
    keywords: 'Kata kunci',
    exactPhrase: 'Frase tepat',
    excludeWords: 'Kata yang dikecualikan',
    excludeSites: 'Situs yang dikecualikan',
    optional: 'opsional',
    keywordsHelp: 'Yang Anda cari. Pisahkan kata dengan spasi.',
    keywordsPlaceholder: 'adaptasi iklim',
    phraseHelp: 'Satu frasa, dicocokkan kata per kata.',
    phrasePlaceholder: 'rencana adaptasi',
    wordsHelp: 'Kata yang dibuang, dipisahkan koma.',
    wordsPlaceholder: 'iklan, sponsor',
    sitesHelp: 'Domain yang dibuang, dipisahkan koma.',
    sitesPlaceholder: 'pinterest.com',
    matchAll: 'Semua kata',
    matchAny: 'Kata mana pun',
    matchMode: 'Mode pencocokan',
    techniques: 'Teknik',
    tapToAdd: 'Ketuk untuk menambah',
    allTechniques: 'Semua teknik',
    close: 'Tutup',
    preview: 'Pratinjau langsung',
    wordCount: '{count} / 32 kata',
    emptyPreview: 'Kueri Anda muncul di sini',
    open: 'Buka di Google',
    copy: 'Salin kueri',
    copied: 'Tersalin',
    copyFailed: 'Tekan Ctrl+C untuk menyalin',
    openNote: 'Buka di Google mengirim kueri ke google.com di tab baru.',
    announce: 'Kueri',
    emptyAnnounce: 'Kueri kosong.',
    sheetTitle: 'Semua teknik',
  },
  en: {
    title: 'Build the query',
    lead: 'Type a topic, add techniques, watch the query assemble itself. Copy it or open Google when it reads right.',
    recipe: 'Recipe',
    noRecipe: 'No recipe selected',
    browse: 'Browse recipes',
    fillIn: 'Fill in {count} fields',
    clear: 'Clear form',
    keywords: 'Keywords',
    exactPhrase: 'Exact phrase',
    excludeWords: 'Excluded words',
    excludeSites: 'Excluded sites',
    optional: 'optional',
    keywordsHelp: 'What you are looking for. Separate words with a space.',
    keywordsPlaceholder: 'climate adaptation',
    phraseHelp: 'One phrase, matched word for word.',
    phrasePlaceholder: 'adaptation plan',
    wordsHelp: 'Words to leave out, separated by commas.',
    wordsPlaceholder: 'ads, sponsored',
    sitesHelp: 'Domains to leave out, separated by commas.',
    sitesPlaceholder: 'pinterest.com',
    matchAll: 'All words',
    matchAny: 'Any words',
    matchMode: 'Match mode',
    techniques: 'Techniques',
    tapToAdd: 'Tap to add',
    allTechniques: 'All techniques',
    close: 'Close',
    preview: 'Live preview',
    wordCount: '{count} / 32 words',
    emptyPreview: 'Your query appears here',
    open: 'Open in Google',
    copy: 'Copy query',
    copied: 'Copied',
    copyFailed: 'Press Ctrl+C to copy',
    openNote: 'Open in Google sends the query to google.com in a new tab.',
    announce: 'Query',
    emptyAnnounce: 'The query is empty.',
    sheetTitle: 'All techniques',
  },
};

type Copy = (typeof copy)['id'];

export const Builder = ({ query }: { query: QueryController }) => {
  const { state, result, isDirty, clear } = query;
  const { lang } = useLanguage();
  const t: Copy = copy[lang];

  const preset = presetById(state.activePresetId);
  const missing = preset ? missingFromState(preset, state) : [];

  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [announcement, setAnnouncement] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const queryRef = useRef<HTMLElement | null>(null);
  const sheetRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setAnnouncement(
        result.rawQuery ? `${t.announce}: ${result.rawQuery}` : t.emptyAnnounce
      );
    }, 700);
    return () => window.clearTimeout(id);
  }, [result.rawQuery, t]);

  const selectQuery = () => {
    const node = queryRef.current;
    if (!node) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const copyQuery = async () => {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(result.rawQuery);
      setCopyState('copied');
    } catch {
      selectQuery();
      setCopyState('failed');
    }
    timer.current = window.setTimeout(() => setCopyState('idle'), 4000);
  };

  const copyLabel =
    copyState === 'copied' ? t.copied : copyState === 'failed' ? t.copyFailed : t.copy;

  const actions = (
    <>
      {result.isValid ? (
        <a
          className="btn btn--primary"
          href={result.googleUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.open}
          <OpenIcon />
        </a>
      ) : (
        <button type="button" className="btn btn--primary" disabled>
          {t.open}
        </button>
      )}
      <button
        type="button"
        className="btn btn--secondary"
        onClick={copyQuery}
        disabled={!result.isValid}
        aria-label={t.copy}
      >
        {copyState === 'copied' ? <CheckIcon /> : <CopyIcon />}
        {copyLabel}
      </button>
    </>
  );

  return (
    <section className="section" id="builder" aria-labelledby="builder-title">
      <div className="wrap">
        <div className="section__head">
          <h2 id="builder-title">{t.title}</h2>
          <p className="section__lead">{t.lead}</p>
        </div>

        <div className="workbench">
          <div className="workbench__bar">
            {preset ? (
              <div className="recipe">
                <span>{t.recipe}</span>
                <span className="recipe__name">{preset.label}</span>
                {missing.length > 0 && (
                  <span className="recipe__need">
                    {t.fillIn.replace('{count}', String(missing.length))}
                  </span>
                )}
                <code className="recipe__pattern">{preset.pattern}</code>
              </div>
            ) : (
              <p>
                {t.noRecipe}{' '}
                <a className="link" href="#recipes">
                  {t.browse}
                </a>
              </p>
            )}
            <div className="workbench__tools">
              {isDirty && (
                <button type="button" className="btn btn--ghost" onClick={clear}>
                  {t.clear}
                </button>
              )}
            </div>
          </div>

          <div className="builder__form">
            <div className="fields">
              <div className="field">
                <div className="field__top">
                  <label className="field__label" htmlFor="keywords">
                    {t.keywords}
                  </label>
                  <div className="match" role="group" aria-label={t.matchMode}>
                    <button
                      type="button"
                      className="match__opt"
                      aria-pressed={state.matchMode === 'ALL'}
                      onClick={() => query.setMatchMode('ALL')}
                    >
                      {t.matchAll}
                    </button>
                    <button
                      type="button"
                      className="match__opt"
                      aria-pressed={state.matchMode === 'ANY'}
                      onClick={() => query.setMatchMode('ANY')}
                    >
                      {t.matchAny}
                    </button>
                  </div>
                </div>
                <input
                  id="keywords"
                  type="text"
                  value={state.keywords}
                  onChange={(event) => query.setKeywords(event.target.value)}
                  placeholder={t.keywordsPlaceholder}
                  autoComplete="off"
                />
                <p className="field__help">{t.keywordsHelp}</p>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="exact-phrase">
                  {t.exactPhrase} <span className="field__optional">{t.optional}</span>
                </label>
                <input
                  id="exact-phrase"
                  type="text"
                  value={state.exactPhrase}
                  onChange={(event) => query.setExactPhrase(event.target.value)}
                  placeholder={t.phrasePlaceholder}
                  autoComplete="off"
                />
                <p className="field__help">{t.phraseHelp}</p>
              </div>

              <div className="fields__pair">
                <div className="field">
                  <label className="field__label" htmlFor="exclude-words">
                    {t.excludeWords} <span className="field__optional">{t.optional}</span>
                  </label>
                  <input
                    id="exclude-words"
                    type="text"
                    value={state.excludeWords}
                    onChange={(event) => query.setExcludeWords(event.target.value)}
                    placeholder={t.wordsPlaceholder}
                    autoComplete="off"
                  />
                  <p className="field__help">{t.wordsHelp}</p>
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="exclude-sites">
                    {t.excludeSites} <span className="field__optional">{t.optional}</span>
                  </label>
                  <input
                    id="exclude-sites"
                    type="text"
                    value={state.excludeSites}
                    onChange={(event) => query.setExcludeSites(event.target.value)}
                    placeholder={t.sitesPlaceholder}
                    autoComplete="off"
                  />
                  <p className="field__help">{t.sitesHelp}</p>
                </div>
              </div>
            </div>

            <div className="techniques">
              <div className="techniques__head">
                <h3>{t.techniques}</h3>
                <span className="techniques__hint">{t.tapToAdd}</span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm sheet-open"
                  onClick={() => sheetRef.current?.showModal()}
                  aria-haspopup="dialog"
                >
                  <SlidersIcon />
                  {t.allTechniques}
                </button>
              </div>
              <OperatorPicker
                operators={state.operators}
                warnings={result.warnings}
                onToggle={query.toggleOperator}
                onValue={query.setOperatorValue}
                onPick={query.toggleQuickPick}
                fields
                idPrefix="main"
              />
            </div>
          </div>

          <aside className="preview" aria-labelledby="preview-title">
            <div className="preview__head">
              <h3 id="preview-title">{t.preview}</h3>
              <span className="count" data-over={result.wordCount > 32}>
                {t.wordCount.replace('{count}', String(result.wordCount))}
              </span>
            </div>

            <div className="query-box">
              {result.clauses.length > 0 ? (
                <code className="query" ref={queryRef}>
                  {result.clauses.map((clause, clauseIndex) => (
                    <span key={clauseIndex}>
                      {clauseIndex > 0 ? ' ' : ''}
                      {clause.parts.map((part, partIndex) => (
                        <span key={partIndex} className={`tok-${part.role}`}>
                          {part.text}
                        </span>
                      ))}
                    </span>
                  ))}
                </code>
              ) : (
                <p className="query query--empty">{t.emptyPreview}</p>
              )}
            </div>

            {result.warnings.length > 0 && (
              <ul className="preview__warnings">
                {result.warnings.map((warning, index) => (
                  <li
                    key={`${warning.code}-${warning.operatorId ?? 'query'}-${index}`}
                    className="warning"
                    data-severity={warning.severity}
                  >
                    {warning.message}
                  </li>
                ))}
              </ul>
            )}

            <div className="preview__actions">{actions}</div>
            <p className="preview__note">{t.openNote}</p>
          </aside>
        </div>

        <div className="actionbar">
          <p className="actionbar__query" data-empty={!result.rawQuery}>
            {result.rawQuery || t.emptyPreview}
          </p>
          <div className="actionbar__btns">
            {result.isValid ? (
              <a
                className="btn btn--primary"
                href={result.googleUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.open}
                <OpenIcon />
              </a>
            ) : (
              <button type="button" className="btn btn--primary" disabled>
                {t.open}
              </button>
            )}
            <button
              type="button"
              className="btn btn--secondary"
              onClick={copyQuery}
              disabled={!result.isValid}
              aria-label={t.copy}
            >
              {copyState === 'copied' ? <CheckIcon /> : <CopyIcon />}
            </button>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </div>

      <dialog ref={sheetRef} className="sheet" aria-labelledby="sheet-title">
        <div className="sheet__head">
          <h2 id="sheet-title">{t.sheetTitle}</h2>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => sheetRef.current?.close()}
          >
            <CloseIcon />
            {t.close}
          </button>
        </div>
        <div className="sheet__body">
          <OperatorPicker
            operators={state.operators}
            warnings={result.warnings}
            onToggle={query.toggleOperator}
            onValue={query.setOperatorValue}
            onPick={query.toggleQuickPick}
            fields={false}
            idPrefix="sheet"
          />
        </div>
      </dialog>
    </section>
  );
};

