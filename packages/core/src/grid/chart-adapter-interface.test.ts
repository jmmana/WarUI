import { describe, expect, it } from 'vitest';
import {
  GridChartHost,
  gridChartModelVersion,
  gridRegisterChartAdapter,
  type GridChartModel,
} from './chart-adapter-interface.js';

const model: GridChartModel = {
  version: gridChartModelVersion,
  type: 'bar',
  categories: ['a'],
  series: [{ name: 's', values: [1] }],
  axisTitles: { y: 'Sales' },
};
describe('chart adapter', () => {
  it('model is plain JSON', () =>
    expect(JSON.parse(JSON.stringify(model))).toEqual(model));
  it('create, update, destroy lifecycle', () => {
    const log: string[] = [];
    gridRegisterChartAdapter('t', {
      supportedTypes: ['bar'],
      create: () => log.push('create'),
      update: () => log.push('update'),
      destroy: () => log.push('destroy'),
    });
    const h = new GridChartHost();
    expect(h.open('t', 'c', model)).toBe(true);
    h.update(model);
    h.close();
    expect(log).toEqual(['create', 'update', 'destroy']);
  });
  it('catches adapter errors', () => {
    gridRegisterChartAdapter('bad', {
      supportedTypes: ['bar'],
      create: () => {
        throw new Error('boom');
      },
      update: () => undefined,
      destroy: () => undefined,
    });
    const seen: string[] = [];
    const h = new GridChartHost((m) => seen.push(m));
    expect(h.open('bad', 'c', model)).toBe(false);
    expect(seen).toEqual(['boom']);
    expect(h.open('missing', 'c', model)).toBe(false);
    expect(h.open('bad', 'c', { ...model, type: 'radar' })).toBe(false);
  });
});
