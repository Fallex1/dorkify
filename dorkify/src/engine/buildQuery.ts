import {
  FormState,
  ValidationWarning,
  BuiltQueryResult,
  QueryToken,
} from '../types/schema';
import operators from '../data/operators.json';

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

const OPERATORS = operators as OperatorDef[];

const escapePhrase = (phrase: string) => phrase.replace(/"/g, '\\"');

const quoteIfNeeded = (value: string) =>
  /\s/.test(value) ? `"${escapePhrase(value)}"` : value;

export const buildQuery = (state: FormState): BuiltQueryResult => {
  const tokens: QueryToken[] = [];
  const warnings: ValidationWarning[] = [];

  const keywords = state.keywords.trim();
  const keywordTokens = keywords ? keywords.split(/\s+/) : [];

  if (state.matchMode === 'ANY' && keywordTokens.length > 1) {
    tokens.push({ type: 'keyword', raw: `(${keywordTokens.join(' OR ')})` });
  } else {
    keywordTokens.forEach((token) => tokens.push({ type: 'keyword', raw: token }));
  }

  if (state.exactPhrase.trim()) {
    tokens.push({
      type: 'phrase',
      raw: `"${escapePhrase(state.exactPhrase.trim())}"`,
    });
  }

  state.excludeWords.forEach((word) => {
    const trimmed = word.trim();
    if (trimmed) tokens.push({ type: 'exclusion', raw: `-${quoteIfNeeded(trimmed)}` });
  });

  state.excludeSites.forEach((site) => {
    const trimmed = site.trim();
    if (trimmed) tokens.push({ type: 'exclusion', raw: `-site:${trimmed}` });
  });

  const seenOperators = new Set<string>();
  state.operators.forEach((op) => {
    if (seenOperators.has(op.id)) {
      warnings.push({
        code: 'DUPLICATE_OPERATOR',
        message: `Operator "${op.id}" is added twice`,
        severity: 'warning',
        targetField: op.id,
      });
      return;
    }
    seenOperators.add(op.id);
    const def = OPERATORS.find((o) => o.id === op.id);

    if (!def) {
      op.values.forEach((value) => {
        if (value.trim()) tokens.push({ type: 'operator', raw: `${op.id}:${value.trim()}` });
      });
      return;
    }

    if (!def.requiresValue) {
      tokens.push({ type: 'operator', raw: def.pattern });
      return;
    }

    const values = op.values.map((v) => v.trim()).filter(Boolean);
    if (values.length === 0) {
      warnings.push({
        code: 'EMPTY_OPERATOR_VALUE',
        message: `Fill in value for "${def.label}"`,
        severity: 'warning',
        targetField: op.id,
      });
      return;
    }

    const render = (value: string) => {
      const formatted =
        def.id === 'phrase'
          ? escapePhrase(value)
          : def.quoteValue
            ? quoteIfNeeded(value)
            : value;
      return def.pattern.replace('{value}', formatted);
    };

    if (values.length > 1) {
      tokens.push({
        type: 'operator',
        raw: `(${values.map(render).join(' OR ')})`,
      });
    } else {
      tokens.push({ type: 'operator', raw: render(values[0]) });
    }
  });

  const rawQuery = tokens.map((t) => t.raw).join(' ');
  const wordCount = rawQuery ? rawQuery.split(/\s+/).filter(Boolean).length : 0;

  if (wordCount > 32) {
    warnings.push({
      code: 'WORD_LIMIT_EXCEEDED',
      message: 'Query exceeds 32 words (Google ignores beyond this)',
      severity: 'warning',
      targetField: 'keywords',
    });
  }

  if (!rawQuery) {
    warnings.push({
      code: 'EMPTY_QUERY',
      message: 'Enter a keyword to proceed',
      severity: 'error',
      targetField: 'keywords',
    });
  }

  const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(rawQuery)}`;

  return {
    rawQuery,
    googleUrl,
    tokens,
    wordCount,
    warnings,
    isValid: warnings.length === 0 && rawQuery.length > 0,
  };
};
