import { describe, expect, it, vi } from 'vitest';
import {
  createColumnLayout,
  measureColumnWidth,
  resolveTrackWidths,
  type LayoutColumn,
} from './column-layout.js';

const cols = (extra: Record<string, Partial<LayoutColumn>> = {}) =>
  ['a', 'b', 'c', 'd'].map((id) => ({
    id,
    header: id.toUpperCase(),
    width: 100,
    ...extra[id],
  }));
const make = (
  extra: Record<string, Partial<LayoutColumn>> = {},
  options = {},
) => createColumnLayout({ columns: cols(extra), ...options });
const ids = (l: ReturnType<typeof make>) =>
  l
    .visible()
    .map((c) => c.id)
    .join('');

describe('column layout (GRID-A08)', () => {
  it('F02/F03/F35/F39 autosizes from measurements and ignores outliers', () => {
    expect(measureColumnWidth([3, 5], { charWidth: 10, padding: 0 })).toBe(50);
    expect(
      measureColumnWidth([4, 5, 90], {
        charWidth: 1,
        padding: 0,
        outlierFactor: 2,
      }),
    ).toBe(5);
    const l = make({ a: { maxWidth: 120 } });
    l.autosize(['a', 'b'], () => 500);
    expect([l.get('a').width, l.get('b').width, l.get('c').width]).toEqual([
      120, 500, 100,
    ]);
  });
  it('F04/F05/F06 fits and flexes within limits', () => {
    const fit = make({ a: { suppressFit: true } });
    fit.fit(700);
    expect(fit.total()).toBe(700);
    expect(fit.get('a').width).toBe(100);
    const flex = make({ a: { flex: 1, maxWidth: 150 }, b: { flex: 1 } });
    flex.applyFlex(700);
    expect([flex.get('a').width, flex.get('b').width]).toEqual([150, 350]);
    expect(flex.resize('a', 20)).toBe(48);
  });
  it('F07/F09/F26 resizes and moves by keyboard, mirrored in RTL', () => {
    const l = make();
    expect(l.keyboardResize('a', 'ArrowRight', true)).toBe(150);
    expect(l.keyboardMove('a', 'ArrowRight')).toBe(true);
    expect(ids(l)).toBe('bacd');
    l.setDirection('rtl');
    expect(l.keyboardResize('a', 'ArrowRight')).toBe(140);
    l.pin('d', 'start');
    expect(l.get('d').pinned).toBe('right');
  });
  it('F11/F30 releases the latest pin when pinned columns overflow', () => {
    const events = vi.fn();
    const l = make({}, { maxPinnedRatio: 0.5, viewport: 400, onEvent: events });
    l.pin('a', 'left');
    l.pin('b', 'left');
    l.pin('c', 'left');
    expect(l.get('c').pinned).toBeNull();
    expect(events).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'overflow', columns: ['c'] }),
    );
  });
  it('F13/F14/F18/F19/F32 lists chooser and menu items', () => {
    const l = make({
      a: { header: 'Región', tags: ['Geo'], lockVisible: true },
    });
    expect(l.chooserItems('region').map((c) => c.id)).toEqual(['a']);
    expect(l.chooserSections(['Geo']).map((s) => s.columns.length)).toEqual([
      1, 3,
    ]);
    expect(l.menuItems('a').find((i) => i.id === 'hide')?.disabled).toBe(true);
  });
  it('F15/F16/F17/F27/F36 groups columns', () => {
    const l = make({ a: { group: 'g' }, b: { group: 'g', showWhen: 'open' } });
    expect(l.groupSpans()[0]).toMatchObject({ group: 'g', width: 200 });
    l.setGroupOpen('g', false);
    expect(ids(l)).toBe('acd');
    l.setGroupOpen('g', true);
    l.resizeGroup('g', 300);
    expect(l.get('b').width).toBe(150);
    expect(l.moveGroup('g', 1)).toBe(true);
    expect(ids(l)).toBe('cabd');
  });
  it('F20/F21 honours locks except from the API', () => {
    const events = vi.fn();
    const l = make(
      { a: { lockPosition: 'left', lockVisible: true, lockPinned: true } },
      { onEvent: events },
    );
    expect(l.move('b', 0, 'pointer')).toBe(false);
    expect(l.setVisible(['a'], false, 'chooser')).toEqual([]);
    expect(l.pin('a', 'right', 'menu')).toBe(false);
    expect(events).not.toHaveBeenCalled();
    l.resize('b', 120, 'pointer', false);
    expect(events).toHaveBeenLastCalledWith(
      expect.objectContaining({ finished: false }),
    );
  });
  it('F22/F24 saves and restores partial state', () => {
    const l = make();
    const state = l.getState();
    l.move('d', 0);
    l.setVisible(['b'], false);
    l.applyState([...state, { id: 'zz' }], { applyOrder: true });
    expect(ids(l)).toBe('abcd');
  });
  it('F23/F34 hides by priority', () => {
    const l = make({ c: { priority: 1 }, d: { priority: 2 } });
    expect(l.applyResponsive(300)).toEqual(['d']);
    expect(l.applyResponsive(900)).toEqual([]);
  });
  it('F25/F42 keeps the total in neighbour and distribute modes', () => {
    for (const resizeMode of ['neighbour', 'distribute'] as const) {
      const l = make({}, { resizeMode });
      l.resize('a', 130);
      expect(l.total()).toBe(400);
    }
  });
  it('F28/F37/F38/F41 renames, reports hidden runs and edits structure', () => {
    const l = make();
    expect(l.rename('a', '  ')).toBe(false);
    l.setVisible(['b', 'c'], false);
    expect(l.hiddenRuns()).toEqual([{ before: 'd', ids: ['b', 'c'] }]);
    l.insert({ id: 'x', header: 'X', width: 90 }, 1);
    expect(() => l.insert({ id: 'x', header: 'X', width: 90 })).toThrow(
      RangeError,
    );
    expect(l.remove('x')).toBe(true);
    l.resize('a', 200);
    l.remeasure(() => 80);
    expect([l.get('a').width, l.get('d').width]).toEqual([200, 80]);
    l.resetWidth('a');
    expect(l.get('a').width).toBe(100);
  });
  it('F29/F31/F33/F40 resolves CSS-like tracks', () => {
    expect(
      resolveTrackWidths(['100px', '1fr', '3fr', 'minmax(50px, 10%)'], 600),
    ).toEqual([100, 110, 330, 60]);
    expect(() => resolveTrackWidths(['wide'], 100)).toThrow(RangeError);
  });
});
