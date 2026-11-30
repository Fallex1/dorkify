export type MatchMode = 'ALL' | 'ANY';

export interface ActiveOperator {
  id: string;
  /** as typed: several values are separated by commas */
  value: string;
}

export interface FormState {
  keywords: string;
  matchMode: MatchMode;
  exactPhrase: string;
  /** comma-separated, as typed */
  excludeWords: string;
  /** comma-separated, as typed */
  excludeSites: string;
  operators: ActiveOperator[];
  activePresetId?: string;
}

export type WarningCode =
  | 'EMPTY_QUERY'
  | 'EMPTY_OPERATOR_VALUE'
  | 'INVALID_OPERATOR_VALUE'
  | 'WORD_LIMIT_EXCEEDED';

export type WarningTarget = 'keywords' | 'exactPhrase' | 'excludeWords' | 'excludeSites' | 'query';

export interface QueryWarning {
  code: WarningCode;
  message: string;
  severity: 'error' | 'warning';
  /** id of the operator the warning belongs to, when it belongs to one */
  operatorId?: string;
  field?: WarningTarget;
}

export type TokenRole = 'op' | 'value' | 'quote' | 'plain' | 'neg';

export interface ClausePart {
  text: string;
  role: TokenRole;
}

export interface Clause {
  kind: 'keyword' | 'phrase' | 'operator' | 'exclusion';
  parts: ClausePart[];
  text: string;
}

export interface BuiltQuery {
  rawQuery: string;
  googleUrl: string;
  clauses: Clause[];
  wordCount: number;
  warnings: QueryWarning[];
  isValid: boolean;
}

export interface OperatorDef {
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
  /** false for syntax that is written inside another term (wildcard, AROUND) */
  builder: boolean;
  /** short label for the value input, e.g. "Domain" */
  inputLabel?: string;
  hint?: string;
}

export interface PresetField {
  key: string;
  label: string;
  placeholder: string;
}

export interface PresetPatch {
  keywords: string;
  exactPhrase: string;
  excludeWords: string[];
  excludeSites: string[];
  operators: { id: string; values: string[] }[];
}

export interface PresetDef {
  id: string;
  group: string;
  label: string;
  pattern: string;
  fields: PresetField[];
  patch: PresetPatch;
  /** only for the own-site exposure group */
  ownSite?: boolean;
}
