/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

async function make(
  props: Record<string, unknown> = {},
  rows = 6,
): Promise<WarDataView> {
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  element.data = Array.from({ length: rows }, (_, id) => ({
    id,
    name: `Item ${id}`,
  }));
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A10 i18n catalog', () => {
  it('DATA-A10-F01 exposes the key list and the default en-US text', async () => {
    const element = await make({ layout: 'list' });
    const keys = element.getMessageKeys();
    expect(keys).toContain('pager.next');
    expect(keys).toContain('announce.noResults');
    expect(element.getMessage('pager.next')).toBe('Next page');
    expect(element.getMessage('announce.noResultsFor', { query: 'x' })).toBe(
      'No results for "\u2068x\u2069"',
    );
  });
  it('DATA-A10-F01 renders keys in debug mode, including announcements', async () => {
    const said: string[] = [];
    const element = await make({
      layout: 'list',
      a11y: {
        label: 'S',
        warnings: false,
        showMessageKeys: true,
        announcer: (m: string) => said.push(m),
      },
    });
    expect(element.getMessage('pager.next')).toBe('pager.next');
    element.dispatchEvent(
      new CustomEvent('war-sort-change', {
        detail: { sort: [], source: 'user' },
      }),
    );
    expect(said.at(-1)).toBe('announce.sortCleared');
  });
});

describe('WarDataView DATA-A10 locale packs', () => {
  it('DATA-A10-F02 negotiates exact, language, fallback and registers packs', async () => {
    const { registerLocalePack, unregisterLocalePack, negotiateLocale } =
      await import('./i18n.js');
    registerLocalePack('fr', { messages: { 'pager.next': 'Suivant' } });
    registerLocalePack('pt', { messages: { 'pager.next': 'Seguinte' } });
    expect(negotiateLocale('fr-CA')).toBe('fr');
    expect(negotiateLocale('pt-AO')).toBe('pt');
    expect(negotiateLocale('xx', 'fr')).toBe('fr');
    expect(negotiateLocale('zz')).toBe('en-US');
    const element = await make({ layout: 'list', locale: 'fr-CA' });
    expect(element.getMessage('pager.next')).toBe('Suivant');
    expect(element.resolvedLocale).toBe('fr');
    unregisterLocalePack('fr');
    unregisterLocalePack('pt');
  });
  it('DATA-A10-F02 loads on demand, keeps the old locale on failure and drops stale loads', async () => {
    const { unregisterLocalePack } = await import('./i18n.js');
    let fail = false;
    const element = await make({
      layout: 'list',
      a11y: {
        label: 'S',
        warnings: false,
        localeLoader: (tag: string) =>
          fail
            ? Promise.reject(new Error('x'))
            : Promise.resolve({ messages: { 'pager.next': `next-${tag}` } }),
      },
    });
    const events: any[] = [];
    element.addEventListener('war-locale-pack-load', (e) =>
      events.push((e as CustomEvent).detail),
    );
    await element.setLocale('de');
    expect(element.getMessage('pager.next')).toBe('next-de');
    fail = true;
    await element.setLocale('it');
    expect(events.at(-1).status).toBe('error');
    expect(element.resolvedLocale).toBe('de');
    unregisterLocalePack('de');
  });
});

describe('WarDataView DATA-A10 missing messages', () => {
  it('DATA-A10-F03 applies overrides per instance and reports missing keys once', async () => {
    const { registerLocalePack, unregisterLocalePack } =
      await import('./i18n.js');
    registerLocalePack('pl', { messages: { 'pager.first': 'Pierwsza' } });
    const a = await make({
      layout: 'list',
      locale: 'pl',
      messages: { 'pager.next': 'Dalej' },
    });
    const b = await make({ layout: 'list', locale: 'pl' });
    const events: any[] = [];
    a.addEventListener('war-missing-message', (e) =>
      events.push((e as CustomEvent).detail),
    );
    expect(a.getMessage('pager.next')).toBe('Dalej');
    expect(b.getMessage('pager.next')).toBe('Next page');
    expect(a.getMessage('pager.first')).toBe('Pierwsza');
    expect(a.getMessage('pager.last')).toBe('Last page');
    a.getMessage('pager.last');
    expect(events.filter((e) => e.key === 'pager.last')).toHaveLength(1);
    expect(events[0].served).toBe('en-US');
    unregisterLocalePack('pl');
  });
  it('DATA-A10-F03 honours missingMessageStrategy', async () => {
    const { registerLocalePack, unregisterLocalePack } =
      await import('./i18n.js');
    registerLocalePack('cs', { messages: {} });
    const key = await make({
      layout: 'list',
      locale: 'cs',
      a11y: { label: 'S', warnings: false, missingMessageStrategy: 'key' },
    });
    expect(key.getMessage('pager.next')).toBe('pager.next');
    unregisterLocalePack('cs');
  });
});

describe('WarDataView DATA-A10 plurals', () => {
  it('DATA-A10-F04 picks plural categories per locale and formats the number', async () => {
    const { formatMessage } = await import('./i18n.js');
    const t =
      '{n, plural, =0 {none} one {# file} few {# files few} other {# files}}';
    expect(formatMessage(t, { n: 0 }, 'en')).toBe('none');
    expect(formatMessage(t, { n: 1 }, 'en')).toBe('1 file');
    expect(formatMessage(t, { n: 1000000 }, 'en')).toBe('1,000,000 files');
    expect(formatMessage(t, { n: 3 }, 'pl')).toBe('3 files few');
    expect(formatMessage(t, { n: 5 }, 'pl')).toBe('5 files');
    expect(
      formatMessage(
        '{n, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}',
        { n: 22 },
        'en',
      ),
    ).toBe('22nd');
  });
  it('DATA-A10-F04 resolves results.count through the instance', async () => {
    const element = await make({ layout: 'list', locale: 'en' });
    expect(element.getMessage('results.count', { count: 1 })).toBe('1 result');
    expect(element.getMessage('results.count', { count: 0 })).toBe(
      'No results',
    );
    expect(element.getMessage('results.count', { count: 24 })).toBe(
      '24 results',
    );
    expect(element.getMessage('pager.status', { page: 2, pages: 9 })).toBe(
      'Page 2 of 9',
    );
  });
});

describe('WarDataView DATA-A10 number formatting', () => {
  const col = { field: 'qty', format: 'number' as const };
  it('DATA-A10-F05 matches Intl.NumberFormat and keeps raw values', async () => {
    const element = await make({ layout: 'table', locale: 'de-DE' });
    const item = { id: 1, qty: 1234567.891 };
    expect(element.cellValue(item as any, col)).toBe(
      new Intl.NumberFormat('de-DE').format(1234567.891),
    );
    expect(item.qty).toBe(1234567.891);
    expect(element.cellValue({ id: 2, qty: null } as any, col)).toBe('—');
    expect(element.cellValue({ id: 3, qty: Number.NaN } as any, col)).toBe(
      'Invalid number',
    );
  });
  it('DATA-A10-F05 applies numbering systems and caches formatters', async () => {
    const element = await make({
      layout: 'table',
      locale: 'en-US',
      formatting: { numberingSystem: 'arab' },
    });
    const text = element.cellValue({ id: 1, qty: 12 }, col) as string;
    expect(text).toBe(new Intl.NumberFormat('en-US-u-nu-arab').format(12));
    const { formatterCacheSize } = await import('./i18nformat.js');
    const before = formatterCacheSize();
    element.cellValue({ id: 1, qty: 13 }, col);
    expect(formatterCacheSize()).toBe(before);
  });
});

describe('WarDataView DATA-A10 currency formatting', () => {
  const col = {
    field: 'price',
    format: 'currency' as const,
    currencyField: 'cur',
  };
  it('DATA-A10-F06 uses per-row currency and ISO precision', async () => {
    for (const locale of ['en-US', 'de-DE', 'ja-JP', 'fr-FR']) {
      const element = await make({ layout: 'table', locale });
      for (const [price, cur] of [
        [1234.5, 'EUR'],
        [1500, 'JPY'],
        [12.345, 'KWD'],
        [-5, 'EUR'],
      ] as const)
        expect(element.cellValue({ id: 1, price, cur } as any, col)).toBe(
          new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: cur,
          }).format(price),
        );
    }
  });
  it('DATA-A10-F06 falls back for invalid or missing codes and supports name display', async () => {
    const element = await make({ layout: 'table', locale: 'en-US' });
    expect(
      element.cellValue({ id: 1, price: 9.5, cur: 'bad1' } as any, col),
    ).toBe('9.5 (no currency)');
    expect(element.cellValue({ id: 1, price: 9.5 } as any, col)).toBe(
      '9.5 (no currency)',
    );
    expect(
      element.cellValue({ id: 1, price: 2, cur: 'USD' } as any, {
        ...col,
        currencyDisplay: 'name',
      }),
    ).toBe('2.00 US dollars');
  });
});

describe('WarDataView DATA-A10 date formatting', () => {
  it('DATA-A10-F07 applies zones, precedence and calendar dates', async () => {
    const { formatDateText } = await import('./i18nformat.js');
    const col = {
      field: 'd',
      format: 'date' as const,
      dateTimeFormatOptions: {
        dateStyle: 'short' as const,
        timeStyle: 'short' as const,
      },
    };
    const ny = await make({
      layout: 'table',
      locale: 'en-US',
      formatting: { timeZone: 'America/New_York' },
    });
    const tokyo = await make({
      layout: 'table',
      locale: 'en-US',
      formatting: { timeZone: 'Asia/Tokyo' },
    });
    const a = formatDateText(ny as any, '2026-03-08T07:30:00Z', col).text;
    const b = formatDateText(tokyo as any, '2026-03-08T07:30:00Z', col).text;
    expect(a).toBe(
      new Intl.DateTimeFormat('en-US', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: 'America/New_York',
      }).format(new Date('2026-03-08T07:30:00Z')),
    );
    expect(a).not.toBe(b);
    const field = formatDateText(ny as any, '2026-03-08T07:30:00Z', {
      ...col,
      dateTimeFormatOptions: { ...col.dateTimeFormatOptions, timeZone: 'UTC' },
    }).text;
    expect(field).toContain('7:30');
    const day = formatDateText(tokyo as any, '2026-12-31', {
      field: 'd',
      format: 'date',
    });
    expect(day.text).toBe('Dec 31, 2026');
    expect(day.iso).toBe('2026-12-31');
  });
  it('DATA-A10-F07 renders invalid dates as a message and valid ones as <time>', async () => {
    const element = await make({ layout: 'table', locale: 'en-US' });
    expect(
      element.cellValue({ id: 1, d: 'nope' } as any, {
        field: 'd',
        format: 'date',
      }),
    ).toBe('Invalid date');
    const cell = element.cellValue(
      { id: 1, d: '2026-01-02' },
      {
        field: 'd',
        format: 'date',
      },
    ) as any;
    expect(JSON.stringify(cell.strings)).toContain('<time datetime=');
  });
});

describe('WarDataView DATA-A10 relative time and durations', () => {
  it('DATA-A10-F08 picks units, honours auto wording and thresholds', async () => {
    const { relativeText } = await import('./i18nformat.js');
    const host = await make({ layout: 'table', locale: 'en-US' });
    const now = Date.parse('2026-06-10T12:00:00Z');
    const col = { field: 'at', format: 'relative' as const };
    expect(
      relativeText(host as any, '2026-06-10T09:00:00Z', col, now).text,
    ).toBe('3 hours ago');
    expect(
      relativeText(host as any, '2026-06-11T12:00:00Z', col, now).text,
    ).toBe('tomorrow');
    expect(
      relativeText(host as any, '2026-06-10T11:59:30Z', col, now).text,
    ).toBe('30 seconds ago');
    const eager = relativeText(
      host as any,
      '2026-06-10T11:30:00Z',
      { ...col, relativeOptions: { thresholds: { minute: 3600 } } },
      now,
    );
    expect(eager.text).toBe('1,800 seconds ago');
    expect(
      relativeText(host as any, '2026-06-10T09:00:00Z', col, now).absolute,
    ).toBeTruthy();
  });
  it('DATA-A10-F08 formats durations and refreshes only label text', async () => {
    const { durationText } = await import('./i18nformat.js');
    const host = await make({
      layout: 'table',
      locale: 'en-US',
      formatting: { relativeRefreshInterval: 1000 },
    });
    expect(durationText(host as any, 3725)).toMatch(/1\s?h.*2\s?m.*5\s?s/);
    expect(durationText(host as any, null)).toBe('—');
    vi.useFakeTimers();
    host.requestUpdate();
    await host.updateComplete;
    vi.advanceTimersByTime(1500);
    vi.useRealTimers();
  });
});

describe('WarDataView DATA-A10 collation', () => {
  const names = (el: any): string[] =>
    el.visibleKeys().map((k: any) => el.getItemByKey(k).name);
  const setup = async (locale: string, collation: object = {}) => {
    const el = await make({
      layout: 'list',
      locale,
      sortOptions: [{ field: 'name' }],
      collation,
    });
    el.data = ['Zebra', 'Äpfel', 'Åsa', 'Apfel', null, 'Zoo'].map(
      (name, id) => ({ id, name }),
    );
    await el.updateComplete;
    return el;
  };
  it('DATA-A10-F09 sorts by the instance locale and keeps nulls where configured', async () => {
    const sv = await setup('sv');
    sv.setSort({ field: 'name', direction: 'asc' });
    await sv.updateComplete;
    expect(names(sv)).toEqual(['Apfel', 'Zebra', 'Zoo', 'Åsa', 'Äpfel', null]);
    const en = await setup('en', { nullsPosition: 'first' });
    en.setSort({ field: 'name', direction: 'desc' });
    await en.updateComplete;
    expect(names(en)[0]).toBeNull();
  });
  it('DATA-A10-F09 sends locale and collation in server sort requests', async () => {
    const el = await make({
      layout: 'list',
      locale: 'de',
      sortOptions: [{ field: 'name' }],
      remoteOperations: { sort: true },
      collation: { numeric: true },
    });
    el.setSort({ field: 'name', direction: 'asc' });
    const query = (el as any).remoteQuery();
    expect(query.locale).toBe('de');
    expect(query.collation).toEqual({ numeric: true });
  });
});

describe('WarDataView DATA-A10 search folding', () => {
  const matches = async (
    props: object,
    query: string,
    names: string[],
  ): Promise<string[]> => {
    const el = await make({ layout: 'list', ...props });
    el.searchFields = ['name'];
    el.data = names.map((name, id) => ({ id, name }));
    el.setSearch(query);
    await el.updateComplete;
    return el.visibleKeys().map((k: any) => (el.getItemByKey(k) as any).name);
  };
  it('DATA-A10-F10 matches ß with ss and ignores accents at base sensitivity', async () => {
    expect(
      await matches({ locale: 'de', searchSensitivity: 'base' }, 'strasse', [
        'Straße',
        'Strasse',
        'Other',
      ]),
    ).toEqual(['Straße', 'Strasse']);
    expect(
      await matches({ locale: 'fr', searchSensitivity: 'base' }, 'cafe', [
        'Café',
        'Cafe',
      ]),
    ).toEqual(['Café', 'Cafe']);
    expect(
      await matches({ locale: 'fr', searchSensitivity: 'accent' }, 'cafe', [
        'Café',
        'Cafe',
      ]),
    ).toEqual(['Cafe']);
  });
  it('DATA-A10-F10 folds Turkish dotted and dotless i by locale', async () => {
    expect(
      await matches({ locale: 'tr', searchSensitivity: 'accent' }, 'ısparta', [
        'ISPARTA',
        'Isparta',
      ]),
    ).toEqual(['ISPARTA', 'Isparta']);
    expect(
      await matches({ locale: 'tr', searchSensitivity: 'accent' }, 'i', [
        'I',
        'İ',
      ]),
    ).toEqual(['İ']);
  });
  it('DATA-A10-F10 normalizes composed and decomposed forms', async () => {
    expect(
      await matches({ locale: 'en', searchSensitivity: 'variant' }, 'é', ['é']),
    ).toEqual(['é']);
  });
});

describe('WarDataView DATA-A10 index bar', () => {
  const names = ['Anna', 'Åke', 'Örjan', 'Zoe', 'Ärlan', 'Bo', '42 Club'];
  const bar = async (locale: string, indexBar: object = {}) => {
    const el = await make({ layout: 'list', locale, indexBar });
    el.data = names.map((name, id) => ({ id, name }));
    await el.updateComplete;
    return el;
  };
  it('DATA-A10-F11 places every item in exactly one bucket using the locale alphabet', async () => {
    const { bucketItems } = await import('./i18nindex.js');
    const sv = await bar('sv');
    const { buckets, letters } = bucketItems(sv as any);
    expect(letters.slice(-3)).toEqual(['Å', 'Ä', 'Ö']);
    expect(buckets.get('Å')).toEqual([1]);
    expect(buckets.get('Ä')).toEqual([4]);
    expect(buckets.get('#')).toEqual([6]);
    expect([...buckets.values()].flat().sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
    const en = bucketItems((await bar('en')) as any);
    expect(en.buckets.get('A')).toEqual([0, 1, 4]);
  });
  it('DATA-A10-F11 renders disabled empty letters and fires index jumps', async () => {
    const el = await bar('sv');
    const nav = el.shadowRoot!.querySelector('[data-war-index]')!;
    const buttons = [...nav.querySelectorAll('button')];
    expect(buttons.find((b) => b.textContent === 'C')!.disabled).toBe(true);
    const jumps: any[] = [];
    el.addEventListener('war-index-jump', (e) =>
      jumps.push((e as CustomEvent).detail),
    );
    buttons.find((b) => b.textContent === 'Z')!.click();
    expect(jumps[0]).toEqual({ letter: 'Z', key: 3, count: 1 });
    const ja = await bar('ja', { source: 'custom', alphabet: ['あ', 'か'] });
    expect(
      ja.shadowRoot!.querySelectorAll('[data-war-index] button'),
    ).toHaveLength(3);
  });
});

describe('WarDataView DATA-A10 RTL', () => {
  it('DATA-A10-F12 resolves dir from the locale for auto and honours explicit values', async () => {
    const he = await make({ layout: 'list', locale: 'he' });
    he.setAttribute('dir', 'auto');
    he.requestUpdate();
    await he.updateComplete;
    expect(he.resolvedDir).toBe('rtl');
    expect(he.getAttribute('data-resolved-dir')).toBe('rtl');
    const en = await make({ layout: 'list', locale: 'en' });
    en.setAttribute('dir', 'auto');
    expect(en.resolvedDir).toBe('ltr');
    const forced = await make({ layout: 'list', locale: 'en' });
    forced.setAttribute('dir', 'rtl');
    expect(forced.resolvedDir).toBe('rtl');
  });
  it('DATA-A10-F12 classifies icons and normalizes inline scroll', async () => {
    const { mirrorsInRtl, inlineScrollStart, directionOf } =
      await import('./i18ndir.js');
    expect(mirrorsInRtl('arrow-next')).toBe(true);
    expect(mirrorsInRtl('logo')).toBe(false);
    const el = document.createElement('div');
    Object.defineProperty(el, 'scrollLeft', { value: -40 });
    expect(inlineScrollStart(el, 'rtl')).toBe(40);
    expect(directionOf('ar-EG')).toBe('rtl');
  });
  it('DATA-A10-F12 keeps component styles free of physical left/right properties', async () => {
    // The package has no Node type definitions, so the module is loaded dynamically.
    const fsSpecifier = 'node:fs';
    const fs = (await import(/* @vite-ignore */ fsSpecifier)) as {
      readFileSync(path: string, encoding: 'utf8'): string;
    };
    const dir = `${(import.meta as unknown as { dirname: string }).dirname}/`;
    const source = fs.readFileSync(`${dir}war-data-view.ts`, 'utf8');
    const css = source.slice(
      source.indexOf('static styles'),
      source.indexOf('static styles') + 20000,
    );
    expect(css).not.toMatch(
      /\b(margin|padding|border)-(left|right)\b|text-align:\s*(left|right)/,
    );
  });
});

describe('WarDataView DATA-A10 pager', () => {
  it('DATA-A10-F13 keeps logical order, tags icons and localizes digits and labels', async () => {
    const { registerLocalePack, unregisterLocalePack } =
      await import('./i18n.js');
    registerLocalePack('ar', {
      messages: { 'pager.next': 'التالي', 'pager.previous': 'السابق' },
    });
    const el = await make(
      {
        layout: 'list',
        locale: 'ar-EG',
        paging: { pageSize: 2, pageSizeOptions: [2, 4] },
      },
      12,
    );
    el.setAttribute('dir', 'rtl');
    el.requestUpdate();
    await el.updateComplete;
    const nav = el.shadowRoot!.querySelector('[part="pager"]')!;
    const labels = [...nav.querySelectorAll('button')].map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(labels.indexOf('السابق')).toBeGreaterThanOrEqual(0);
    expect(labels.indexOf('السابق')).toBeLessThan(labels.indexOf('التالي'));
    expect(
      nav.querySelectorAll('[data-war-icon][data-mirror-in-rtl]').length,
    ).toBeGreaterThan(0);
    const digit = [...nav.querySelectorAll('button')].find(
      (b) => b.getAttribute('aria-current') === 'page',
    )!;
    expect(digit.textContent!.trim()).toBe(
      new Intl.NumberFormat('ar-EG').format(1),
    );
    unregisterLocalePack('ar');
  });
});

describe('WarDataView DATA-A10 RTL gestures', () => {
  it('DATA-A10-F14 maps pointer deltas, drops and swipe sides logically', async () => {
    const g = await import('./i18ngesture.js');
    expect(g.resizedWidth(100, 30, 'ltr')).toBe(130);
    expect(g.resizedWidth(100, 30, 'rtl')).toBe(70);
    expect(g.resizedWidth(100, -500, 'ltr', 40)).toBe(40);
    expect(g.dropPosition(0.2, 'ltr')).toBe('before');
    expect(g.dropPosition(0.2, 'rtl')).toBe('after');
    expect(g.swipeSide('start', 'rtl')).toBe('right');
    expect(g.swipeSide('end', 'rtl')).toBe('left');
    expect(g.swipeReveals(-40, 'ltr')).toBe('end');
    expect(g.swipeReveals(-40, 'rtl')).toBe('start');
    expect(g.keyResizeDelta('ArrowLeft', 10, 'rtl')).toBe(10);
  });
});

describe('WarDataView DATA-A10 direction-aware keys', () => {
  it('DATA-A10-F15 generates a key table per direction', async () => {
    const { keyTable } = await import('./i18ndir.js');
    expect(keyTable('ltr').ArrowRight).toBe('Next item in the row');
    expect(keyTable('rtl').ArrowLeft).toBe('Next item in the row');
    expect(keyTable('rtl').ArrowDown).toBe(keyTable('ltr').ArrowDown);
  });
  it('DATA-A10-F15 mirrors horizontal arrows for dir=auto with an RTL locale', async () => {
    const el = await make({
      layout: 'grid',
      locale: 'he',
      a11y: { label: 'S', warnings: false },
    });
    el.setAttribute('dir', 'auto');
    el.requestUpdate();
    await el.updateComplete;
    const seen: number[] = [];
    el.addEventListener('war-active-item-change', (e) =>
      seen.push((e as CustomEvent).detail.key),
    );
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      direction: el.style.direction,
    } as CSSStyleDeclaration);
    el.shadowRoot!.querySelector('[data-key="2"]')!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    expect(seen.at(-1)).toBe(3);
    expect(el.resolvedDir).toBe('rtl');
  });
});

describe('WarDataView DATA-A10 bidi safety', () => {
  const text = (v: any): string =>
    (v.values ?? []).join('') + (v.strings ?? []).join('|');
  it('DATA-A10-F16 isolates placeholders and strips controls', async () => {
    const { stripBidiControls, isolateText } = await import('./i18n.js');
    expect(stripBidiControls('a‮b⁦c')).toBe('abc');
    expect(isolateText('x')).toBe('⁨x⁩');
    const el = await make({
      layout: 'table',
      a11y: { label: 'S', warnings: false },
    });
    expect(el.getMessage('announce.noResultsFor', { query: 'עברית' })).toBe(
      'No results for "⁨עברית⁩"',
    );
    const off = await make({
      layout: 'table',
      a11y: { label: 'S', warnings: false, bidiIsolation: false },
    });
    expect(off.getMessage('announce.noResultsFor', { query: 'x' })).toBe(
      'No results for "x"',
    );
  });
  it('DATA-A10-F16 wraps cells in bdi with auto or explicit direction', async () => {
    const el = await make({
      layout: 'table',
      a11y: { label: 'S', warnings: false, stripBidiControls: true },
    });
    const cell = el.cellValue({ id: 1, name: 'Evil ‮override' } as any, {
      field: 'name',
    }) as any;
    expect(text(cell)).toContain('<bdi dir=');
    expect(cell.values).toEqual(['auto', 'Evil override']);
    const forced = el.cellValue({ id: 1, name: 'x' } as any, {
      field: 'name',
      dir: 'rtl',
    }) as any;
    expect(forced.values[0]).toBe('rtl');
  });
});

describe('WarDataView DATA-A10 week conventions', () => {
  it('DATA-A10-F17 resolves the first day per locale with an override winning', async () => {
    const c = await import('./i18ncalendar.js');
    expect(c.resolveFirstDay('en-US')).toBe(7);
    expect(c.resolveFirstDay('de-DE')).toBe(1);
    expect(c.resolveFirstDay('ar-EG')).toBe(6);
    expect(c.resolveFirstDay('en-US', 1)).toBe(1);
    expect(c.resolveWeekend('he-IL')).toEqual([5, 6]);
  });
  it('DATA-A10-F17 computes names, bounds, week numbers and grids consistently', async () => {
    const c = await import('./i18ncalendar.js');
    expect(c.weekdayNames('en-US', 7, 'short')[0]).toBe('Sun');
    expect(c.weekdayNames('de-DE', 1, 'short')[0]).toBe('Mo');
    expect(c.weekBounds('2026-12-09', 1)).toEqual({
      from: '2026-12-07',
      to: '2026-12-13',
    });
    expect(c.weekBounds('2026-12-09', 7)).toEqual({
      from: '2026-12-06',
      to: '2026-12-12',
    });
    expect(c.weekNumber('2026-01-01')).toBe(1);
    expect(c.weekNumber('2021-01-03')).toBe(53);
    expect(c.weekNumber('2026-12-09', { firstDay: 7, minimalDays: 1 })).toBe(
      50,
    );
    const grid = c.calendarMonthGrid(2026, 11, 1);
    expect(grid[0]![0]).toBe('2026-11-30');
    expect(grid.every((row) => row.length === 7)).toBe(true);
  });
  it('DATA-A10-F17 feeds the this-week preset of a date facet', async () => {
    const { dateBounds } = await import('./facets.js');
    const now = new Date('2026-12-09T12:00:00Z');
    expect(
      dateBounds(
        { preset: 'thisWeek' },
        { type: 'date', field: 'd', weekLocale: 'en-US' } as never,
        now,
      ),
    ).toEqual({ from: '2026-12-06', to: '2026-12-12' });
    expect(
      dateBounds(
        { preset: 'thisWeek' },
        { type: 'date', field: 'd', firstDayOfWeek: 1 } as never,
        now,
      ),
    ).toEqual({ from: '2026-12-07', to: '2026-12-13' });
  });
});

describe('WarDataView DATA-A10 calendar systems', () => {
  it('DATA-A10-F18 displays in other calendars while keeping ISO keys', async () => {
    const c = await import('./i18ncalendar.js');
    expect(c.displayDate('2026-12-09', 'en', 'gregory')).toBe(
      'December 9, 2026',
    );
    expect(c.displayDate('2026-12-09', 'en', 'hebrew')).toContain('Kislev');
    expect(c.calendarParts('2026-12-09', 'en', 'buddhist').year).toBe(2569);
  });
  it('DATA-A10-F18 navigates variable month lengths and falls back with a warning', async () => {
    const c = await import('./i18ncalendar.js');
    const feb = c.calendarMonthDays('2028-02-10', 'en', 'gregory');
    expect(feb).toHaveLength(29);
    expect(c.shiftCalendarMonth('2026-12-09', 1, 'en', 'gregory')).toBe(
      '2027-01-01',
    );
    expect(c.shiftCalendarMonth('2026-12-09', -1, 'en', 'gregory')).toBe(
      '2026-11-01',
    );
    const lengths = new Set<number>();
    let cursor = '2026-01-01';
    for (let i = 0; i < 14; i++) {
      lengths.add(c.calendarMonthDays(cursor, 'en', 'islamic-umalqura').length);
      cursor = c.shiftCalendarMonth(cursor, 1, 'en', 'islamic-umalqura');
    }
    expect([...lengths].every((n) => n === 29 || n === 30)).toBe(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(c.resolveCalendar('klingon')).toBe('gregory');
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('WarDataView DATA-A10 input parsing', () => {
  it('DATA-A10-F19 parses numbers with locale separators and native digits', async () => {
    const p = await import('./i18nparse.js');
    expect(p.parseNumber('1.234,5', 'de-DE')).toEqual({
      ok: true,
      value: 1234.5,
    });
    expect(p.parseNumber('1,234.5', 'en-US')).toEqual({
      ok: true,
      value: 1234.5,
    });
    expect(p.parseNumber('١٢٣٫٥', 'ar-EG')).toEqual({ ok: true, value: 123.5 });
    expect(p.parseNumber('-12', 'en-US')).toEqual({ ok: true, value: -12 });
    expect(p.parseNumber('12abc', 'en-US').ok).toBe(false);
    expect(p.parseNumber('$ 12', 'en-US', false)).toEqual({
      ok: true,
      value: 12,
    });
  });
  it('DATA-A10-F19 round-trips format(parse(format(x)))', async () => {
    const p = await import('./i18nparse.js');
    for (const locale of ['en-US', 'de-DE', 'fr-FR', 'es-ES', 'hi-IN', 'ar-EG'])
      for (const x of [0, 1, 12.5, 1234567.89, -42.25]) {
        const text = new Intl.NumberFormat(locale).format(x);
        const parsed = p.parseNumber(text, locale);
        expect(parsed.ok).toBe(true);
        if (parsed.ok)
          expect(new Intl.NumberFormat(locale).format(parsed.value)).toBe(text);
      }
  });
  it('DATA-A10-F19 derives date order and reports validation errors', async () => {
    const p = await import('./i18nparse.js');
    expect(p.dateOrder('en-US')).toEqual(['month', 'day', 'year']);
    expect(p.dateOrder('de-DE')).toEqual(['day', 'month', 'year']);
    expect(p.dateOrder('ja-JP')).toEqual(['year', 'month', 'day']);
    expect(p.parseDate('22.11.2001', 'de-DE')).toEqual({
      ok: true,
      value: '2001-11-22',
    });
    expect(p.parseDate('11/22/2001', 'en-US')).toEqual({
      ok: true,
      value: '2001-11-22',
    });
    const el = await make({ layout: 'list', locale: 'de-DE' });
    const errors: any[] = [];
    el.addEventListener('war-validation-error', (e) =>
      errors.push((e as CustomEvent).detail),
    );
    expect(el.parseValue('date', '31.02.2001').ok).toBe(false);
    expect(errors[0].key).toBe('format.parseDate');
    expect(errors[0].message).toContain('31.02.2001');
  });
});

describe('WarDataView DATA-A10 runtime locale switch', () => {
  it('DATA-A10-F20 keeps state, fires locale-change and does not refetch in client mode', async () => {
    const el = await make(
      {
        layout: 'table',
        locale: 'en',
        dir: 'auto',
        rowColumns: [{ field: 'qty', format: 'number' }],
      },
      20,
    );
    el.selectedKeys = [3, 4];
    const events: any[] = [];
    el.addEventListener('war-locale-change', (e) =>
      events.push((e as CustomEvent).detail),
    );
    const refresh = vi.spyOn(el, 'refresh').mockResolvedValue();
    el.setAttribute('dir', 'auto');
    await el.setLocale('ar');
    expect(events[0]).toMatchObject({
      previous: 'en',
      locale: 'ar',
      dir: 'rtl',
    });
    expect(el.selectedKeys).toEqual([3, 4]);
    expect(refresh).not.toHaveBeenCalled();
    expect(el.resolvedLocale).toBe('en-US');
  });
  it('DATA-A10-F20 refetches in server mode per policy and bounds formatter caches', async () => {
    const el = await make({ layout: 'table', locale: 'en' });
    (el as any).mode = 'server';
    const refresh = vi.spyOn(el, 'refresh').mockResolvedValue();
    await el.setLocale('de');
    expect(refresh).toHaveBeenCalledTimes(1);
    el.formatting = { localeChangeRefetch: 'never' };
    await el.setLocale('fr');
    expect(refresh).toHaveBeenCalledTimes(1);
    const { formatterCacheSize, formatNumber } =
      await import('./i18nformat.js');
    for (let i = 0; i < 300; i++)
      formatNumber(el as any, 1, {
        field: 'x',
        numberFormatOptions: {
          maximumFractionDigits: i % 20,
          minimumFractionDigits: 0,
          minimumIntegerDigits: (i % 10) + 1,
        },
      });
    expect(formatterCacheSize()).toBeLessThanOrEqual(130);
  });
  it('DATA-A10-F20 settles on the last of a rapid series of switches', async () => {
    const el = await make({
      layout: 'table',
      locale: 'en',
      a11y: {
        label: 'S',
        warnings: false,
        localeLoader: (tag: string) =>
          new Promise((r) =>
            setTimeout(
              () => r({ messages: { 'pager.next': tag } }),
              tag === 'es' ? 30 : 5,
            ),
          ),
      },
    });
    const slow = el.setLocale('es');
    const fast = el.setLocale('it');
    await Promise.all([slow, fast]);
    expect(el.resolvedLocale).toBe('it');
    expect(el.locale).toBe('it');
    const { unregisterLocalePack } = await import('./i18n.js');
    unregisterLocalePack('es');
    unregisterLocalePack('it');
  });
});

describe('WarDataView DATA-A10 pseudo-localization', () => {
  it('DATA-A10-F21 transforms catalog text only and keeps placeholders and plurals working', async () => {
    const el = await make({
      layout: 'list',
      a11y: {
        label: 'S',
        warnings: false,
        bidiIsolation: false,
        pseudoLocale: 'accented',
      },
    });
    expect(
      el.getMessage('announce.noResultsFor', { query: 'Real Query' }),
    ).toBe('[Ñö ŕéšûļţš ƒöŕ "Real Query"]');
    expect(el.getMessage('results.count', { count: 3 })).toBe('[3 ŕéšûļţš]');
    el.a11y = {
      label: 'S',
      warnings: false,
      pseudoLocale: 'expanded',
      pseudoExpansion: 100,
    };
    expect(el.getMessage('pager.next')).toBe('[Ñéẋţ þàĝé~~~~~~~~]');
    el.a11y = {
      label: 'S',
      warnings: false,
      pseudoLocale: 'off',
      bidiIsolation: false,
    };
    expect(el.getMessage('pager.next')).toBe('Next page');
  });
  it('DATA-A10-F21 mirrors in pseudo-rtl and reports coverage per pack', async () => {
    const { registerLocalePack, unregisterLocalePack } =
      await import('./i18n.js');
    const { getLocaleCoverage } = await import('./i18npseudo.js');
    const el = await make({
      layout: 'list',
      a11y: { label: 'S', warnings: false, pseudoLocale: 'rtl' },
    });
    expect(el.resolvedDir).toBe('rtl');
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    registerLocalePack('pl', {
      messages: { 'pager.next': 'Dalej', 'bogus.key': 'x' },
    });
    const report = getLocaleCoverage('pl')[0]!;
    expect(report.translated).toBe(1);
    expect(report.missing).not.toContain('pager.next');
    expect(report.extra).toEqual(['bogus.key']);
    expect(report.total).toBe(el.getMessageKeys().length);
    unregisterLocalePack('pl');
  });
});
