import { expect, test } from 'vitest';
import * as g from './grid-integration.js';

test('cell editor commit, cancel, layered escape, validation', () => {
  const e = new g.CellEditor('2024-03-15', (v) =>
    v && v < '2024-03-01' ? 'too early' : null,
  );
  e.start('type', '2');
  expect(e.seed).toBe('2');
  e.openPopup();
  e.setValue('2024-02-01');
  expect(e.commit('enter')).toEqual({ ok: false, error: 'too early' });
  expect(e.escape()).toBe('popup-closed');
  expect(e.escape()).toBe('cancelled');
  expect(e.value).toBe('2024-03-15');
  e.start('f2');
  e.setValue('2024-04-01');
  expect(e.commit('tab').ok).toBe(true);
  expect(e.original).toBe('2024-04-01');
});
test('key ownership and value mapping', () => {
  expect(g.keyOwner('a', false, false)).toBe('start-editing');
  expect(g.keyOwner('ArrowDown', true, false)).toBe('grid');
  expect(g.keyOwner('ArrowDown', true, true)).toBe('editor');
  expect(g.keyOwner('Tab', true, true)).toBe('grid');
  for (const t of ['date', 'iso', 'isoDateTime', 'epoch'] as const)
    expect(g.fromCellValue(g.toCellValue('2024-03-15', t), t)).toBe(
      '2024-03-15',
    );
  expect(
    g.validateCell('2024-03-01', { lo: '2024-03-05' }, { min: (r) => r.lo }),
  ).toContain('on or after');
  expect(g.formatCellTime(13 * 60 + 5, { hour12: true })).toBe('1:05 PM');
  expect(g.snapCellTime(37, 15)).toBe(30);
});
test('row edit all or nothing', () => {
  const r = new g.RowEdit();
  const a = new g.CellEditor('2024-03-15');
  const b = new g.CellEditor('2024-03-15', () => 'bad');
  r.add('a', a);
  r.add('b', b);
  expect(r.commitAll().ok).toBe(false);
  expect(a.editing).toBe(true);
  r.cancelAll();
  expect(a.editing).toBe(false);
});
test('filters', () => {
  expect(
    g.matchDateFilter('2024-03-15T23:00:00', {
      op: 'equals',
      value: '2024-03-15',
    }),
  ).toBe(true);
  expect(
    g.matchDateFilter('2024-03-15', {
      op: 'between',
      value: '2024-03-15',
      end: '2024-03-20',
      inclusiveStart: false,
    }),
  ).toBe(false);
  expect(
    g.matchDateFilter('2024-03-15', { op: 'between', end: '2024-03-20' }),
  ).toBe(true);
  expect(g.matchDateFilter(null, { op: 'before', value: '2024-03-15' })).toBe(
    false,
  );
  expect(
    g.matchDateFilter(null, {
      op: 'before',
      value: '2024-03-15',
      nullMatches: true,
    }),
  ).toBe(true);
  expect(g.matchDateFilter(null, { op: 'blank' })).toBe(true);
  expect(g.resolvePreset('thisMonth', '2024-02-10').end).toBe('2024-02-29');
  expect(g.resolvePreset('lastQuarter', '2024-02-10')).toEqual({
    start: '2023-10-01',
    end: '2023-12-31',
  });
  expect(g.resolvePreset('lastQuarter', '2024-05-10')).toEqual({
    start: '2024-01-01',
    end: '2024-03-31',
  });
  expect(g.parseFloatingInput('2024-01-01..2024-01-31')?.op).toBe('between');
  expect(g.parseFloatingInput('nope')).toBeNull();
});
test('serialization and state', () => {
  expect(
    g.serializeFilterModel(
      { op: 'equals', preset: 'today' },
      'UTC',
      'token',
      '2024-03-15',
    ),
  ).toMatchObject({ preset: 'today' });
  expect(
    g.serializeFilterModel(
      { op: 'equals', preset: 'today' },
      'UTC',
      'resolved',
      '2024-03-15',
    ),
  ).toMatchObject({ start: '2024-03-15' });
  const q = g.encodeFilterState('d', { op: 'before', value: '2024-03-15' });
  expect(g.decodeFilterState('?x=1&' + q, 'd')).toEqual({
    op: 'before',
    value: '2024-03-15',
  });
});
test('paste, fill, linked, scheduler, density, dashboard, config', () => {
  expect(
    g.parsePaste('2024-01-01\nx\n', (s) => (/^\d{4}-/.test(s) ? s : null)),
  ).toEqual({ values: ['2024-01-01', null], errors: [2] });
  expect(g.fillSeries('2024-01-31', 'month', 3)).toEqual([
    '2024-01-31',
    '2024-02-29',
    '2024-03-31',
  ]);
  expect(
    g.linkRange(
      { start: '2024-03-01', end: '2024-03-05' },
      'start',
      '2024-03-10',
      true,
    ),
  ).toEqual({ start: '2024-03-10', end: '2024-03-14' });
  expect(
    g.linkRange(
      { start: '2024-03-01', end: '2024-03-05' },
      'start',
      '2024-03-10',
    ),
  ).toEqual({ start: '2024-03-10', end: '2024-03-10' });
  const link = g.createSchedulerLink({
    start: '2024-03-01',
    end: '2024-03-07',
  });
  const seen: string[] = [];
  link.subscribe((r) => seen.push(r.start));
  link.pick('2024-03-10');
  link.schedulerNavigated({ start: '2024-03-17', end: '2024-03-23' });
  expect(seen).toEqual(['2024-03-10', '2024-03-17']);
  expect(
    g.eventDensity([
      { start: '2024-03-01', end: '2024-03-02' },
      { start: '2024-03-02' },
    ]),
  ).toEqual({ '2024-03-01': 1, '2024-03-02': 2 });
  expect(g.densityMarker(5)).toBe('5');
  const src = g.createRangeSource({ start: 'a', end: 'b' });
  const got: string[] = [];
  src.subscribe('grid', (r) => got.push(r.start));
  src.set({ start: 'c', end: 'd' });
  expect(got).toEqual(['a', 'c']);
  expect(
    g.comparisonRange({ start: '2024-03-08', end: '2024-03-14' }, 'previous'),
  ).toEqual({ start: '2024-03-01', end: '2024-03-07' });
  expect(
    g.comparisonRange({ start: '2024-03-08', end: '2024-03-14' }, 'lastYear')
      .start,
  ).toBe('2023-03-08');
  const cfg = g.createEcosystemConfig({
    locale: 'en-US',
    timeZone: 'UTC',
    calendar: 'gregory',
  });
  expect(cfg.format('2024-03-15')).toContain('Mar');
  cfg.update({ locale: 'es' });
  expect(cfg.format('2024-03-15')).toContain('mar');
  expect(g.lifecycleAnnouncement('filter', { count: 3 })).toBe(
    'Filter applied, 3 rows shown',
  );
  const pc = g.createParseCache((s) => s);
  pc.parse('a');
  pc.parse('a');
  expect(pc.stats).toEqual({ hits: 1, misses: 1 });
});
