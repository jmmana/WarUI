import { describe, expect, it } from 'vitest';
import { GridDroppedFeaturesReport } from './export-dropped-features.js';

describe('dropped features report', () => {
  it('reports unsupported features once through warnings and the result list', () => {
    const warned: string[] = [];
    const r = new GridDroppedFeaturesReport('csv', new Set(['values']), (m) =>
      warned.push(m),
    );
    r.check(['values', 'charts', 'macros']);
    r.check(['charts']);
    expect(warned).toHaveLength(2);
    expect(r.result().ok).toBe(false);
    expect(r.result().dropped.map((d) => d.feature)).toEqual([
      'charts',
      'macros',
    ]);
  });
  it('is ok when nothing is dropped', () => {
    const r = new GridDroppedFeaturesReport('xlsx', new Set(['values']));
    r.check(['values']);
    expect(r.result().ok).toBe(true);
  });
});
