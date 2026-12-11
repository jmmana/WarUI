import { describe, expect, it, vi } from 'vitest';
import {
  MsI18n,
  msCollate,
  msFallbackChain,
  msFormatList,
  msPseudoLocalize,
  msSplitTags,
  msDirection,
} from './ms-i18n.js';
import { msFitCount, msOrderTags } from './ms-fit.js';
import { MsRemoteSelection, msBulk } from './ms-bulk.js';
import { MsPager, msMergePages } from './ms-paging.js';
import { msFlip, msAlignOffset } from './ms-placement.js';
import { msFuzz, msMockSource } from './ms-testing.js';

describe('ms i18n', () => {
  it('falls back through the locale chain', () => {
    expect(msFallbackChain('es-MX')).toEqual(['es-MX', 'es', 'en']);
    const i = new MsI18n('es-MX');
    expect(i.t('selectAll')).toBe('Seleccionar todo');
    expect(i.t('nope')).toBe('nope');
    expect(i.missing.has('es-MX:nope')).toBe(true);
  });
  it('pluralises and formats', () => {
    const i = new MsI18n('en', {
      bundles: { en: { 'count.one': '{n} item', 'count.other': '{n} items' } },
    });
    expect(i.count(1)).toBe('1 item');
    expect(i.count(1200)).toBe('1,200 items');
    expect(msFormatList(['a', 'b', 'c'], 'en')).toBe('a, b, and c');
    expect(msCollate(['é', 'e', 'z', 'a'], 'es')[0]).toBe('a');
    expect(msPseudoLocalize('ok')).toMatch(/^\[ôk~+\]$/);
    expect(msSplitTags('a,b；c،d; e')).toEqual(['a', 'b；c', 'd', 'e']);
    expect(msDirection('ar-EG')).toBe('rtl');
  });
});

describe('ms fit and order', () => {
  it('fits chips and keeps room for +n', () => {
    expect(msFitCount([40, 40, 40], 200, 4, 30)).toBe(3);
    expect(msFitCount([40, 40, 40], 100, 4, 30)).toBe(1);
    expect(msOrderTags(['b', 'a', 'c'], (x) => x, 'alphabetical')).toEqual([
      'a',
      'b',
      'c',
    ]);
  });
});

describe('ms bulk', () => {
  const target = () => {
    const sel = new Set<unknown>();
    return {
      sel,
      selectedValues: [] as unknown[],
      select: (v: unknown) => !!sel.add(v),
      deselect: (v: unknown) => sel.delete(v),
    };
  };
  it('honours confirm and abort', async () => {
    const t = target();
    t.sel.add(1);
    expect(
      (await msBulk(t, 'deselect', [1], { confirm: () => false })).status,
    ).toBe('declined');
    expect(t.sel.has(1)).toBe(true);
    const ctl = new AbortController();
    ctl.abort();
    expect(
      (await msBulk(t, 'select', [2, 3], { signal: ctl.signal })).status,
    ).toBe('aborted');
    const progress = vi.fn();
    const r = await msBulk(t, 'select', [2, 3], {
      onProgress: progress,
      batch: 1,
    });
    expect(r.processed).toBe(2);
    expect(progress).toHaveBeenCalledWith(2, 2);
  });
  it('tracks remote select-all exclusions', () => {
    const s = new MsRemoteSelection(100, () => [1, 2, 3]);
    expect(s.escalationPrompt()).toContain('100');
    s.selectAllMatching();
    s.exclude(2);
    expect(s.count).toBe(99);
    expect(s.isSelected(2)).toBe(false);
  });
});

describe('ms pager', () => {
  it('retries with backoff, merges and caches', async () => {
    let calls = 0;
    const sleeps: number[] = [];
    const p = new MsPager<number>(
      ({ offset }) => {
        calls++;
        if (calls === 1) return Promise.reject(new Error('boom'));
        return Promise.resolve({ items: [offset, offset + 1, 1], total: 10 });
      },
      {
        retries: 2,
        backoffMs: 10,
        sleep: (ms) => Promise.resolve(void sleeps.push(ms)),
        cacheTtlMs: 1000,
        limit: 3,
      },
    );
    expect(await p.loadMore()).toBe(true);
    expect(sleeps).toEqual([10]);
    expect(p.items).toEqual([0, 1]);
    expect(msMergePages([1], [1, 2])).toEqual([1, 2]);
  });
  it('times out', async () => {
    const p = new MsPager<number>(() => new Promise(() => undefined), {
      timeoutMs: 5,
    });
    expect(await p.loadMore()).toBe(false);
    expect(p.error?.message).toBe('timeout');
  });
});

describe('ms placement and testing', () => {
  it('flips and aligns', () => {
    const r = { top: 500, bottom: 530, left: 10, right: 200 };
    expect(msFlip(r, 200, 600)).toBe('top');
    expect(msAlignOffset(r, 100, 'end')).toBe(100);
    expect(msAlignOffset(r, 100, 'start', 'rtl')).toBe(100);
  });
  it('fuzzes without duplicates and mocks sources', async () => {
    const sel = new Set<unknown>();
    const f = {
      select: (v: unknown) => !!sel.add(v),
      deselect: (v: unknown) => sel.delete(v),
      clear: () => (sel.clear(), true),
      get selectedValues() {
        return [...sel];
      },
    };
    expect(msFuzz(f, [1, 2, 3, 4], 7).invariantHeld).toBe(true);
    const m = msMockSource(['a', 'b'], { failTimes: 1 });
    await expect(m.source({ query: '' })).rejects.toThrow();
    expect(await m.source({ query: 'a' })).toEqual(['a']);
  });
});

describe('ms locale hook', () => {
  it('translates built-in texts from the locale', async () => {
    const { WarMultiSelect } = await import('./war-multi-select.js');
    const el = new WarMultiSelect();
    el.locale = 'es';
    document.body.append(el);
    await el.updateComplete;
    expect(el.noResultsText).toBe('Sin resultados');
    el.remove();
  });
});

import {
  msChooseVariant,
  msFitHeight,
  msKeyboardInset,
  msPanelWidth,
  msSheetSnap,
  msShift,
} from './ms-placement.js';

describe('panel geometry helpers', () => {
  it('width modes respect bounds', () => {
    expect(msPanelWidth('match', 200, 400)).toBe(200);
    expect(msPanelWidth('content', 200, 400, 0, 0, 300)).toBe(300);
    expect(msPanelWidth('fixed', 200, 400, 120, 150)).toBe(150);
  });
  it('shift keeps the panel inside the boundary', () => {
    expect(msShift(900, 300, 0, 1000)).toBe(700);
    expect(msShift(-20, 300, 0, 1000)).toBe(0);
    expect(msShift(10, 2000, 0, 1000)).toBe(0);
  });
  it('fit height uses the room on the side', () => {
    const t = { top: 100, bottom: 140, left: 0, right: 0 };
    expect(msFitHeight(t, 400, 'bottom')).toBe(252);
    expect(msFitHeight(t, 400, 'top', 50)).toBe(50);
  });
  it('variant, keyboard inset and sheet snap', () => {
    expect(msChooseVariant(400, false, 600)).toBe('fullscreen');
    expect(msChooseVariant(900, true, 600, 'sheet')).toBe('sheet');
    expect(msChooseVariant(900, false, 600)).toBe('dropdown');
    expect(msKeyboardInset(800, 500, 0)).toBe(300);
    expect(msSheetSnap(0.6, [0.5, 1])).toBe(0.5);
    expect(msSheetSnap(0.1, [0.5, 1])).toBeNull();
  });
});
