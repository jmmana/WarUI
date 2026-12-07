import { describe, expect, it } from 'vitest';
import registry from '../../../../docs/progress/numbering.json';
import { componentNumber, featureNumber, findByNumber } from './numbering.js';

const components = Object.values(
  (registry as { components: Record<string, { no: number; ids: string[] }> })
    .components,
);

describe('numbering registry', () => {
  it('gives every component a unique number from 1 and no feature list above 9999', () => {
    const nos = components.map((c) => c.no);
    expect(new Set(nos).size).toBe(nos.length);
    expect(Math.min(...nos)).toBe(1);
    expect(
      Math.max(...components.map((c) => c.ids.length)),
    ).toBeLessThanOrEqual(9999);
  });
  it('never repeats a feature ID inside a component', () => {
    for (const c of components) expect(new Set(c.ids).size).toBe(c.ids.length);
  });
  it('numbers WarGrid as component 001 and its first feature as 0001', () => {
    expect(componentNumber('WarGrid')).toBe('001');
    const first = featureNumber('GRID-A01-F01');
    expect(first?.componentNo).toBe('001');
    expect(first?.label).toMatch(/^Component 001 · Feature \d{4}$/);
    expect(first?.code).toMatch(/^WarGrid-001-\d{4}$/);
    expect(featureNumber('NOPE-A01-F01')).toBeUndefined();
  });
  it('finds a feature by its number', () => {
    const f = featureNumber('GRID-A01-F01')!;
    expect(findByNumber(f.featureNo)).toContain('GRID-A01-F01');
    expect(findByNumber(`c${f.componentNo}-${f.featureNo}`)).toEqual([
      'GRID-A01-F01',
    ]);
    expect(findByNumber(f.code)).toEqual(['GRID-A01-F01']);
  });
  it('tells apart components that share an ID prefix', () => {
    const a = featureNumber('TREE-A01-F01', 'WarTreeGrid')!;
    const b = featureNumber('TREE-A01-F01', 'WarTreeView')!;
    expect(a.code).not.toBe(b.code);
  });
});
