import presets from '../data/presets.json';
import type { FormState, PresetDef, PresetField } from '../types/schema';

export const PRESETS = presets as PresetDef[];
export const PRESET_GROUPS: string[] = Array.from(new Set(PRESETS.map((preset) => preset.group)));
export const OWN_SITE_GROUP = 'Own-site exposure check';

const fill = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => (values[key] ?? '').trim());

export const presetById = (id: string | undefined): PresetDef | undefined =>
  id ? PRESETS.find((preset) => preset.id === id) : undefined;

/** Fills a recipe into a fresh form state. Placeholders left empty stay empty on purpose. */
export const applyPreset = (preset: PresetDef, values: Record<string, string>): FormState => ({
  keywords: fill(preset.patch.keywords, values),
  matchMode: 'ALL',
  exactPhrase: fill(preset.patch.exactPhrase, values),
  excludeWords: preset.patch.excludeWords
    .map((word) => fill(word, values))
    .filter(Boolean)
    .join(', '),
  excludeSites: preset.patch.excludeSites
    .map((site) => fill(site, values))
    .filter(Boolean)
    .join(', '),
  operators: preset.patch.operators.map((operator) => ({
    id: operator.id,
    value: operator.values.map((value) => fill(value, values)).join(', '),
  })),
  activePresetId: preset.id,
});

export const missingFields = (
  preset: PresetDef,
  values: Record<string, string>
): PresetField[] => preset.fields.filter((field) => !(values[field.key] ?? '').trim());

export type FieldTarget =
  | { kind: 'keywords' | 'exactPhrase' | 'excludeWords' | 'excludeSites' }
  | { kind: 'operator'; id: string };

/** Where a recipe's placeholder ends up in the form. */
export const fieldTarget = (preset: PresetDef, key: string): FieldTarget => {
  const token = `{${key}}`;
  const { patch } = preset;
  if (patch.keywords.includes(token)) return { kind: 'keywords' };
  if (patch.exactPhrase.includes(token)) return { kind: 'exactPhrase' };
  if (patch.excludeSites.some((site) => site.includes(token))) return { kind: 'excludeSites' };
  if (patch.excludeWords.some((word) => word.includes(token))) return { kind: 'excludeWords' };

  const operator = patch.operators.find((entry) =>
    entry.values.some((value) => value.includes(token))
  );
  return operator ? { kind: 'operator', id: operator.id } : { kind: 'keywords' };
};

export const fieldValue = (preset: PresetDef, state: FormState, key: string): string => {
  const target = fieldTarget(preset, key);
  if (target.kind === 'operator') {
    return state.operators.find((operator) => operator.id === target.id)?.value ?? '';
  }
  return state[target.kind];
};

export const missingFromState = (preset: PresetDef, state: FormState): PresetField[] =>
  preset.fields.filter((field) => !fieldValue(preset, state, field.key).trim());

/** The input that completes a recipe: the first field it still needs a value for. */
export const focusElementId = (
  preset: PresetDef,
  values: Record<string, string>
): string | null => {
  const field = missingFields(preset, values)[0];
  if (!field) return null;

  const target = fieldTarget(preset, field.key);
  switch (target.kind) {
    case 'keywords':
      return 'keywords';
    case 'exactPhrase':
      return 'exact-phrase';
    case 'excludeWords':
      return 'exclude-words';
    case 'excludeSites':
      return 'exclude-sites';
    case 'operator':
      return `op-${target.id}`;
  }
};
