import operators from '../data/operators.json';
import type {
  BuiltQuery,
  Clause,
  ClausePart,
  FormState,
  OperatorDef,
  QueryWarning,
} from '../types/schema';

const OPERATORS = operators as OperatorDef[];
const BY_ID = new Map(OPERATORS.map((operator) => [operator.id, operator]));

export const WORD_LIMIT = 32;

export const operatorById = (id: string): OperatorDef | undefined => BY_ID.get(id);

const collapse = (value: string): string => value.replace(/\s+/g, ' ').trim();

const isQuoted = (value: string): boolean => /^".*"$/.test(value);

/** Splits on spaces but keeps a quoted phrase together. */
export const splitTerms = (raw: string): string[] => raw.match(/"[^"]*"|\S+/g) ?? [];

/** Splits a comma-separated list as typed in one input. */
export const splitList = (raw: string): string[] =>
  raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

const normalizeSite = (value: string): string =>
  value
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '');

const formatValue = (def: OperatorDef, raw: string): string => {
  const value = collapse(raw);
  switch (def.id) {
    case 'site':
      return normalizeSite(value);
    case 'filetype':
    case 'ext':
      return value.replace(/^\./, '');
    case 'after':
    case 'before':
      return value.replace(/\//g, '-');
    case 'range': {
      if (value.includes('..')) return value;
      const pair = value.match(/^(\S+)\s*[-–]\s*(\S+)$/);
      return pair ? `${pair[1]}..${pair[2]}` : value;
    }
    case 'handle':
      return value.replace(/^@+/, '');
    default:
      return value;
  }
};

const validateValue = (def: OperatorDef, value: string): string | null => {
  switch (def.id) {
    case 'site':
      return /^\S+$/.test(value)
        ? null
        : 'Use one domain per value. Separate several with commas.';
    case 'filetype':
    case 'ext':
      return /^[a-z0-9]+$/i.test(value)
        ? null
        : 'Use letters and digits only, for example pdf.';
    case 'after':
    case 'before':
      return /^\d{4}(-\d{2}(-\d{2})?)?$/.test(value)
        ? null
        : 'Use a year, or a full date as 2025-01-01.';
    case 'range':
      return /^\S+\.\.\S+$/.test(value)
        ? null
        : 'Add two values with .. between them, for example 500..800.';
    default:
      return null;
  }
};

const clause = (kind: Clause['kind'], parts: ClausePart[]): Clause => ({
  kind,
  parts,
  text: parts.map((part) => part.text).join(''),
});

const renderOperator = (def: OperatorDef, values: string[]): Clause => {
  const [prefix = '', suffix = ''] = def.pattern.split('{value}');
  const prefixRole: ClausePart['role'] = /^[^\s()]+:$|^@$/.test(prefix) ? 'op' : 'plain';

  const one = (value: string): ClausePart[] => {
    const shown =
      def.quoteValue && /\s/.test(value) && !isQuoted(value) ? `"${value}"` : value;
    const parts: ClausePart[] = [];
    if (prefix) parts.push({ text: prefix, role: prefixRole });
    parts.push({ text: shown, role: def.quoteValue ? 'quote' : 'value' });
    if (suffix) parts.push({ text: suffix, role: 'plain' });
    return parts;
  };

  if (values.length > 1) {
    const parts: ClausePart[] = [{ text: '(', role: 'plain' }];
    values.forEach((value, index) => {
      if (index > 0) parts.push({ text: ' OR ', role: 'plain' });
      parts.push(...one(value));
    });
    parts.push({ text: ')', role: 'plain' });
    return clause('operator', parts);
  }

  return clause('operator', one(values[0]));
};

const unquote = (value: string): string => value.replace(/"/g, '').trim();

/**
 * Turns the form state into a plain query. Pure: it reads no DOM, storage or network.
 */
export const buildQuery = (state: FormState): BuiltQuery => {
  const clauses: Clause[] = [];
  const warnings: QueryWarning[] = [];

  const keywords = collapse(state.keywords);
  if (keywords) {
    const terms = splitTerms(keywords);
    if (state.matchMode === 'ANY' && terms.length > 1) {
      const parts: ClausePart[] = [{ text: '(', role: 'plain' }];
      terms.forEach((term, index) => {
        if (index > 0) parts.push({ text: ' OR ', role: 'plain' });
        parts.push({ text: term, role: 'value' });
      });
      parts.push({ text: ')', role: 'plain' });
      clauses.push(clause('keyword', parts));
    } else {
      clauses.push(clause('keyword', [{ text: keywords, role: 'value' }]));
    }
  }

  const phrase = unquote(collapse(state.exactPhrase));
  if (phrase) {
    clauses.push(clause('phrase', [{ text: `"${phrase}"`, role: 'quote' }]));
  }

  for (const active of state.operators) {
    const def = BY_ID.get(active.id);
    if (!def) continue;

    if (!def.requiresValue) {
      clauses.push(clause('operator', [{ text: def.pattern, role: 'op' }]));
      continue;
    }

    const formatted = active.value
      .split(',')
      .map((value) => formatValue(def, value))
      .filter(Boolean);

    if (formatted.length === 0) {
      warnings.push({
        code: 'EMPTY_OPERATOR_VALUE',
        message: `Add a value for ${def.label} or it stays out of the query.`,
        severity: 'warning',
        operatorId: def.id,
      });
      continue;
    }

    const valid = formatted.filter((value) => {
      const problem = validateValue(def, value);
      if (problem) {
        warnings.push({
          code: 'INVALID_OPERATOR_VALUE',
          message: problem,
          severity: 'warning',
          operatorId: def.id,
        });
        return false;
      }
      return true;
    });

    if (valid.length === 0) continue;

    clauses.push(renderOperator(def, valid));
  }

  const seen = new Set<string>();
  for (const raw of splitList(state.excludeWords)) {
    const word = unquote(collapse(raw));
    if (!word) continue;
    const text = `-${/\s/.test(word) ? `"${word}"` : word}`;
    if (seen.has(text)) continue;
    seen.add(text);
    clauses.push(clause('exclusion', [{ text, role: 'neg' }]));
  }

  for (const raw of splitList(state.excludeSites)) {
    const site = normalizeSite(collapse(raw));
    if (!site) continue;
    const text = `-site:${site}`;
    if (seen.has(text)) continue;
    seen.add(text);
    clauses.push(clause('exclusion', [{ text, role: 'neg' }]));
  }

  const rawQuery = clauses.map((item) => item.text).join(' ');
  const wordCount = rawQuery ? rawQuery.split(/\s+/).filter(Boolean).length : 0;

  if (!rawQuery) {
    warnings.push({
      code: 'EMPTY_QUERY',
      message: 'Add a keyword, an operator value or a recipe to start.',
      severity: 'error',
      field: 'keywords',
    });
  }

  if (wordCount > WORD_LIMIT) {
    warnings.push({
      code: 'WORD_LIMIT_EXCEEDED',
      message: `${wordCount} words. Google reads about the first ${WORD_LIMIT}, so the end may be ignored.`,
      severity: 'warning',
      field: 'query',
    });
  }

  return {
    rawQuery,
    googleUrl: `https://www.google.com/search?q=${encodeURIComponent(rawQuery)}`,
    clauses,
    wordCount,
    warnings,
    isValid: rawQuery.length > 0,
  };
};
