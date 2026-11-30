import { useCallback, useMemo, useState } from 'react';
import { buildQuery, splitList } from '../engine/buildQuery';
import { applyPreset } from '../engine/presets';
import type { BuiltQuery, FormState, MatchMode, PresetDef } from '../types/schema';

export const EMPTY_STATE: FormState = {
  keywords: '',
  matchMode: 'ALL',
  exactPhrase: '',
  excludeWords: '',
  excludeSites: '',
  operators: [],
};

export interface QueryController {
  state: FormState;
  result: BuiltQuery;
  isDirty: boolean;
  setKeywords: (value: string) => void;
  setMatchMode: (mode: MatchMode) => void;
  setExactPhrase: (value: string) => void;
  setExcludeWords: (value: string) => void;
  setExcludeSites: (value: string) => void;
  toggleOperator: (id: string) => void;
  setOperatorValue: (id: string, value: string) => void;
  toggleQuickPick: (id: string, option: string) => void;
  usePreset: (preset: PresetDef, values?: Record<string, string>) => void;
  clear: () => void;
}

const toggleInList = (raw: string, option: string): string => {
  const values = splitList(raw);
  const next = values.includes(option)
    ? values.filter((value) => value !== option)
    : [...values, option];
  return next.join(', ');
};

export const useQueryState = (): QueryController => {
  const [state, setState] = useState<FormState>(EMPTY_STATE);

  const result = useMemo(() => buildQuery(state), [state]);

  const edit = useCallback((patch: Partial<FormState>) => {
    setState((current) => ({ ...current, ...patch, activePresetId: undefined }));
  }, []);

  const setKeywords = useCallback((keywords: string) => edit({ keywords }), [edit]);
  const setMatchMode = useCallback((matchMode: MatchMode) => edit({ matchMode }), [edit]);
  const setExactPhrase = useCallback(
    (exactPhrase: string) => edit({ exactPhrase }),
    [edit]
  );
  const setExcludeWords = useCallback(
    (excludeWords: string) => edit({ excludeWords }),
    [edit]
  );
  const setExcludeSites = useCallback(
    (excludeSites: string) => edit({ excludeSites }),
    [edit]
  );

  const toggleOperator = useCallback((id: string) => {
    setState((current) => {
      const active = current.operators.some((operator) => operator.id === id);
      return {
        ...current,
        activePresetId: undefined,
        operators: active
          ? current.operators.filter((operator) => operator.id !== id)
          : [...current.operators, { id, value: '' }],
      };
    });
  }, []);

  const setOperatorValue = useCallback((id: string, value: string) => {
    setState((current) => ({
      ...current,
      activePresetId: undefined,
      operators: current.operators.map((operator) =>
        operator.id === id ? { ...operator, value } : operator
      ),
    }));
  }, []);

  const toggleQuickPick = useCallback((id: string, option: string) => {
    setState((current) => ({
      ...current,
      activePresetId: undefined,
      operators: current.operators.map((operator) =>
        operator.id === id
          ? { ...operator, value: toggleInList(operator.value, option) }
          : operator
      ),
    }));
  }, []);

  const usePreset = useCallback((preset: PresetDef, values: Record<string, string> = {}) => {
    setState(applyPreset(preset, values));
  }, []);

  const clear = useCallback(() => setState(EMPTY_STATE), []);

  const isDirty = useMemo(
    () =>
      Boolean(
        state.keywords ||
          state.exactPhrase ||
          state.excludeWords ||
          state.excludeSites ||
          state.operators.length ||
          state.matchMode !== 'ALL'
      ),
    [state]
  );

  return {
    state,
    result,
    isDirty,
    setKeywords,
    setMatchMode,
    setExactPhrase,
    setExcludeWords,
    setExcludeSites,
    toggleOperator,
    setOperatorValue,
    toggleQuickPick,
    usePreset,
    clear,
  };
};
