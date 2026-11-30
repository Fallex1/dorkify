import { describe, expect, it } from 'vitest';
import { buildQuery, splitList, splitTerms } from './buildQuery';
import type { FormState } from '../types/schema';

const base: FormState = {
  keywords: '',
  matchMode: 'ALL',
  exactPhrase: '',
  excludeWords: '',
  excludeSites: '',
  operators: [],
};

const make = (patch: Partial<FormState>): FormState => ({ ...base, ...patch });

describe('buildQuery', () => {
  it('builds a keyword-only query', () => {
    const result = buildQuery(make({ keywords: '  climate   adaptation ' }));
    expect(result.rawQuery).toBe('climate adaptation');
    expect(result.isValid).toBe(true);
    expect(result.warnings).toHaveLength(0);
    expect(result.googleUrl).toBe(
      'https://www.google.com/search?q=climate%20adaptation'
    );
  });

  it('quotes the exact phrase and drops quotes inside it', () => {
    expect(buildQuery(make({ keywords: 'climate', exactPhrase: 'he said "hi"' })).rawQuery).toBe(
      'climate "he said hi"'
    );
  });

  it('joins every word with OR in any-word mode', () => {
    expect(buildQuery(make({ keywords: 'solar wind', matchMode: 'ANY' })).rawQuery).toBe(
      '(solar OR wind)'
    );
  });

  it('keeps a quoted phrase together in any-word mode', () => {
    expect(
      buildQuery(make({ keywords: '"solar wind" battery', matchMode: 'ANY' })).rawQuery
    ).toBe('("solar wind" OR battery)');
  });

  it('excludes words and sites, quoting a phrase', () => {
    const result = buildQuery(
      make({
        keywords: 'jaguar',
        excludeWords: 'car, used car',
        excludeSites: 'pinterest.com',
      })
    );
    expect(result.rawQuery).toBe('jaguar -car -"used car" -site:pinterest.com');
  });

  it('renders an operator with one value', () => {
    const result = buildQuery(
      make({ keywords: 'climate', operators: [{ id: 'site', value: 'wikipedia.org' }] })
    );
    expect(result.rawQuery).toBe('climate site:wikipedia.org');
  });

  it('joins several values of one operator with OR', () => {
    const result = buildQuery(
      make({
        operators: [{ id: 'filetype', value: '.pdf, docx' }],
      })
    );
    expect(result.rawQuery).toBe('(filetype:pdf OR filetype:docx)');
  });

  it('normalises a pasted URL for site:', () => {
    const result = buildQuery(
      make({ operators: [{ id: 'site', value: 'https://example.com/blog/' }] })
    );
    expect(result.rawQuery).toBe('site:example.com/blog');
  });

  it('normalises dates and ranges', () => {
    const result = buildQuery(
      make({
        keywords: 'laptop',
        operators: [
          { id: 'range', value: '500-800' },
          { id: 'after', value: '2025/01/01' },
        ],
      })
    );
    expect(result.rawQuery).toBe('laptop 500..800 after:2025-01-01');
  });

  it('leaves out an operator with no value and says why', () => {
    const result = buildQuery(make({ keywords: 'climate', operators: [{ id: 'site', value: '' }] }));
    expect(result.rawQuery).toBe('climate');
    expect(result.warnings).toEqual([
      expect.objectContaining({ code: 'EMPTY_OPERATOR_VALUE', operatorId: 'site' }),
    ]);
    expect(result.isValid).toBe(true);
  });

  it('leaves out an invalid value and keeps the rest', () => {
    const result = buildQuery(
      make({
        keywords: 'report',
        operators: [
          { id: 'after', value: 'last january' },
          { id: 'filetype', value: 'pdf' },
        ],
      })
    );
    expect(result.rawQuery).toBe('report filetype:pdf');
    expect(result.warnings[0].code).toBe('INVALID_OPERATOR_VALUE');
  });

  it('warns past 32 words without blocking', () => {
    const result = buildQuery(make({ keywords: Array.from({ length: 40 }, () => 'word').join(' ') }));
    expect(result.wordCount).toBe(40);
    expect(result.warnings[0].code).toBe('WORD_LIMIT_EXCEEDED');
    expect(result.isValid).toBe(true);
  });

  it('blocks an empty query', () => {
    const result = buildQuery(make({}));
    expect(result.rawQuery).toBe('');
    expect(result.warnings[0].code).toBe('EMPTY_QUERY');
    expect(result.isValid).toBe(false);
  });

  it('keeps non-Latin text readable and encodes the URL', () => {
    const result = buildQuery(make({ keywords: 'kualitas udara jakarta' }));
    expect(result.rawQuery).toBe('kualitas udara jakarta');
    expect(result.googleUrl).toBe(
      'https://www.google.com/search?q=kualitas%20udara%20jakarta'
    );
  });

  it('splits lists and quoted terms', () => {
    expect(splitList(' pdf, , docx ')).toEqual(['pdf', 'docx']);
    expect(splitTerms('"a b" c')).toEqual(['"a b"', 'c']);
  });

  it('gives every clause its own parts for highlighting', () => {
    const result = buildQuery(
      make({ keywords: 'x', operators: [{ id: 'site', value: 'a.com, b.com' }] })
    );
    expect(result.clauses.map((clause) => clause.kind)).toEqual(['keyword', 'operator']);
    expect(result.clauses[1].parts.map((part) => part.text).join('')).toBe(
      '(site:a.com OR site:b.com)'
    );
  });
});
