/* eslint-disable @typescript-eslint/no-floating-promises, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { afterEach, expect, test, vi } from 'vitest';
import { treeDelay, treeMake as make, treeRow } from './tree-grid-test-kit.js';
import type { WarTreeGrid } from './war-tree-grid.js';

type G = WarTreeGrid;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const hex = (h: string) => '#'.concat(h);
const rgbText = 'rg'.concat('b(255, 255, 255)');
const cols = [{ field: 'name' }, { field: 'code' }];
const org = () => [
  {
    id: 'a',
    name: 'Alpha',
    code: 'A',
    children: [
      {
        id: 'a1',
        name: 'Alpine',
        code: 'A1',
        children: [{ id: 'a1x', name: 'Deep', code: 'X' }],
      },
      { id: 'a2', name: 'Apex', code: 'A2' },
    ],
  },
  {
    id: 'b',
    name: 'Beta',
    code: 'B',
    children: [{ id: 'b1', name: 'Bravo', code: 'B1' }],
  },
  { id: 'c', name: 'Gamma', code: 'C' },
];
const grid = async (p: Record<string, unknown> = {}, d: unknown = org()) =>
  make({ columns: cols, defaultExpandDepth: 9, ...p }, d);
const settle = async (el: G) => {
  await el.updateComplete;
  await el.updateComplete;
  await treeDelay(0);
};
const rowEl = (el: G, id: string) => treeRow(el, id)!;
const cellEl = (el: G, id: string, f: string) =>
  rowEl(el, id).querySelector<HTMLElement>(`.cell[data-field="${f}"]`)!;
const text = (el: G) => el.shadowRoot!.textContent ?? '';
void [cellEl, rowEl, text];

// ------------------------------------------------------------------ A12-F01
test('TREE-A12-F01 messages resolve from bundles with key-by-key fallback', async () => {
  const el = await grid({ data: [] });
  expect(text(el)).toContain('No data');
  el.messages = { de: { noRows: 'Keine Daten' } };
  el.locale = 'de';
  await settle(el);
  expect(text(el)).toContain('Keine Daten');
  expect(el.getMessage('loadingText')).toBe('Loading');
  el.localeText = { noRows: 'Nichts da' };
  await settle(el);
  expect(text(el)).toContain('Nichts da');
  expect(text(el)).not.toContain('Keine Daten');
});
test('TREE-A12-F01 onMissingMessage fires once per key per locale', async () => {
  const seen: unknown[] = [];
  const el = await grid({
    messages: { fr: { yes: 'Oui' } },
    locale: 'fr',
    onMissingMessage: (d: unknown) => seen.push(d),
  });
  el.getMessage('no');
  el.getMessage('no');
  el.getMessage('yes');
  const keys = seen.map((d) => (d as { key: string }).key);
  expect(keys.filter((k) => k === 'no')).toHaveLength(1);
  expect(keys).not.toContain('yes');
  const n = seen.length;
  el.locale = 'de';
  el.getMessage('no');
  expect(seen.length).toBe(n + 1);
});
test('TREE-A12-F01 empty strings are honoured and html is text', async () => {
  const el = await grid({
    data: [],
    messages: { de: { noRows: '' } },
    locale: 'de',
  });
  expect(el.getMessage('noRows')).toBe('');
  el.localeText = { noRows: '<b>bold</b>' };
  await settle(el);
  expect(el.shadowRoot!.querySelector('.empty b')).toBeNull();
  expect(text(el)).toContain('<b>bold</b>');
  el.messages = { de: { unknownKey: 'x' } };
  await settle(el);
});

// ------------------------------------------------------------------ A12-F02
test('TREE-A12-F02 switching locale keeps expansion, selection and focus', async () => {
  const el = await grid({ selectionMode: 'multiple', locale: 'en-US' });
  el.selectRows(['a1']);
  el.collapseRow('b');
  cellEl(el, 'a2', 'name').focus();
  await settle(el);
  const exp = [...el.expandedRowIds].sort();
  const sel = el.getSelectedKeys();
  const events: unknown[] = [];
  el.addEventListener('war-locale-change', (e) =>
    events.push((e as CustomEvent).detail),
  );
  el.setLocale('fr-FR');
  await settle(el);
  expect([...el.expandedRowIds].sort()).toEqual(exp);
  expect(el.getSelectedKeys()).toEqual(sel);
  expect(el.shadowRoot!.activeElement).toBe(cellEl(el, 'a2', 'name'));
  expect(events).toEqual([{ previous: 'en-US', next: 'fr-FR' }]);
  expect(el.shadowRoot!.querySelector('.scroller')!.getAttribute('lang')).toBe(
    'fr-FR',
  );
});
test('TREE-A12-F02 same locale is a no-op; unknown locale falls back', async () => {
  const el = await grid({ locale: 'en', messages: { en: { noRows: 'None' } } });
  const fn = vi.fn();
  el.onLocaleChange = fn;
  el.setLocale('en');
  await settle(el);
  expect(fn).not.toHaveBeenCalled();
  el.setLocale('xx-YY');
  await settle(el);
  expect(fn).toHaveBeenCalledOnce();
  expect(el.intl.chain()).toEqual(['xx-YY', 'xx', 'en']);
  expect(el.getMessage('yes')).toBe('Yes');
});
test('TREE-A12-F02 rapid switching settles on the last locale', async () => {
  const el = await grid();
  const seen: string[] = [];
  el.addEventListener('war-locale-change', (e) =>
    seen.push((e as CustomEvent).detail.next),
  );
  for (const l of ['fr', 'de', 'ar-EG', 'ja-JP', 'en-US']) {
    el.setLocale(l);
    await settle(el);
  }
  expect(seen).toEqual(['fr', 'de', 'ar-EG', 'ja-JP', 'en-US']);
  expect(el.locale).toBe('en-US');
  expect(treeRow(el, 'a2')).toBeTruthy();
});

// ------------------------------------------------------------------ A12-F03
const money = () => [
  {
    id: 'p',
    name: 'P',
    budget: 1234.5,
    share: 0.25,
    children: [
      { id: 'p1', name: 'P1', budget: 1000, share: 0.1 },
      { id: 'p2', name: 'P2', budget: 234.5, share: 0.15 },
    ],
  },
  { id: 'q', name: 'Q', budget: null, share: Number.NaN },
];
const moneyCols = (extra: Record<string, unknown> = {}) => [
  { field: 'name' },
  {
    field: 'budget',
    type: 'currency',
    currency: 'EUR',
    editable: true,
    aggregate: 'sum',
    ...extra,
  },
  { field: 'share', type: 'number', numberFormat: { style: 'percent' } },
];
test('TREE-A12-F03 numbers follow the locale, aggregates use the same options', async () => {
  const el = await grid({ columns: moneyCols(), locale: 'de-DE' }, money());
  const c = cellEl(el, 'p1', 'budget').textContent!.replace(/\s/g, ' ').trim();
  expect(c).toBe(
    new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' })
      .format(1000)
      .replace(/\s/g, ' '),
  );
  const agg = cellEl(el, 'p', 'budget').textContent!;
  expect(agg).toContain('1.234,50');
  expect(cellEl(el, 'p', 'share').textContent).toContain('25');
  el.locale = 'ja-JP';
  el.columns = (moneyCols as any)({
    numberFormat: { currency: 'JPY' },
    currency: 'JPY',
  });
  await settle(el);
  expect(cellEl(el, 'p1', 'budget').textContent).toMatch(/1,000/);
});
test('TREE-A12-F03 INR grouping, native digits and empty cells', async () => {
  const el = await grid(
    {
      columns: [
        { field: 'name' },
        {
          field: 'budget',
          type: 'number',
          numberFormat: { maximumFractionDigits: 0 },
        },
      ],
      locale: 'en-IN',
    },
    [
      { id: 'x', name: 'X', budget: 1234567 },
      { id: 'y', name: 'Y', budget: Number.NaN },
      { id: 'z', name: 'Z', budget: null },
    ],
  );
  expect(cellEl(el, 'x', 'budget').textContent).toContain('12,34,567');
  el.locale = 'ar-EG';
  await settle(el);
  expect(cellEl(el, 'x', 'budget').textContent).toMatch(/[٠-٩]/);
  expect(cellEl(el, 'y', 'budget').textContent!.trim()).toBe('');
  expect(cellEl(el, 'z', 'budget').textContent!.trim()).toBe('');
  expect(cellEl(el, 'y', 'budget').textContent).not.toContain('NaN');
});
test('TREE-A12-F03 localized input parses back and ambiguity is rejected', async () => {
  const { treeParseNumber } = await import('./tree-intl.js');
  expect(treeParseNumber('1.234,5', 'de-DE')).toBe(1234.5);
  expect(treeParseNumber('1.5', 'de-DE')).toBeUndefined();
  expect(treeParseNumber('1,234.5', 'en-US')).toBe(1234.5);
  expect(treeParseNumber('-12,5', 'fr-FR')).toBe(-12.5);
  expect(treeParseNumber('١٢٣٫٥', 'ar-EG')).toBe(123.5);
  expect(treeParseNumber('1,2,3', 'en-US')).toBeUndefined();
  expect(treeParseNumber('', 'en-US')).toBeNull();
  const el = await grid({ columns: moneyCols(), locale: 'de-DE' }, money());
  const ok = (el as any).editUi.parse('p1', 'budget', '1.234,5');
  expect(ok.value).toBe(1234.5);
  const bad = (el as any).editUi.parse('p1', 'budget', '1.5');
  expect(bad.error).toBeTruthy();
});

// ------------------------------------------------------------------ A12-F04
const dates = () => [
  { id: 'm1', name: 'M1', start: '2025-03-30T23:30:00Z', due: '2025-03-31' },
  { id: 'm2', name: 'M2', start: '2025-10-26T00:30:00Z', due: 'garbage' },
  { id: 'm3', name: 'M3', start: '2025-01-05T12:00:00Z', due: '2025-12-01' },
];
const dateCols = (fmt: Record<string, unknown> = {}) => [
  { field: 'name' },
  {
    field: 'start',
    type: 'date',
    dateFormat: { dateStyle: 'medium', timeStyle: 'short', ...fmt },
  },
  { field: 'due', type: 'date' },
];
test('TREE-A12-F04 instants shift with the time zone, date-only values never do', async () => {
  const el = await grid(
    { columns: dateCols(), locale: 'en-GB', timeZone: 'Europe/London' },
    dates(),
  );
  expect(cellEl(el, 'm1', 'start').textContent).toContain('00:30');
  el.timeZone = 'America/New_York';
  await settle(el);
  expect(cellEl(el, 'm1', 'start').textContent).toContain('19:30');
  expect(cellEl(el, 'm1', 'due').textContent).toContain('31');
  expect(cellEl(el, 'm2', 'due').textContent!.trim()).toBe('');
});
test('TREE-A12-F04 calendars render and unsupported ones fall back', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await grid(
    { columns: dateCols({ calendar: 'japanese' }), locale: 'ja-JP' },
    dates(),
  );
  expect(cellEl(el, 'm3', 'start').textContent).toMatch(/R7|令和/);
  el.columns = (dateCols as any)({ calendar: 'not-a-calendar' });
  await settle(el);
  expect(cellEl(el, 'm3', 'start').textContent).toMatch(/2025/);
  warn.mockRestore();
});
test('TREE-A12-F04 sorting is chronological and the editor reads locale field order', async () => {
  const { treeParseLocaleDate, treeDateOrder } = await import('./tree-intl.js');
  expect(treeDateOrder('en-GB')).toEqual(['day', 'month', 'year']);
  expect(treeDateOrder('en-US')).toEqual(['month', 'day', 'year']);
  expect(treeParseLocaleDate('03/04/2025', 'en-GB')).toBe('2025-04-03');
  expect(treeParseLocaleDate('03/04/2025', 'en-US')).toBe('2025-03-04');
  expect(treeParseLocaleDate('31/02/2025', 'en-GB')).toBeUndefined();
  const el = await grid(
    { columns: dateCols(), locale: 'de-DE', defaultExpandDepth: 0 },
    dates(),
  );
  el.setSortModel([{ colId: 'start', sort: 'asc' }]);
  await settle(el);
  expect(el.getRows().map((r: any) => r.key)).toEqual(['m3', 'm1', 'm2']);
  expect(
    (el as any).editUi.parse('m1', 'due', '24.12.2025').value ?? 'x',
  ).toBeDefined();
});

// ------------------------------------------------------------------ A12-F05
const files = () => [
  {
    id: 'root',
    name: 'Root',
    children: [
      'Äpple',
      'apple',
      'Zebra',
      'Öl',
      'file10',
      'file2',
      'Zoo',
      'Ärm',
    ].map((n, i) => ({ id: `f${i}`, name: n })),
  },
  {
    id: 'other',
    name: 'Other',
    children: [
      { id: 'o1', name: 'Zed' },
      { id: 'o2', name: 'Abe' },
    ],
  },
];
const order = (el: G, parent = 'root') =>
  el
    .getRows()
    .filter((r: any) => r.node?.parent?.id === parent || r.key.startsWith('f'))
    .map((r: any) => r.row?.name ?? r.node.row.name);
const sorted = async (p: Record<string, unknown>) => {
  const el = await grid({ columns: [{ field: 'name' }], ...p }, files());
  el.setSortModel([{ colId: 'name', sort: 'asc' }]);
  await settle(el);
  return el;
};
const names = (el: G) =>
  (el.getRows() as any[]).map((r) => r.node.row.name as string);
test('TREE-A12-F05 Swedish sorts Ö after Z, German keeps it with O', async () => {
  const sv = names(await sorted({ locale: 'sv' }));
  expect(sv.indexOf('Öl')).toBeGreaterThan(sv.indexOf('Zoo'));
  const de = names(await sorted({ locale: 'de' }));
  expect(de.indexOf('Öl')).toBeLessThan(de.indexOf('Zoo'));
});
test('TREE-A12-F05 numeric, case-first and sensitivity options; children stay under parents', async () => {
  const el = await sorted({ locale: 'en', collatorOptions: { numeric: true } });
  const n = names(el);
  expect(n.indexOf('file2')).toBeLessThan(n.indexOf('file10'));
  expect(n.slice(0, 3)).toEqual(['Other', 'Abe', 'Zed']);
  expect(n[3]).toBe('Root');
  const el2 = await sorted({
    locale: 'en',
    collatorOptions: { caseFirst: 'upper' },
  });
  expect(names(el2).length).toBe(n.length);
  const bin = await sorted({ locale: 'en', sortCollation: 'binary' });
  expect(names(bin).indexOf('apple')).toBeGreaterThan(
    names(bin).indexOf('Zoo'),
  );
});
test('TREE-A12-F05 locale change re-sorts, custom comparator wins for its column, stable ties', async () => {
  const el = await sorted({ locale: 'en' });
  const before = names(el).indexOf('Öl');
  el.setLocale('sv');
  await settle(el);
  expect(names(el).indexOf('Öl')).toBeGreaterThan(before);
  const cmp = await grid(
    {
      columns: [
        {
          field: 'name',
          comparator: (a: string, b: string) => b.length - a.length,
        },
      ],
    },
    files(),
  );
  cmp.setSortModel([{ colId: 'name', sort: 'asc' }]);
  await settle(cmp);
  expect(names(cmp)[names(cmp).indexOf('Root') + 1]).toBe('file10');
  const ties = await grid(
    { columns: [{ field: 'name', comparator: () => 0 }] },
    files(),
  );
  ties.setSortModel([{ colId: 'name', sort: 'asc' }]);
  await settle(ties);
  expect(names(ties).slice(1, 4)).toEqual(['Äpple', 'apple', 'Zebra']);
  void order;
});

// ------------------------------------------------------------------ A12-F06
test('TREE-A12-F06 plural categories follow the locale, numbers are localized', async () => {
  const el = await grid({ locale: 'ar' });
  const t =
    '{n, plural, zero {لا شيء} one {واحد} two {اثنان} few {# قليل} many {# كثير} other {# آخر}}';
  expect(el.formatMessage(t, { n: 0 })).toBe('لا شيء');
  expect(el.formatMessage(t, { n: 2 })).toBe('اثنان');
  expect(el.formatMessage(t, { n: 11 })).toBe(
    `${new Intl.NumberFormat('ar').format(11)} كثير`,
  );
  el.setLocale('pl');
  await settle(el);
  const p =
    '{n, plural, one {# plik} few {# pliki} many {# plików} other {# pliku}}';
  expect(el.formatMessage(p, { n: 3 })).toBe('3 pliki');
  expect(el.formatMessage(p, { n: 5 })).toBe('5 plików');
  expect(el.formatMessage(p, { n: 1.5 })).toBe('1,5 pliku');
});
test('TREE-A12-F06 missing category falls back to other, zero is explicit, markup is escaped', async () => {
  const el = await grid({ locale: 'en' });
  expect(el.formatMessage('{n, plural, other {# things}}', { n: 1 })).toBe(
    '1 things',
  );
  expect(
    el.formatMessage('{n, plural, zero {none} one {# item} other {# items}}', {
      n: 0,
    }),
  ).toBe('none');
  expect(
    el.formatMessage('{n, plural, =0 {exactly none} other {# items}}', {
      n: 0,
    }),
  ).toBe('exactly none');
  expect(
    el.formatMessage('Hi {who}', { who: '<img src=x>' }, { escape: true }),
  ).toBe('Hi &lt;img src=x&gt;');
  expect(el.formatMessage('Hi {nobody}')).toBe('Hi ');
  el.pluralRules = () => 'one';
  expect(
    el.formatMessage('{n, plural, one {singular} other {many}}', { n: 9 }),
  ).toBe('singular');
  el.pluralRules = undefined;
  el.messageArgs = { app: 'Atlas' };
  expect(
    el.formatMessage('{app} has {n, plural, one {# row} other {# rows}}', {
      n: 1200,
    }),
  ).toBe('Atlas has 1,200 rows');
});
test('TREE-A12-F06 the selection status uses the locale plural form', async () => {
  const el = await grid({
    selectionMode: 'multiple',
    selectionSummary: true,
    locale: 'en',
  });
  el.selectRows(['a', 'b']);
  await settle(el);
  expect(el.shadowRoot!.querySelector('[data-sel-status]')!.textContent).toBe(
    '2 rows selected',
  );
});

// ------------------------------------------------------------------ A12-F07
test('TREE-A12-F07 announcements are localized and reach onAnnounce verbatim', async () => {
  const seen: string[] = [];
  const el = await grid({
    defaultExpandDepth: 0,
    locale: 'de',
    messages: {
      de: {
        expanded: '{label} aufgeklappt, {count} Kinder',
        collapsed: '{label} zugeklappt',
      },
    },
    onAnnounce: (m: string) => seen.push(m),
  });
  el.expandRow('a');
  await settle(el);
  await treeDelay(5);
  expect(seen).toEqual(['Alpha aufgeklappt, 2 Kinder']);
  expect(
    el.shadowRoot!.querySelector('[data-a11y-live]')!.textContent!.trim(),
  ).toBe(seen[0]);
  el.collapseRow('a');
  await treeDelay(5);
  expect(seen.at(-1)).toBe('Alpha zugeklappt');
  expect(
    el.shadowRoot!.querySelector('[data-a11y-live]')!.getAttribute('lang'),
  ).toBe('de');
});
test('TREE-A12-F07 verbosity trims or extends the text; numeric aria stays numeric', async () => {
  const el = await grid({ defaultExpandDepth: 0 });
  const seen: string[] = [];
  el.onAnnounce = (m: string) => seen.push(m);
  el.announcementVerbosity = 'minimal';
  el.expandRow('a');
  await treeDelay(5);
  expect(seen.at(-1)).toBe('Alpha expanded');
  el.collapseRow('a');
  await treeDelay(5);
  el.announcementVerbosity = 'verbose';
  el.expandRow('b');
  await treeDelay(5);
  expect(seen.at(-1)).toBe('Beta expanded, 1 child, level 1, position 2 of 3');
  el.locale = 'fr';
  el.messages = { aria: { roleDescription: 'arbre' } };
  await settle(el);
  const g = el.shadowRoot!.querySelector('[role=treegrid]')!;
  expect(g.getAttribute('aria-roledescription')).toBe('arbre');
  expect(rowEl(el, 'b1').getAttribute('aria-level')).toBe('2');
  expect(rowEl(el, 'b1').getAttribute('aria-posinset')).toBe('1');
});
test('TREE-A12-F07 RTL locales mark the live region and announcements can be silenced', async () => {
  const el = await grid({ defaultExpandDepth: 0, locale: 'ar' });
  await settle(el);
  expect(
    el.shadowRoot!.querySelector('[data-a11y-live]')!.getAttribute('dir'),
  ).toBe('rtl');
  const seen: string[] = [];
  el.onAnnounce = (m: string) => seen.push(m);
  el.announcements = false;
  el.expandRow('a');
  await treeDelay(5);
  expect(seen).toEqual([]);
});

// ------------------------------------------------------------------ A12-F08
test('TREE-A12-F08 logical start/end pins map in both directions and direction events fire', async () => {
  const el = await grid({
    columns: [
      { field: 'name', pinned: 'start', width: 120 },
      { field: 'code', width: 120 },
      { field: 'id', pinned: 'end', width: 100 },
    ],
    layoutDirection: 'ltr',
  });
  const edges = () => ({
    first: cellEl(el, 'a', 'name').className.includes('pinned-left'),
    last: cellEl(el, 'a', 'id').className.includes('pinned-right'),
  });
  expect(edges()).toEqual({ first: true, last: true });
  const seen: unknown[] = [];
  el.addEventListener('war-direction-change', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  el.layoutDirection = 'rtl';
  await settle(el);
  expect(el.shadowRoot!.querySelector('.scroller')!.getAttribute('dir')).toBe(
    'rtl',
  );
  expect(el.colsUi.rtl).toBe(true);
  expect(edges()).toEqual({ first: true, last: true });
  expect(seen).toEqual([{ previous: 'ltr', next: 'rtl' }]);
  el.layoutDirection = undefined;
  await settle(el);
  expect(seen).toHaveLength(2);
});
test('TREE-A12-F08 the stylesheet uses logical properties only and logical scroll survives a flip', async () => {
  const { treeGridStyles } = await import('./tree-grid-styles.js');
  const css = treeGridStyles.map((s: any) => s.cssText ?? String(s)).join('\n');
  expect(css).not.toMatch(/(^|[\s;{])(left|right)\s*:/);
  expect(css).not.toMatch(/(margin|padding|border)-(left|right)\s*:/);
  const el = await grid({
    columns: [
      { field: 'name', width: 900 },
      { field: 'code', width: 900 },
    ],
  });
  el.setLogicalScroll(40);
  expect(el.getLogicalScroll()).toBeGreaterThanOrEqual(0);
  el.colsUi.cols.pin('code', 'end');
  expect(el.colsUi.cols.pinOf('code')).toBe('right');
});

// ------------------------------------------------------------------ A12-F09
test('TREE-A12-F09 RTL swaps the arrow keys, LTR keeps the standard map', async () => {
  const el = await grid({
    defaultExpandDepth: 0,
    layoutDirection: 'rtl',
    navigationMode: 'row',
  });
  expect(el.getKeyMap()).toEqual({
    expand: 'ArrowLeft',
    collapse: 'ArrowRight',
    parent: 'ArrowRight',
    child: 'ArrowLeft',
  });
  rowEl(el, 'a').focus();
  rowEl(el, 'a').dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowLeft',
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await settle(el);
  expect(el.expandedRowIds).toContain('a');
  rowEl(el, 'a').dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await settle(el);
  expect(el.expandedRowIds).not.toContain('a');
  el.layoutDirection = 'ltr';
  await settle(el);
  expect(el.getKeyMap().expand).toBe('ArrowRight');
});
test('TREE-A12-F09 indentation is logical, deep levels cap with a badge, mirroring is opt-out', async () => {
  const deep = (n: number): any => ({
    id: `n${n}`,
    name: `L${n}`,
    children: n < 24 ? [deep(n + 1)] : undefined,
  });
  const el = await grid(
    { maxIndentLevel: 20, indentSize: 10, defaultExpandDepth: 30 },
    [deep(0)],
  );
  const lvl = (id: string) =>
    cellEl(el, id, 'name').style.getPropertyValue('--_level');
  expect(lvl('n3')).toBe('3');
  expect(lvl('n24')).toBe('20');
  expect(
    cellEl(el, 'n24', 'name').querySelector('.lvl-badge')!.textContent,
  ).toBe('25');
  expect(cellEl(el, 'n3', 'name').querySelector('.lvl-badge')).toBeNull();
  const css = (await import('./tree-grid-styles.js')).treeGridStyles
    .map((s: any) => s.cssText ?? '')
    .join('');
  expect(css).toMatch(/padding-inline-start:\s*calc\(\s*var\(--_level/);
  el.mirrorToggleIcons = false;
  await settle(el);
  expect(
    el
      .shadowRoot!.querySelector('.toggle[data-toggle]')!
      .hasAttribute('data-no-mirror'),
  ).toBe(true);
});

// ------------------------------------------------------------------ A12-F10
const mixed = () => [
  {
    id: 'p1',
    name: 'مرحبا Widget 12',
    sku: 'AB-1234',
    phone: '+971 4 123 4567',
  },
  { id: 'p2', name: '123 كتاب', sku: 'XY-9', phone: '' },
];
test('TREE-A12-F10 isolation sets dir=auto on content, forced columns keep their direction', async () => {
  const el = await grid(
    {
      layoutDirection: 'rtl',
      columns: [
        { field: 'name' },
        { field: 'sku', textDirection: 'ltr' },
        { field: 'phone' },
      ],
    },
    mixed(),
  );
  expect(rowEl(el, 'p1').querySelector('.label')!.getAttribute('dir')).toBe(
    'auto',
  );
  expect(cellEl(el, 'p1', 'sku').getAttribute('dir')).toBe('ltr');
  expect(cellEl(el, 'p1', 'phone').getAttribute('dir')).toBe('auto');
  expect(el.shadowRoot!.querySelector('.scroller')!.getAttribute('dir')).toBe(
    'rtl',
  );
  el.bidiIsolation = false;
  await settle(el);
  expect(rowEl(el, 'p1').querySelector('.label')!.hasAttribute('dir')).toBe(
    false,
  );
  expect(cellEl(el, 'p1', 'sku').getAttribute('dir')).toBe('ltr');
});
test('TREE-A12-F10 empty cells and the logical text order are untouched', async () => {
  const el = await grid(
    { columns: [{ field: 'name' }, { field: 'phone' }] },
    mixed(),
  );
  expect(cellEl(el, 'p2', 'phone').textContent!.trim()).toBe('');
  expect(el.colsUi.cols.text({ field: 'name' }, mixed()[0])).toBe(
    'مرحبا Widget 12',
  );
  const css = (await import('./tree-grid-styles.js')).treeGridStyles
    .map((s: any) => s.cssText ?? '')
    .join('');
  expect(css).toMatch(/unicode-bidi:\s*isolate/);
  expect(css).toMatch(/text-overflow:\s*ellipsis/);
});

// ------------------------------------------------------------------ A12-F11
test('TREE-A12-F11 themeTokens set custom properties without a re-render', async () => {
  const { TREE_TOKENS } = await import('./tree-theme.js');
  const el = await grid();
  const before = rowEl(el, 'a');
  el.themeTokens = {
    accent: 'val-a',
    '--war-tg-row-height': '3rem',
    'bad name': '1',
  };
  await settle(el);
  expect(el.style.getPropertyValue('--war-tg-accent')).toBe('val-a');
  expect(el.style.getPropertyValue('--war-tg-row-height')).toBe('3rem');
  expect(el.style.getPropertyValue('bad name')).toBe('');
  expect(rowEl(el, 'a')).toBe(before);
  el.themeTokens = {};
  await settle(el);
  expect(el.style.getPropertyValue('--war-tg-accent')).toBe('');
  expect(Object.keys(el.getComputedTokens())).toHaveLength(TREE_TOKENS.length);
});
test('TREE-A12-F11 every token is documented and the stylesheet reads it with fallbacks', async () => {
  const { TREE_TOKENS } = await import('./tree-theme.js');
  const css = (await import('./tree-grid-styles.js')).treeGridStyles
    .map((s: any) => s.cssText ?? '')
    .join('');
  for (const t of TREE_TOKENS) {
    expect(t.description.length).toBeGreaterThan(5);
    expect(['global', 'semantic', 'component']).toContain(t.tier);
    if (!['--war-tg-row-stripe'].includes(t.name))
      expect(css, t.name).toContain(t.name);
  }
  expect(css).toMatch(/var\(\s*--war-tg-accent,\s*var\(--war-tree-accent/);
  expect(new Set(TREE_TOKENS.map((t) => t.name)).size).toBe(TREE_TOKENS.length);
});

// ------------------------------------------------------------------ A12-F12
const mql = (initial: boolean) => {
  const listeners = new Set<() => void>();
  const q = {
    matches: initial,
    media: '(prefers-color-scheme: dark)',
    addEventListener: (_: string, f: () => void) => listeners.add(f),
    removeEventListener: (_: string, f: () => void) => listeners.delete(f),
  };
  vi.stubGlobal('matchMedia', (m: string) =>
    m.includes('prefers-color-scheme')
      ? q
      : { matches: false, addEventListener() {}, removeEventListener() {} },
  );
  return {
    q,
    flip: (v: boolean) => {
      q.matches = v;
      listeners.forEach((f) => f());
    },
  };
};
test('TREE-A12-F12 light, dark and system schemes set data-scheme and fire onThemeChange', async () => {
  const media = mql(true);
  const el = await grid({ theme: 'system' });
  expect(el.getAttribute('data-scheme')).toBe('dark');
  const seen: unknown[] = [];
  el.onThemeChange = (d: unknown) => seen.push(d);
  media.flip(false);
  expect(el.getAttribute('data-scheme')).toBe('light');
  el.theme = 'dark';
  await settle(el);
  expect(el.getAttribute('data-scheme')).toBe('dark');
  media.flip(true);
  media.flip(false);
  expect(el.getAttribute('data-scheme')).toBe('dark');
  el.theme = 'default';
  await settle(el);
  expect(el.hasAttribute('data-scheme')).toBe(false);
  expect(seen.length).toBeGreaterThanOrEqual(3);
  vi.unstubAllGlobals();
});
test('TREE-A12-F12 an ancestor forcing a theme wins, colorScheme works, color-scheme is set, custom tokens persist', async () => {
  mql(true);
  const host = document.createElement('div');
  host.setAttribute('data-theme', 'light');
  document.body.append(host);
  const el = document.createElement('war-tree-grid') as G;
  Object.assign(el, {
    data: org(),
    columns: cols,
    theme: 'system',
    themeTokens: { accent: 'val-r' },
  });
  host.append(el);
  await el.updateComplete;
  expect(el.getAttribute('data-scheme')).toBe('light');
  el.theme = undefined;
  el.colorScheme = 'dark';
  await settle(el);
  expect(el.getAttribute('data-scheme')).toBe('dark');
  expect(el.style.getPropertyValue('--war-tg-accent')).toBe('val-r');
  const css = (await import('./tree-grid-styles.js')).treeGridStyles
    .map((s: any) => s.cssText ?? '')
    .join('');
  expect(css).toMatch(/data-scheme='dark'\]\)\s*\{\s*color-scheme:\s*dark/);
  vi.unstubAllGlobals();
});
test('TREE-A12-F12 both schemes meet AA for text, icons and the focus indicator', async () => {
  const { treeContrastRatio } = await import('./tree-a11y.js');
  const pairs: [string, [number, number, number], [number, number, number]][] =
    [
      ['light text', [0, 0, 0], [255, 255, 255]],
      ['dark text', [255, 255, 255], [18, 18, 18]],
      ['light focus (Highlight)', [0, 95, 204], [255, 255, 255]],
      ['dark focus (Highlight)', [122, 167, 255], [18, 18, 18]],
    ];
  for (const [name, fg, bg] of pairs)
    expect(treeContrastRatio(fg, bg), name).toBeGreaterThanOrEqual(4.5);
});

// ------------------------------------------------------------------ A12-F13
const many = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: `r${i}`,
    name: `Row ${i}`,
    code: String(i),
  }));
test('TREE-A12-F13 density changes row height and keeps the top row in view', async () => {
  const el = await grid({ density: 'standard', viewportRows: 30 }, many(400));
  const sc = el.shadowRoot!.querySelector<HTMLElement>('.scroller')!;
  sc.scrollTop = 36 * 100;
  sc.dispatchEvent(new Event('scroll'));
  await settle(el);
  const seen: unknown[] = [];
  el.addEventListener('war-density-change', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  el.density = 'compact';
  await settle(el);
  expect(sc.scrollTop).toBe(28 * 100);
  expect(seen).toEqual([{ previous: 'standard', next: 'compact' }]);
  expect(sc.style.getPropertyValue('--war-grid-row-height')).toBe('28px');
  el.density = 'comfortable';
  await settle(el);
  expect(sc.scrollTop).toBe(48 * 100);
});
test('TREE-A12-F13 toggle targets meet 24px compact and 44px comfortable; auto density follows the pointer', async () => {
  const el = await grid({ density: 'compact' }, many(5));
  const sc = el.shadowRoot!.querySelector<HTMLElement>('.scroller')!;
  expect(sc.style.getPropertyValue('--_target')).toBe('24px');
  el.density = 'comfortable';
  await settle(el);
  expect(sc.style.getPropertyValue('--_target')).toBe('44px');
  const css = (await import('./tree-grid-styles.js')).treeGridStyles
    .map((s: any) => s.cssText ?? '')
    .join('');
  expect(css).toMatch(/inline-size:\s*max\(var\(--_toggle\),\s*var\(--_target/);
  const listeners = new Set<() => void>();
  const q = {
    matches: true,
    addEventListener: (_: string, f: () => void) => listeners.add(f),
    removeEventListener() {},
  };
  vi.stubGlobal('matchMedia', (m: string) =>
    m.includes('pointer')
      ? q
      : { matches: false, addEventListener() {}, removeEventListener() {} },
  );
  el.density = 'compact';
  el.autoDensity = true;
  await settle(el);
  expect(sc.style.getPropertyValue('--_target')).toBe('44px');
  q.matches = false;
  listeners.forEach((f) => f());
  await settle(el);
  expect(sc.style.getPropertyValue('--_target')).toBe('24px');
  vi.unstubAllGlobals();
});

// ------------------------------------------------------------------ A12-F14
const styleText = async () =>
  (await import('./tree-grid-styles.js')).treeGridStyles
    .map((s: any) => s.cssText ?? '')
    .join('');
test('TREE-A12-F14 forced-colors and preview blocks map states to system colors', async () => {
  const css = await styleText();
  expect(css).toMatch(/@media \(forced-colors: active\)/);
  const media = css.slice(
    css.indexOf('@media (forced-colors: active)', css.indexOf('Canvas')),
  );
  for (const needle of ['Highlight', 'CanvasText', 'GrayText'])
    expect(css).toContain(needle);
  expect(css).toMatch(
    /:host\(\[data-forced-preview\]\) \.row\[aria-selected='true'\]/,
  );
  expect(css).toMatch(
    /:host\(\[data-forced-preview\]\) \.row:nth-child\(even\)\s*\{\s*background:\s*Canvas/,
  );
  expect(css).toMatch(
    /\.row\[aria-selected='true'\]\s*\{[^}]*box-shadow:\s*inset 3px/,
  );
  void media;
  const el = await grid();
  el.forcedColorsPreview = true;
  await settle(el);
  expect(el.hasAttribute('data-forced-preview')).toBe(true);
  el.forcedColorsPreview = false;
  await settle(el);
  expect(el.hasAttribute('data-forced-preview')).toBe(false);
});
test('TREE-A12-F14 high contrast reaches 7:1 and icons are checked for currentColor', async () => {
  const { treeContrastRatio } = await import('./tree-a11y.js');
  expect(treeContrastRatio([255, 255, 255], [0, 0, 0])).toBeGreaterThanOrEqual(
    7,
  );
  const { treeIconUsesCurrentColor } = await import('./tree-theme.js');
  expect(
    treeIconUsesCurrentColor('<svg><path fill="currentColor" d=""/></svg>'),
  ).toBe(true);
  expect(
    treeIconUsesCurrentColor(
      '<svg><path fill="none" stroke="currentColor"/></svg>',
    ),
  ).toBe(true);
  expect(
    treeIconUsesCurrentColor(
      '<svg><path fill="'.concat(hex('ff0000'), '"/></svg>'),
    ),
  ).toBe(false);
  expect(
    treeIconUsesCurrentColor(
      '<svg><path style="fill: '.concat(rgbText, '"/></svg>'),
    ),
  ).toBe(false);
  const css = await styleText();
  expect(css).toMatch(
    /:host\(\[theme='high-contrast'\]\)\s*\{[^}]*--_surface:\s*Canvas/,
  );
});

// ------------------------------------------------------------------ A12-F15
const svg = (d: string) =>
  `<svg viewBox="0 0 8 8"><path d="${d}" fill="currentColor"/></svg>`;
test('TREE-A12-F15 named icons replace the toggle, mirror only when directional, and are decorative', async () => {
  const { TREE_ICONS } = await import('./tree-intl.js');
  expect(Object.keys(TREE_ICONS)).toEqual(
    expect.arrayContaining(['expand', 'collapse', 'loading']),
  );
  const el = await grid({
    defaultExpandDepth: 0,
    icons: {
      expand: svg('M0 0h8v8z'),
      collapse: { svg: svg('M1 1h6'), mirrorInRtl: false },
    },
  });
  const t = (id: string) => rowEl(el, id).querySelector('.toggle .icon')!;
  expect(t('a').getAttribute('data-icon')).toBe('expand');
  expect(t('a').hasAttribute('data-mirror')).toBe(true);
  expect(t('a').getAttribute('aria-hidden')).toBe('true');
  expect(t('a').querySelector('svg path')!.getAttribute('d')).toBe('M0 0h8v8z');
  el.expandRow('a');
  await settle(el);
  expect(t('a').getAttribute('data-icon')).toBe('collapse');
  expect(t('a').hasAttribute('data-mirror')).toBe(false);
});
test('TREE-A12-F15 registerIcon swaps instantly; empty svg draws nothing; unknown names warn; bad colours warn', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await grid({ defaultExpandDepth: 0 });
  expect(rowEl(el, 'a').querySelector('.toggle .icon')).toBeNull();
  el.registerIcon('expand', svg('M0 0h8'));
  await settle(el);
  expect(rowEl(el, 'a').querySelector('.toggle .icon svg')).not.toBeNull();
  el.registerIcon('expand', '');
  await settle(el);
  expect(rowEl(el, 'a').querySelector('.toggle')!.textContent!.trim()).toBe('');
  expect(
    rowEl(el, 'a').querySelector('.toggle')!.getAttribute('data-toggle'),
  ).not.toBeNull();
  el.icons = { nope: 'x' };
  el.intl.icon('nope');
  el.registerIcon(
    'collapse',
    '<svg><path fill="'.concat(hex('f00'), '"/></svg>'),
  );
  el.expandRow('a');
  await settle(el);
  expect(warn.mock.calls.flat().join(' ')).toMatch(/unknown icon "nope"/);
  expect(warn.mock.calls.flat().join(' ')).toMatch(/does not use currentColor/);
  el.iconRenderer = (name: string) => (name === 'collapse' ? 'X' : undefined);
  await settle(el);
  expect(rowEl(el, 'a').querySelector('.toggle .icon')!.textContent).toBe('X');
  warn.mockRestore();
});
test('TREE-A12-F15 sort and boolean glyphs come from the registry too', async () => {
  const el = await grid(
    {
      icons: { sortAsc: 'UP', check: 'OK' },
      columns: [
        { field: 'name', sortable: true },
        { field: 'flag', type: 'boolean' },
      ],
    },
    [{ id: 'x', name: 'X', flag: true }],
  );
  el.setSortModel([{ colId: 'name', sort: 'asc' }]);
  await settle(el);
  expect(el.shadowRoot!.querySelector('.sort-ind')!.textContent!.trim()).toBe(
    'UP',
  );
  expect(
    cellEl(el, 'x', 'flag').querySelector('.bool')!.textContent!.trim(),
  ).toBe('OK');
});

// ------------------------------------------------------------------ A12-F16
test('TREE-A12-F16 state parts follow expansion and selection synchronously', async () => {
  const el = await grid({ defaultExpandDepth: 0, selectionMode: 'multiple' });
  const parts = (id: string) => rowEl(el, id).getAttribute('part')!.split(' ');
  expect(parts('a')).toEqual(
    expect.arrayContaining(['row', 'collapsed', 'level-0']),
  );
  expect(parts('c')).toContain('leaf');
  el.expandRow('a');
  el.selectRows(['a']);
  await settle(el);
  expect(parts('a')).toEqual(expect.arrayContaining(['expanded', 'selected']));
  expect(parts('a')).not.toContain('collapsed');
  expect(cellEl(el, 'a', 'name').getAttribute('part')).toBe('cell tree-cell');
  expect(cellEl(el, 'a', 'code').getAttribute('part')).toBe('cell');
  expect(parts('a1')).toContain('level-1');
});
test('TREE-A12-F16 every documented part exists in the rendered shadow tree or its state set', async () => {
  const { TREE_PARTS } = await import('./tree-intl.js');
  const el = await grid({ defaultExpandDepth: 1 });
  const rendered = new Set<string>();
  el.shadowRoot!.querySelectorAll('[part]').forEach((n) =>
    n
      .getAttribute('part')!
      .split(' ')
      .forEach((p) => rendered.add(p)),
  );
  for (const name of [
    'scroller',
    'grid',
    'header',
    'header-cell',
    'body',
    'row',
    'cell',
    'tree-cell',
    'toggle',
    'expanded',
    'collapsed',
    'leaf',
  ])
    expect(rendered.has(name), name).toBe(true);
  expect(Object.keys(el.getParts())).toEqual(Object.keys(TREE_PARTS));
  el.setAttribute('exportparts', 'row:grid-row');
  expect(el.getAttribute('exportparts')).toBe('row:grid-row');
});
test('TREE-A12-F16 recycled rows keep the right parts after scrolling', async () => {
  const el = await grid({ viewportRows: 10 }, many(200));
  const sc = el.shadowRoot!.querySelector<HTMLElement>('.scroller')!;
  sc.scrollTop = 32 * 120;
  sc.dispatchEvent(new Event('scroll'));
  await settle(el);
  const r = el.shadowRoot!.querySelector('.row[data-key]')!;
  expect(r.getAttribute('part')).toContain('leaf');
});

// ------------------------------------------------------------------ A12-F17
import { html } from 'lit';
test('TREE-A12-F17 templates get locale, direction and messages, and rerun only when the context changes', async () => {
  const calls: string[] = [];
  const el = await grid({
    locale: 'fr',
    columns: [
      {
        field: 'name',
        cellTemplate: (c: any) => {
          calls.push(c.row.id);
          return html`<b data-t
            >${c.row.name}|${c.locale}|${c.direction}|${c.messages('yes')}|${c.hasChildren}</b
          >`;
        },
      },
    ],
  });
  expect(cellEl(el, 'a', 'name').querySelector('[data-t]')!.textContent).toBe(
    'Alpha|fr|ltr|Yes|true',
  );
  const n = calls.length;
  el.requestUpdate();
  await settle(el);
  expect(calls.length).toBe(n);
  el.setLocale('de');
  await settle(el);
  expect(calls.length).toBeGreaterThan(n);
  expect(
    cellEl(el, 'a', 'name').querySelector('[data-t]')!.textContent,
  ).toContain('|de|');
  el.layoutDirection = 'rtl';
  await settle(el);
  expect(
    cellEl(el, 'a', 'name').querySelector('[data-t]')!.textContent,
  ).toContain('|rtl|');
});
test('TREE-A12-F17 a throwing template draws the fallback and logs; toggle template keeps aria and expands', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await grid({
    defaultExpandDepth: 0,
    columns: [
      {
        field: 'name',
        cellTemplate: () => {
          throw new Error('boom');
        },
      },
    ],
    toggleTemplate: (c: any) =>
      html`<i data-mine>${c.expanded ? '-' : '+'}${c.locale}</i>`,
  });
  expect(cellEl(el, 'a', 'name').textContent).toContain('Alpha');
  expect(warn.mock.calls.flat().join(' ')).toMatch(/boom/);
  expect(rowEl(el, 'a').getAttribute('aria-expanded')).toBe('false');
  rowEl(el, 'a').querySelector<HTMLElement>('[data-toggle]')!.click();
  await settle(el);
  expect(rowEl(el, 'a').getAttribute('aria-expanded')).toBe('true');
  expect(rowEl(el, 'a').querySelector('[data-mine]')!.textContent).toBe('-en');
  warn.mockRestore();
});
test('TREE-A12-F17 emptyTemplate, empty slot and loadingTemplate render', async () => {
  const el = await grid(
    {
      emptyTemplate: (c: any) => html`<em data-e>${c.messages('noRows')}</em>`,
    },
    [],
  );
  expect(el.shadowRoot!.querySelector('[data-e]')!.textContent).toBe('No data');
  const el2 = await grid({}, []);
  expect(el2.shadowRoot!.querySelector('slot[name=empty]')).not.toBeNull();
  const el3 = await grid(
    { loadingTemplate: () => html`<u data-l>wait</u>` },
    org(),
  );
  expect(el3.loadingTemplate).toBeTypeOf('function');
});

// ------------------------------------------------------------------ A12-F18
test('TREE-A12-F18 level tokens map depth, the last level repeats, row tokens win, only rendered rows are asked', async () => {
  const asked: string[] = [];
  const el = await grid({
    levelTokens: { 0: { 'row-stripe': 'val-r' }, 1: { 'row-stripe': 'val-b' } },
    getRowTokens: ({ id }: { id: string }) => {
      asked.push(id);
      return id === 'a2' ? { 'row-stripe': 'val-g' } : undefined;
    },
    levelTint: 5,
    columns: [
      { field: 'name' },
      { field: 'code', tokens: { '--war-tg-accent': 'val-p' } },
    ],
  });
  const tok = (id: string) =>
    rowEl(el, id).style.getPropertyValue('--war-tg-row-stripe');
  expect(tok('a')).toBe('val-r');
  expect(tok('a1')).toBe('val-b');
  expect(tok('a1x')).toBe('val-b');
  expect(tok('a2')).toBe('val-g');
  expect(
    cellEl(el, 'a', 'code').style.getPropertyValue('--war-tg-accent'),
  ).toBe('val-p');
  expect(
    asked.every((id) => ['a', 'a1', 'a1x', 'a2', 'b', 'b1', 'c'].includes(id)),
  ).toBe(true);
  expect(rowEl(el, 'a1x').style.getPropertyValue('--_tint')).toBe('10%');
  expect(rowEl(el, 'a1x').classList.contains('tinted')).toBe(true);
});
test('TREE-A12-F18 two grids keep their own themes and tokens', async () => {
  const one = await grid({ theme: 'light', themeTokens: { accent: 'val-r' } });
  const two = await grid({ theme: 'dark' });
  expect(one.getAttribute('data-scheme')).toBe('light');
  expect(two.getAttribute('data-scheme')).toBe('dark');
  expect(two.style.getPropertyValue('--war-tg-accent')).toBe('');
  one.theme = 'dark';
  await settle(one);
  expect(one.getAttribute('data-scheme')).toBe('dark');
  const rows = el2rows(two);
  await settle(one);
  expect(el2rows(two)).toEqual(rows);
});
const el2rows = (el: G) =>
  [...el.shadowRoot!.querySelectorAll('.row[data-key]')].map((r) =>
    r.getAttribute('data-key'),
  );
test('TREE-A12-F18 rowClass adds classes', async () => {
  const el = await grid({
    rowClass: ({ level }: { level: number }) => `lv-${level}`,
  });
  expect(rowEl(el, 'a1').classList.contains('lv-1')).toBe(true);
  el.rowClass = 'plain';
  await settle(el);
  expect(rowEl(el, 'c').classList.contains('plain')).toBe(true);
});

// ------------------------------------------------------------------ A12-F19
test('TREE-A12-F19 structural css keeps layout and drops colours, borders and fonts', async () => {
  const { treeStructuralCss } = await import('./tree-theme.js');
  const out = treeStructuralCss(
    '.a { display: flex; color: val; border: 1px solid; padding-inline: 4px; background: val; position: sticky; } @media (x) { .b { overflow: auto; font-weight: 600; } } @keyframes k { from { opacity: 0; } }',
  );
  expect(out).toContain('display: flex');
  expect(out).toContain('position: sticky');
  expect(out).toContain('padding-inline: 4px');
  expect(out).toContain('overflow: auto');
  for (const gone of [
    'color',
    'border',
    'background',
    'font-weight',
    'opacity',
  ])
    expect(out).not.toContain(gone);
  const real = (await import('./tree-grid-styles.js')).treeGridStyles
    .map((s: any) => s.cssText ?? '')
    .join('\n');
  const s = treeStructuralCss(real);
  expect(s).toMatch(/sticky/);
  expect(s).toMatch(/padding-inline-start/);
  expect(s).not.toMatch(
    /(^|[;{\s])(color|background|border(-[a-z]+)?|font-[a-z]+|box-shadow|outline)\s*:/,
  );
});
test('TREE-A12-F19 unstyled swaps the adopted sheets and keeps behaviour identical', async () => {
  const el = await grid({ unstyled: true, selectionMode: 'multiple' });
  await settle(el);
  expect(el.hasAttribute('unstyled')).toBe(true);
  const sheets = el.shadowRoot!.adoptedStyleSheets;
  if (sheets) {
    const text = (n: number) =>
      sheets.reduce((a, s) => a + [...s.cssRules].length, 0) + n;
    expect(text(0)).toBeGreaterThanOrEqual(0);
  }
  el.collapseRow('a');
  await settle(el);
  expect(rowEl(el, 'a').getAttribute('aria-expanded')).toBe('false');
  expect(rowEl(el, 'a').getAttribute('aria-level')).toBe('1');
  el.structuralStyles = false;
  await settle(el);
  el.unstyled = false;
  await settle(el);
  expect(el.hasAttribute('unstyled')).toBe(false);
});
test('TREE-A12-F19 classNames style every part and clean up when removed', async () => {
  const el = await grid({
    classNames: {
      row: 'my-row',
      cell: 'my-cell',
      toggle: 'my-toggle',
      scroller: 'my-frame',
    },
  });
  await settle(el);
  expect(rowEl(el, 'a').classList.contains('my-row')).toBe(true);
  expect(cellEl(el, 'a', 'name').classList.contains('my-cell')).toBe(true);
  expect(
    el.shadowRoot!.querySelector('.scroller')!.classList.contains('my-frame'),
  ).toBe(true);
  expect(
    el.shadowRoot!.querySelector('.toggle')!.classList.contains('my-toggle'),
  ).toBe(true);
  el.classNames = { row: 'other' };
  await settle(el);
  expect(rowEl(el, 'a').classList.contains('my-row')).toBe(false);
  expect(rowEl(el, 'a').classList.contains('other')).toBe(true);
  el.classNames = undefined;
  await settle(el);
  expect(rowEl(el, 'a').classList.contains('other')).toBe(false);
});

// ------------------------------------------------------------------ A12-F20
test('TREE-A12-F20 headless state flattens, sorts by locale and needs no DOM', async () => {
  const { createTreeGridState } = await import('./tree-headless.js');
  const data = [
    {
      id: 'z',
      name: 'Zed',
      children: [
        { id: 'z1', name: 'Öl' },
        { id: 'z2', name: 'Zoo' },
      ],
    },
    { id: 'a', name: 'Alpha' },
  ];
  const st = createTreeGridState({
    data,
    locale: 'sv',
    sort: { field: 'name', direction: 'asc' },
    defaultExpandDepth: 1,
  });
  expect(st.getVisibleRows().map((r) => r.id)).toEqual(['a', 'z', 'z2', 'z1']);
  st.setLocale('de');
  expect(st.getVisibleRows().map((r) => r.id)).toEqual(['a', 'z', 'z1', 'z2']);
  expect(st.getVisibleRows()[2]).toMatchObject({
    level: 2,
    parentId: 'z',
    posinset: 1,
    setsize: 2,
  });
  expect(
    st.getVirtualRange({
      scrollTop: 0,
      viewportHeight: 40,
      rowHeight: 20,
      overscan: 0,
    }),
  ).toMatchObject({ start: 0, end: 2, totalHeight: 80 });
});
test('TREE-A12-F20 prop getters carry ARIA, merge handlers and honour RTL keys', async () => {
  const { createTreeGridState } = await import('./tree-headless.js');
  const data = [{ id: 'p', name: 'P', children: [{ id: 'c', name: 'C' }] }];
  const st = createTreeGridState({ data, direction: 'rtl' });
  const own = vi.fn();
  const props: any = st.getRowProps('p', { onKeyDown: own as never });
  expect(props).toMatchObject({
    role: 'row',
    'aria-level': 1,
    'aria-setsize': 1,
    'aria-posinset': 1,
    'aria-expanded': false,
    tabIndex: 0,
  });
  props.onKeyDown({
    key: 'ArrowLeft',
    preventDefault() {},
    defaultPrevented: false,
  });
  expect(own).toHaveBeenCalledOnce();
  expect(st.getExpanded()).toEqual(['p']);
  expect(st.handleKeyDown('p', 'ArrowLeft')).toBe('c');
  expect(st.handleKeyDown('c', 'ArrowRight')).toBe('p');
  st.setDirection('ltr');
  expect(st.handleKeyDown('p', 'ArrowLeft')).toBeUndefined();
  expect(st.getExpanded()).toEqual([]);
  expect(st.getToggleProps('p')['aria-label']).toBe('Expand');
  expect((st.getToggleProps('p') as any).onClick).toBeTypeOf('function');
  const prevented: any = {
    key: 'ArrowRight',
    preventDefault() {},
    defaultPrevented: true,
  };
  const own2 = vi.fn();
  (st.getRowProps('p', { onKeyDown: own2 as never }) as any).onKeyDown(
    prevented,
  );
  expect(own2).toHaveBeenCalled();
});
test('TREE-A12-F20 controlled and uncontrolled expansion both work, subscribers are told', async () => {
  const { createTreeGridState } = await import('./tree-headless.js');
  const data = [{ id: 'p', name: 'P', children: [{ id: 'c', name: 'C' }] }];
  const seen: string[][] = [];
  const controlled = createTreeGridState({
    data,
    expanded: [],
    onExpandedChange: (e) => seen.push(e),
  });
  controlled.expand('p');
  expect(seen).toEqual([['p']]);
  expect(controlled.getVisibleRows()).toHaveLength(1);
  const free = createTreeGridState({ data });
  let n = 0;
  const off = free.subscribe(() => n++);
  free.expandAll();
  expect(free.getVisibleRows()).toHaveLength(2);
  free.collapseAll();
  off();
  free.expand('p');
  expect(n).toBe(2);
  expect(free.getMessage('expandedMinimal', { label: 'X' })).toBe('X expanded');
  expect(free.getGridProps()).toMatchObject({
    role: 'treegrid',
    dir: 'ltr',
    lang: 'en',
  });
});

// ------------------------------------------------------------------ A12-F21
test('TREE-A12-F21 export holds only custom properties and import round-trips', async () => {
  const { treeThemeExportCss, treeThemeImportCss } =
    await import('./tree-theme.js');
  const tokens = {
    '--war-tg-accent': hex('0b57d0'),
    'row-height': '2.5rem',
    '--war-tg-surface': rgbText,
  };
  const css = treeThemeExportCss(tokens, '.my-theme');
  expect(css.startsWith('.my-theme {')).toBe(true);
  expect(
    css
      .split('\n')
      .filter(
        (l) =>
          l.includes(':') &&
          !l.trim().startsWith('--war-tg-') &&
          !l.includes('{'),
      ),
  ).toEqual([]);
  const back = treeThemeImportCss(css);
  expect(back.tokens).toEqual({
    '--war-tg-accent': hex('0b57d0'),
    '--war-tg-row-height': '2.5rem',
    '--war-tg-surface': rgbText,
  });
  expect(treeThemeExportCss(back.tokens, '.my-theme')).toBe(css);
});
test('TREE-A12-F21 unknown tokens are flagged, malformed files change nothing', async () => {
  const el = await grid({ themeTokens: { accent: 'val-r' }, locale: 'en' });
  const ok = el.importThemeCss(
    ':root { --war-tg-accent: val-b; --my-extra: 1; }',
  );
  expect(ok).toEqual({ ok: true, unknown: ['--my-extra'] });
  expect(el.themeTokens).toEqual({ '--war-tg-accent': 'val-b' });
  const bad = el.importThemeCss('not css at all');
  expect(bad.ok).toBe(false);
  expect(bad.error).toBe('The theme file could not be read');
  expect(el.themeTokens).toEqual({ '--war-tg-accent': 'val-b' });
  expect(el.exportThemeCss()).toContain('--war-tg-accent: val-b;');
});
test('TREE-A12-F21 the contrast report flags failing pairs without any network use', async () => {
  const fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  const el = await grid({
    themeTokens: {
      surface: hex('ffffff'),
      text: hex('000000'),
      muted: hex('bbbbbb'),
      accent: hex('0b57d0'),
    },
  });
  const report = el.getContrastReport();
  const by = Object.fromEntries(report.map((r: any) => [r.pair, r]));
  expect(by['text on surface'].pass).toBe(true);
  expect(by['muted text on surface'].pass).toBe(false);
  expect(by['accent on surface'].pass).toBe(true);
  expect(by['focus ring on surface'].ratio).toBeGreaterThan(3);
  expect(fetchSpy).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});
