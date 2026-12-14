import { describe, expect, it } from 'vitest';
import { createPluginManager, type PluginSpec } from './plugin-order.js';

const log: string[] = [];
const p = (id: string, extra: Partial<PluginSpec> = {}): PluginSpec => ({
  id,
  init: () => void log.push('init ' + id),
  dispose: () => void log.push('dispose ' + id),
  ...extra,
});
describe('GRID-A26-F15 plugin dependencies and ordering', () => {
  it('inits in dependency order and disposes in reverse', () => {
    log.length = 0;
    const m = createPluginManager([
      p('c', { requires: ['b'] }),
      p('b', { requires: ['a'] }),
      p('a'),
    ]);
    expect(m.load()).toEqual({ ok: true, order: ['a', 'b', 'c'] });
    expect(m.dispose()).toEqual(['c', 'b', 'a']);
    expect(log).toEqual([
      'init a',
      'init b',
      'init c',
      'dispose c',
      'dispose b',
      'dispose a',
    ]);
  });
  it('honours before and after and reports cycles with the plugin ids', () => {
    const ordered = createPluginManager([
      p('x', { after: ['y'] }),
      p('y'),
      p('z', { before: ['y'] }),
    ]);
    expect(ordered.load()).toMatchObject({ ok: true, order: ['z', 'y', 'x'] });
    const seen: unknown[] = [];
    const cyc = createPluginManager(
      [p('a', { requires: ['b'] }), p('b', { requires: ['a'] })],
      (e) => seen.push(e),
    );
    const r = cyc.load();
    expect(r.ok).toBe(false);
    expect(r.ok ? [] : r.errors[0]).toEqual({
      code: 'cycle',
      plugins: ['a', 'b', 'a'],
    });
    expect(seen).toHaveLength(1);
  });
  it('reports missing, optional, version mismatches and invalid options before init', () => {
    log.length = 0;
    const m = createPluginManager([
      p('a', {
        requires: ['nope', { id: 'maybe', optional: true }],
        optionsSchema: { size: 'number' },
      }),
      p('b', { version: '2.1.0' }),
      p('c', { requires: [{ id: 'b', version: '1.0.0' }] }),
    ]);
    const r = m.load({ a: { size: 'big' } });
    expect(r.ok ? [] : r.errors.map((e) => e.code)).toEqual([
      'missing',
      'options',
      'version',
    ]);
    expect(log).toEqual([]);
    expect(m.updateOptions('a', { size: 3 })).toEqual([]);
    expect(m.updateOptions('a', { size: [] })[0]).toMatchObject({
      code: 'options',
    });
  });
});
