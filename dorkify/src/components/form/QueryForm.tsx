import React, { useMemo, useState } from 'react';
import { FormState, ValidationWarning, QueryToken } from '../../types/schema';
import { buildQuery } from '../../engine/buildQuery';
import operators from '../../data/operators.json';
import presets from '../../data/presets.json';

interface OperatorDef {
  id: string;
  group: string;
  label: string;
  description: string;
  example: string;
  requiresValue: boolean;
  pattern: string;
  placeholder: string;
  multiValue: boolean;
  quoteValue: boolean;
}

interface PresetDef {
  id: string;
  group: string;
  label: string;
  pattern: string;
  fields: string[];
  keywords: string;
  exactPhrase: string;
  excludeWords: string[];
  excludeSites: string[];
  operators: { id: string; values: string[] }[];
}

const OPERATORS = operators as OperatorDef[];
const PRESETS = presets as PresetDef[];

const GROUP_ORDER = ['Phrase and logic', 'Where to look', 'What kind', 'When', 'Answer boxes'];

const emptyState: FormState = {
  keywords: '',
  matchMode: 'ALL',
  exactPhrase: '',
  excludeWords: [],
  excludeSites: [],
  operators: [],
  activePresetId: undefined,
};

const applyPlaceholders = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');

const tokenClass = (type: QueryToken['type']) => {
  switch (type) {
    case 'operator':
      return 'text-primary font-semibold';
    case 'phrase':
      return 'text-success';
    case 'exclusion':
      return 'text-error';
    default:
      return 'text-textPrimary';
  }
};

export const QueryForm = () => {
  const [formState, setFormState] = useState<FormState>(emptyState);
  const [copyStatus, setCopyStatus] = useState('');
  const [presetId, setPresetId] = useState('');
  const [presetValues, setPresetValues] = useState<Record<string, string>>({});

  const result = useMemo(() => buildQuery(formState), [formState]);
  const selectedPreset = PRESETS.find((p) => p.id === presetId);

  const setKeywords = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormState((s) => ({ ...s, keywords: e.target.value }));

  const setExactPhrase = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormState((s) => ({ ...s, exactPhrase: e.target.value }));

  const setExcludeWords = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormState((s) => ({
      ...s,
      excludeWords: e.target.value
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
    }));

  const setExcludeSites = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormState((s) => ({
      ...s,
      excludeSites: e.target.value
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
    }));

  const toggleOperator = (id: string) => {
    setFormState((s) => {
      const exists = s.operators.find((op) => op.id === id);
      return {
        ...s,
        operators: exists
          ? s.operators.filter((op) => op.id !== id)
          : [...s.operators, { id, values: [] }],
      };
    });
  };

  const setOperatorValue = (id: string, value: string, multiValue: boolean) => {
    setFormState((s) => ({
      ...s,
      operators: s.operators.map((op) =>
        op.id === id
          ? {
              ...op,
              values: multiValue
                ? value.split(',').map((v) => v.trim()).filter(Boolean)
                : value
                  ? [value]
                  : [],
            }
          : op
      ),
    }));
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.rawQuery);
      setCopyStatus('Copied');
      setTimeout(() => setCopyStatus(''), 2000);
    } catch {
      setCopyStatus('Copy failed');
    }
  };

  const handleOpen = () => {
    if (!result.isValid) return;
    window.open(result.googleUrl, '_blank', 'noopener,noreferrer');
  };

  const selectPreset = (id: string) => {
    setPresetId(id);
    setPresetValues({});
  };

  const applyPreset = () => {
    if (!selectedPreset) return;
    const replace = (value: string) => applyPlaceholders(value, presetValues);
    const next: FormState = {
      ...emptyState,
      keywords: replace(selectedPreset.keywords),
      exactPhrase: replace(selectedPreset.exactPhrase),
      excludeWords: selectedPreset.excludeWords.map(replace),
      excludeSites: selectedPreset.excludeSites.map(replace),
      operators: selectedPreset.operators.map((op) => ({
        id: op.id,
        values: op.values.map(replace),
      })),
      activePresetId: selectedPreset.id,
    };
    setFormState(next);
  };

  const warningFor = (field: string): ValidationWarning | undefined =>
    result.warnings.find((w) => w.targetField === field);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="border border-borderSubtle p-4 bg-surface">
        <h2 className="font-serif text-lg text-textPrimary mb-2">Start from a preset</h2>
        <select
          aria-label="Choose a preset"
          value={presetId}
          onChange={(e) => selectPreset(e.target.value)}
          className="w-full px-3 py-2 border border-borderMedium bg-background text-textPrimary"
        >
          <option value="">Choose a preset…</option>
          {PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.group} — {preset.label}
            </option>
          ))}
        </select>

        {selectedPreset && (
          <div className="mt-3 space-y-2">
            <p className="text-xs text-textSecondary font-mono">{selectedPreset.pattern}</p>
            {selectedPreset.fields.map((field) => (
              <div key={field}>
                <label className="block text-xs text-textSecondary mb-1" htmlFor={`preset-${field}`}>
                  {field}
                </label>
                <input
                  id={`preset-${field}`}
                  type="text"
                  value={presetValues[field] ?? ''}
                  onChange={(e) =>
                    setPresetValues((v) => ({ ...v, [field]: e.target.value }))
                  }
                  className="w-full px-3 py-2 border border-borderMedium bg-background text-textPrimary"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={applyPreset}
              className="px-4 py-2 bg-primary text-white font-medium"
            >
              Apply preset
            </button>
            {selectedPreset.group === 'Own-site exposure check' && (
              <p className="text-xs text-warning border border-warning p-2">
                Only use this preset on domains you own or are authorized to test.
              </p>
            )}
          </div>
        )}
      </section>

      <div>
        <label className="block text-sm font-medium text-textSecondary mb-1" htmlFor="keyword">
          Keyword (required)
        </label>
        <input
          id="keyword"
          type="text"
          value={formState.keywords}
          onChange={setKeywords}
          className="w-full px-3 py-2 border border-borderMedium bg-background text-textPrimary placeholder:text-textTertiary focus:border-primary focus:ring-1 focus:ring-primary"
          placeholder="e.g. climate adaptation"
        />
        {warningFor('keywords')?.severity === 'error' && (
          <p className="mt-1 text-xs text-error">{warningFor('keywords')?.message}</p>
        )}
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-textPrimary mb-2">Match mode</legend>
        <label className="inline-flex items-center mr-4 text-sm min-h-[44px] md:min-h-[32px]">
          <input
            type="radio"
            name="matchMode"
            value="ALL"
            checked={formState.matchMode === 'ALL'}
            onChange={() => setFormState((s) => ({ ...s, matchMode: 'ALL' }))}
            className="mr-1"
          />
          All words
        </label>
        <label className="inline-flex items-center text-sm min-h-[44px] md:min-h-[32px]">
          <input
            type="radio"
            name="matchMode"
            value="ANY"
            checked={formState.matchMode === 'ANY'}
            onChange={() => setFormState((s) => ({ ...s, matchMode: 'ANY' }))}
            className="mr-1"
          />
          Any word
        </label>
      </fieldset>

      <div>
        <label className="block text-sm font-medium text-textSecondary mb-1" htmlFor="exact-phrase">
          Exact phrase (optional)
        </label>
        <input
          id="exact-phrase"
          type="text"
          value={formState.exactPhrase}
          onChange={setExactPhrase}
          className="w-full px-3 py-2 border border-borderMedium bg-background text-textPrimary placeholder:text-textTertiary focus:border-primary focus:ring-1 focus:ring-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-textSecondary mb-1" htmlFor="exclude-words">
          Excluded words (comma separated, optional)
        </label>
        <input
          id="exclude-words"
          type="text"
          value={formState.excludeWords.join(', ')}
          onChange={setExcludeWords}
          className="w-full px-3 py-2 border border-borderMedium bg-background text-textPrimary placeholder:text-textTertiary focus:border-primary focus:ring-1 focus:ring-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-textSecondary mb-1" htmlFor="exclude-sites">
          Excluded sites (comma separated, optional)
        </label>
        <input
          id="exclude-sites"
          type="text"
          value={formState.excludeSites.join(', ')}
          onChange={setExcludeSites}
          className="w-full px-3 py-2 border border-borderMedium bg-background text-textPrimary placeholder:text-textTertiary focus:border-primary focus:ring-1 focus:ring-primary"
        />
      </div>

      <section className="border border-borderSubtle p-4">
        <h2 className="font-medium text-textPrimary mb-3">Operators</h2>
        {GROUP_ORDER.map((group) => {
          const groupOperators = OPERATORS.filter((op) => op.group === group);
          if (groupOperators.length === 0) return null;
          return (
            <div key={group} className="mb-4">
              <h3 className="text-xs uppercase tracking-wide text-textSecondary mb-2">{group}</h3>
              <div className="flex flex-wrap gap-2">
                {groupOperators.map((op) => {
                  const active = formState.operators.some((o) => o.id === op.id);
                  return (
                    <button
                      key={op.id}
                      type="button"
                      aria-pressed={active}
                      title={op.description}
                      onClick={() => toggleOperator(op.id)}
                      className={`px-3 py-1 border text-sm ${
                        active
                          ? 'bg-primary text-white border-primary'
                          : 'bg-transparent text-textSecondary border-borderMedium'
                      }`}
                    >
                      {op.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {formState.operators.map((op) => {
          const def = OPERATORS.find((o) => o.id === op.id);
          if (!def || !def.requiresValue) return null;
          const warning = warningFor(op.id);
          return (
            <div key={op.id} className="mb-2">
              <label className="block text-sm text-textSecondary mb-1" htmlFor={`op-${op.id}`}>
                {def.label} — {def.description}
              </label>
              <input
                id={`op-${op.id}`}
                type="text"
                value={op.values.join(', ')}
                onChange={(e) => setOperatorValue(op.id, e.target.value, def.multiValue)}
                placeholder={def.placeholder}
                className={`w-full px-3 py-2 border bg-background text-textPrimary placeholder:text-textTertiary ${
                  warning ? 'border-error' : 'border-borderMedium'
                }`}
              />
              {warning && <p className="mt-1 text-xs text-warning">{warning.message}</p>}
            </div>
          );
        })}
      </section>

      <section className="bg-surface border border-borderSubtle p-4">
        <h2 className="text-sm font-medium text-textSecondary mb-2">Live preview</h2>
        <div
          aria-live="polite"
          className="font-mono text-sm whitespace-pre-wrap break-words text-textPrimary min-h-[3rem]"
        >
          {result.tokens.length > 0
            ? result.tokens.map((token, index) => (
                <span key={`${token.type}-${index}`} className={tokenClass(token.type)}>
                  {token.raw}
                  {index < result.tokens.length - 1 ? ' ' : ''}
                </span>
              ))
            : '—'}
        </div>
        {result.warnings.length > 0 && (
          <ul className="mt-2 text-xs space-y-1">
            {result.warnings.map((w) => (
              <li
                key={`${w.code}-${w.targetField ?? ''}`}
                className={w.severity === 'error' ? 'text-error' : 'text-warning'}
              >
                {w.message}
              </li>
            ))}
          </ul>
        )}
        <div className="flex gap-3 mt-4">
          <button
            type="button"
            disabled={!result.isValid}
            onClick={handleCopy}
            className="px-4 py-2 bg-primary text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Copy query
          </button>
          <button
            type="button"
            disabled={!result.isValid}
            onClick={handleOpen}
            className="px-4 py-2 border border-primary text-primary font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Open in Google
          </button>
          {copyStatus && (
            <span role="status" aria-live="polite" className="self-center text-xs text-textSecondary">
              {copyStatus}
            </span>
          )}
        </div>
      </section>

      <p className="text-xs text-textSecondary border-t border-borderSubtle pt-3">
        Dorkify is for education, research, and auditing sites you own or have written
        permission to test. It builds queries only; it never fetches or stores search results.
        Not affiliated with Google.
      </p>
    </div>
  );
};
