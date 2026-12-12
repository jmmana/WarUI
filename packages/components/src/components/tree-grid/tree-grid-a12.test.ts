/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { afterEach, expect, test, vi } from 'vitest';
import {
  treeDelay,
  treeMake as make,
  treeRow,
} from './tree-grid-test-kit.js';
import type { WarTreeGrid } from './war-tree-grid.js';

type G = WarTreeGrid;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const cols = [{ field: 'name' }, { field: 'code' }];
const org = () => [
  {
    id: 'a',
    name: 'Alpha',
    code: 'A',
    children: [
      { id: 'a1', name: 'Alpine', code: 'A1', children: [{ id: 'a1x', name: 'Deep', code: 'X' }] },
      { id: 'a2', name: 'Apex', code: 'A2' },
    ],
  },
  { id: 'b', name: 'Beta', code: 'B', children: [{ id: 'b1', name: 'Bravo', code: 'B1' }] },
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
  expect(el.shadowRoot!.querySelector('.scroller')!.getAttribute('lang')).toBe('fr-FR');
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
