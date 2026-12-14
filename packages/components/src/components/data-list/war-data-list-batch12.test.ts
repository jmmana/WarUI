/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/require-await */
import { themes } from '@warlockcode/warui-themes';
import { describe, expect, it, vi } from 'vitest';
import {
  contrastRatio,
  defineTheme,
  exportTokens,
  resolveScheme,
  sanitizePartClasses,
  sanitizeTokens,
  scaleTokens,
  themeToCss,
} from './theme.js';
import {
  csvCell,
  decodeState,
  encodeState,
  exportChunked,
  migrateState,
  pickSlices,
  toClipboardText,
  toCsv,
  toExcelHtml,
  toJson,
  WarDataListDebouncer,
  WarDataListViews,
} from './state.js';

const columns = [{ field: 'name', header: 'Name' }, { field: 'meta.qty' }];
const items = [
  { name: 'A,"x"', meta: { qty: 2 } },
  { name: '=SUM(A1)', meta: { qty: -3 } },
];

describe('theme helpers', () => {
  it('sanitises tokens, schemes, scales and part classes', () => {
    expect(
      sanitizeTokens({
        '--war-datalist-gap': ' 1rem ',
        display: 'block',
        '--other': 'x',
        '--war-datalist-n': 5,
      }),
    ).toEqual({ '--war-datalist-gap': '1rem' });
    expect(resolveScheme('system', true)).toBe('dark');
    expect(resolveScheme('system', false)).toBe('light');
    expect(resolveScheme('high-contrast', true)).toBe('high-contrast');
    expect(scaleTokens('compact', 'lg')['--war-datalist-font-size']).toBe(
      '1.125rem',
    );
    expect(sanitizePartClasses({ item: 'a', nope: 'b', title: 'c' })).toEqual({
      item: 'a',
      title: 'c',
    });
  });
  it('defines themes with inheritance and exports tokens', () => {
    const base = defineTheme('brand', { '--war-datalist-gap': '1rem' });
    const child = defineTheme(
      'brand-dark',
      { '--war-datalist-item-bg': 'var(--x)' },
      base,
    );
    expect(child.extends).toBe('brand');
    expect(child.tokens['--war-datalist-gap']).toBe('1rem');
    expect(themeToCss(child)).toContain('--war-datalist-item-bg: var(--x);');
    const json = JSON.parse(
      exportTokens({ '--war-datalist-gap': '2rem' }),
    ) as Record<string, string>;
    expect(json['--war-datalist-gap']).toBe('2rem');
    expect(json['--war-datalist-focus-ring-width']).toBe('2px');
    expect(exportTokens({}, 'css').startsWith(':root {')).toBe(true);
  });
  it('computes contrast ratios', () => {
    expect(
      contrastRatio(themes['high-contrast'].surface, themes.light.surface),
    ).toBeCloseTo(21, 0);
    expect(
      contrastRatio(themes.light['neutral-container'], themes.light.surface),
    ).toBeLessThan(4.6);
  });
});

describe('state helpers', () => {
  it('picks slices, encodes and migrates versions', () => {
    const state = { version: 2, sort: [1], search: 'x', selection: [1] };
    expect(pickSlices(state, ['sort'])).toEqual({ version: 2, sort: [1] });
    expect(pickSlices(state, undefined)).toBe(state);
    expect(decodeState(encodeState(state))).toEqual(state);
    expect(decodeState('[1]')).toBeUndefined();
    expect(decodeState('nope')).toBeUndefined();
    const migrated = migrateState({ version: 1, query: 'a' }, 3, {
      1: (s) => ({ ...s, search: s['query'] }),
      2: (s) => s,
    });
    expect(migrated?.migrated).toBe(true);
    expect(migrated?.state.search).toBe('a');
    expect(migrated?.state.version).toBe(3);
    expect(migrateState({ version: 0 }, 2, { 1: (s) => s })).toBeUndefined();
    expect(migrateState({ version: 9 }, 2)).toBeUndefined();
  });
  it('exports csv safely, json, excel and clipboard text', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('=1+1')).toBe("'=1+1");
    expect(csvCell('=1+1', false)).toBe('=1+1');
    expect(csvCell(-3)).toBe('-3');
    const csv = toCsv(items, columns, { bom: true });
    expect(csv.startsWith('﻿Name,meta.qty')).toBe(true);
    expect(csv).toContain('"A,""x"""');
    expect(csv).toContain("'=SUM(A1)");
    expect(
      toCsv(items, columns, { header: false, delimiter: ';' }).split('\r\n')[0],
    ).toBe('"A,""x""";2');
    expect(JSON.parse(toJson(items, columns))[0]).toEqual({
      Name: 'A,"x"',
      'meta.qty': 2,
    });
    expect(toJson(items)).toContain('meta');
    expect(toExcelHtml(items, columns)).toContain('<td x:num>2</td>');
    expect(toExcelHtml([{ name: '<b>' }], [{ field: 'name' }])).toContain(
      '&lt;b&gt;',
    );
    expect(toClipboardText([{ name: 'a\nb', meta: { qty: 1 } }], columns)).toBe(
      'a b\t1',
    );
  });
  it('exports in chunks with progress and cancellation', async () => {
    const progress = vi.fn();
    const result = await exportChunked(
      25,
      10,
      async (offset, limit) =>
        Array.from({ length: limit }, (_, i) => offset + i),
      { onProgress: progress },
    );
    expect(result.items.length).toBe(25);
    expect(progress).toHaveBeenLastCalledWith(25, 25);
    const controller = new AbortController();
    const cancelled = await exportChunked(
      100,
      10,
      async (offset) => {
        if (offset >= 20) controller.abort();
        return [offset];
      },
      { signal: controller.signal },
    );
    expect(cancelled.cancelled).toBe(true);
    expect(cancelled.items.length).toBeLessThan(10);
  });
  it('debounces and manages saved views', () => {
    vi.useFakeTimers();
    const task = vi.fn();
    const debouncer = new WarDataListDebouncer(100);
    debouncer.run(task);
    debouncer.run(task);
    vi.advanceTimersByTime(99);
    expect(task).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    expect(task).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
    const views = new WarDataListViews();
    views.save('My view!', { version: 1 }, 1);
    views.save('Other', { version: 1, search: 'q' }, 2);
    expect(views.list().map((v) => v.id)).toEqual(['my-view-', 'other']);
    const copy = new WarDataListViews();
    expect(copy.load(views.serialize())).toBe(2);
    expect(copy.load('nope')).toBe(0);
    expect(views.remove('other')).toBe(true);
  });
});
