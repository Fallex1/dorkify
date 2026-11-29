export type MatchMode = 'ALL' | 'ANY';

export interface ActiveOperator {
  id: string;
  values: string[];
}

export interface FormState {
  keywords: string;
  matchMode: MatchMode;
  exactPhrase: string;
  excludeWords: string[];
  excludeSites: string[];
  operators: ActiveOperator[];
  activePresetId?: string;
}

export interface ValidationWarning {
  code: 'EMPTY_QUERY' | 'WORD_LIMIT_EXCEEDED' | 'EMPTY_OPERATOR_VALUE' | 'DUPLICATE_OPERATOR';
  message: string;
  severity: 'error' | 'warning' | 'info';
  targetField?: string;
}

export interface QueryToken {
  type: 'keyword' | 'operator' | 'phrase' | 'exclusion';
  raw: string;
}

export interface BuiltQueryResult {
  rawQuery: string;
  googleUrl: string;
  tokens: QueryToken[];
  wordCount: number;
  warnings: ValidationWarning[];
  isValid: boolean;
}
