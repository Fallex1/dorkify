import { describe, it, expect } from 'vitest';
import { buildQuery } from './buildQuery';
import { FormState } from '../types/schema';

const base: FormState = {
  keywords: '',
  matchMode: 'ALL',
  exactPhrase: '',
  excludeWords: [],
  excludeSites: [],
  operators: [],
  activePresetId: undefined,
};

describe('buildQuery', () => {
  it('builds a basic keyword query', () => {
    const result = buildQuery({ ...base, keywords: 'climate change' });
    expect(result.rawQuery).toBe('climate change');
    expect(result.isValid).toBe(true);
    expect(result.googleUrl).toContain('https://www.google.com/search?q=');
  });

  it('adds an exact phrase', () => {
    const result = buildQuery({ ...base, keywords: 'climate', exactPhrase: 'climate change' });
    expect(result.rawQuery).toBe('climate "climate change"');
  });

  it('wraps any-word mode in OR', () => {
    const result = buildQuery({ ...base, keywords: 'solar wind', matchMode: 'ANY' });
    expect(result.rawQuery).toBe('(solar OR wind)');
  });

  it('excludes words and sites', () => {
    const result = buildQuery({
      ...base,
      keywords: 'jaguar',
      excludeWords: ['car'],
      excludeSites: ['pinterest.com'],
    });
    expect(result.rawQuery).toBe('jaguar -car -site:pinterest.com');
  });

  it('quotes multi-word exclusions', () => {
    const result = buildQuery({ ...base, keywords: 'jaguar', excludeWords: ['used car'] });
    expect(result.rawQuery).toBe('jaguar -"used car"');
  });

  it('renders a single-value operator', () => {
    const result = buildQuery({
      ...base,
      keywords: 'climate',
      operators: [{ id: 'site', values: ['wikipedia.org'] }],
    });
    expect(result.rawQuery).toBe('climate site:wikipedia.org');
  });

  it('joins multi-value operators with OR', () => {
    const result = buildQuery({
      ...base,
      keywords: 'climate',
      operators: [{ id: 'filetype', values: ['pdf', 'docx'] }],
    });
    expect(result.rawQuery).toBe('climate (filetype:pdf OR filetype:docx)');
  });

  it('warns when an operator has no value', () => {
    const result = buildQuery({
      ...base,
      keywords: 'climate',
      operators: [{ id: 'site', values: [] }],
    });
    expect(result.isValid).toBe(false);
    expect(result.warnings.some((w) => w.code === 'EMPTY_OPERATOR_VALUE')).toBe(true);
  });

  it('warns above the 32-word limit', () => {
    const result = buildQuery({ ...base, keywords: Array(33).fill('word').join(' ') });
    expect(result.wordCount).toBe(33);
    expect(result.warnings.some((w) => w.code === 'WORD_LIMIT_EXCEEDED')).toBe(true);
  });

  it('warns on an empty query', () => {
    const result = buildQuery(base);
    expect(result.isValid).toBe(false);
    expect(result.warnings.some((w) => w.code === 'EMPTY_QUERY')).toBe(true);
  });

  it('renders the phrase operator with quotes', () => {
    const result = buildQuery({
      ...base,
      keywords: 'climate',
      operators: [{ id: 'phrase', values: ['adaptation plan'] }],
    });
    expect(result.rawQuery).toBe('climate "adaptation plan"');
  });

  it('warns on duplicate operators', () => {
    const result = buildQuery({
      ...base,
      keywords: 'climate',
      operators: [
        { id: 'site', values: ['example.com'] },
        { id: 'site', values: ['example.org'] },
      ],
    });
    expect(result.warnings.some((w) => w.code === 'DUPLICATE_OPERATOR')).toBe(true);
    expect(result.rawQuery).toBe('climate site:example.com');
  });
});
