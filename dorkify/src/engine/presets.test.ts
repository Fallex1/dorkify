import { describe, expect, it } from 'vitest';
import { buildQuery } from './buildQuery';
import { applyPreset, missingFields, PRESETS, focusElementId } from './presets';

const SAMPLE: Record<string, string> = {
  topic: 'climate adaptation',
  product: 'laptop',
  domain: 'example.com',
  city: 'Jakarta',
  role: 'data analyst',
  field: 'accounting',
  error: 'TypeError: x is not a function',
  phrase: 'climate adaptation plan',
  brand: 'Dorkify',
  keyword: 'pricing',
  min: '500',
  max: '800',
};

const fill = (template: string): string =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => SAMPLE[key] ?? '');

describe('presets', () => {
  it('has unique ids and a group for every entry', () => {
    const ids = PRESETS.map((preset) => preset.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const preset of PRESETS) {
      expect(preset.group.length).toBeGreaterThan(0);
      expect(preset.label.length).toBeGreaterThan(0);
      expect(preset.fields.length).toBeGreaterThan(0);
    }
  });

  it('every placeholder in a pattern is a declared field', () => {
    for (const preset of PRESETS) {
      const keys = [...preset.pattern.matchAll(/\{(\w+)\}/g)].map((match) => match[1]);
      const declared = new Set(preset.fields.map((field) => field.key));
      for (const key of keys) expect(declared.has(key), `${preset.id}: ${key}`).toBe(true);
    }
  });

  it.each(PRESETS.map((preset) => [preset.id, preset] as const))(
    'builds the documented query: %s',
    (_id, preset) => {
      const state = applyPreset(preset, SAMPLE);
      expect(buildQuery(state).rawQuery).toBe(fill(preset.pattern));
    }
  );

  it('reports the fields a recipe still needs', () => {
    const preset = PRESETS.find((entry) => entry.id === 'price-range')!;
    expect(missingFields(preset, { product: 'laptop' }).map((field) => field.key)).toEqual([
      'min',
      'max',
    ]);
    expect(focusElementId(preset, { product: 'laptop' })).toBe('op-range');
    expect(focusElementId(preset, {})).toBe('keywords');
  });

  it('points at the domain field for an own-site recipe', () => {
    const preset = PRESETS.find((entry) => entry.id === 'indexed-pages')!;
    expect(focusElementId(preset, {})).toBe('op-site');
    expect(applyPreset(preset, {}).operators[0].value).toBe('');
  });
});
