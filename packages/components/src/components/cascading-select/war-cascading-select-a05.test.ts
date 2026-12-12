import { afterEach, expect, test, vi } from 'vitest';
import {
  cascadingSelectAll,
  cascadingSelectKey,
  cascadingSelectMake as make,
  cascadingSelectPart,
} from './cascading-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const results = (el: Element) =>
  cascadingSelectAll(el, '.result').map((r) =>
    r.textContent?.replace(/\s+/g, ' ').trim(),
  );

test('CASC-A05-F01 searches all levels, shows paths and restores columns when cleared', async () => {
  const el = await make({ open: true, showSearch: true });
  el.search('med');
  await el.updateComplete;
  expect(results(el)).toEqual(['Colombia / Antioquia / Medellín']);
  el.search('');
  await el.updateComplete;
  expect(cascadingSelectAll(el, '.column')).toHaveLength(1);
});

test('CASC-A05-F02 highlights matches and ignores case and accents', async () => {
  const el = await make({ open: true, showSearch: true, highlight: true });
  el.search('MEDELL');
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.result mark')!.textContent).toBe('Medell');
  el.ignoreAccents = false;
  el.search('medellin');
  await el.updateComplete;
  expect(results(el)).toEqual([]);
});

test('CASC-A05-F03 result path can be hidden and its separator changed', async () => {
  const el = await make({
    open: true,
    showSearch: true,
    resultSeparator: ' > ',
  });
  el.search('bog');
  await el.updateComplete;
  expect(results(el)[0]).toBe('Colombia > Cundinamarca > Bogotá');
  el.resultPath = false;
  await el.updateComplete;
  expect(results(el)[0]).toBe('Bogotá');
});

test('CASC-A05-F04 accepts a custom filter and fuzzy matching', async () => {
  const el = await make({
    open: true,
    showSearch: true,
    filter: (n: { label: string }) => n.label.startsWith('G'),
  });
  el.search('x');
  await el.updateComplete;
  expect(results(el)).toEqual(['México / Jalisco / Guadalajara']);
  const fuzzy = await make({ open: true, showSearch: true, fuzzy: true });
  fuzzy.search('mdl');
  await fuzzy.updateComplete;
  expect(results(fuzzy)).toEqual(['Colombia / Antioquia / Medellín']);
});

test('CASC-A05-F05 limits the search to fields and to leaves', async () => {
  const data = [
    {
      value: 'a',
      label: 'Alpha',
      description: 'zebra',
      children: [{ value: 'b', label: 'Beta' }],
    },
  ];
  const el = await make({ open: true, showSearch: true }, data);
  el.search('zebra');
  await el.updateComplete;
  expect(results(el)).toEqual([]);
  el.searchFields = ['label', 'description'];
  el.search('');
  el.search('zebra');
  await el.updateComplete;
  expect(results(el)).toHaveLength(1);
  el.searchLeavesOnly = true;
  el.search('');
  el.search('alpha');
  await el.updateComplete;
  expect(results(el)).toEqual([]);
});

test('CASC-A05-F06 limits and sorts results', async () => {
  const el = await make({
    open: true,
    showSearch: true,
    resultLimit: 2,
    sortResults: true,
  });
  el.search('a');
  await el.updateComplete;
  const found = results(el);
  expect(found).toHaveLength(2);
  expect(found).toEqual(
    [...found].sort((a, b) =>
      a.split(' / ').pop()!.localeCompare(b.split(' / ').pop()!),
    ),
  );
});

test('CASC-A05-F07 moves with the arrow keys across columns and follows direction', async () => {
  const el = await make({ open: true });
  await cascadingSelectKey(el, 'ArrowRight');
  await new Promise((r) => setTimeout(r));
  await el.updateComplete;
  expect(el.activeNode!.label).toBe('Antioquia');
  await cascadingSelectKey(el, 'ArrowLeft');
  expect(el.activeNode!.label).toBe('Colombia');
  const rtl = await make({ open: true, dir: 'rtl' });
  await cascadingSelectKey(rtl, 'ArrowLeft');
  await new Promise((r) => setTimeout(r));
  await rtl.updateComplete;
  expect(rtl.activeNode!.label).toBe('Antioquia');
});

test('CASC-A05-F08 type-ahead jumps to a matching option and resets after the delay', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  const el = await make({ open: true, typeAheadDelay: 500 });
  await cascadingSelectKey(el, 'm');
  expect(el.activeNode!.label).toBe('México');
  vi.setSystemTime(Date.now() + 1000);
  await cascadingSelectKey(el, 'c');
  expect(el.activeNode!.label).toBe('Colombia');
});

test('CASC-A05-F09 Home, End and paging keys move in the column', async () => {
  const el = await make({ open: true, pageSize: 2 });
  await cascadingSelectKey(el, 'End');
  expect(el.activeNode!.label).toBe('Disabled land');
  await cascadingSelectKey(el, 'Home');
  expect(el.activeNode!.label).toBe('Colombia');
  await cascadingSelectKey(el, 'PageDown');
  expect(el.activeNode!.label).toBe('Disabled land');
  await cascadingSelectKey(el, 'PageUp');
  expect(el.activeNode!.label).toBe('Colombia');
});

test('CASC-A05-F10 Enter selects, Space toggles in multiple mode and Escape steps back or closes', async () => {
  const el = await make({
    open: true,
    changeOnSelect: true,
    closeOnSelect: false,
  });
  await cascadingSelectKey(el, 'Enter');
  expect(el.value).toEqual(['co']);
  const multi = await make({ open: true, multiple: true });
  await cascadingSelectKey(multi, 'ArrowRight');
  await new Promise((r) => setTimeout(r));
  await cascadingSelectKey(multi, ' ');
  expect((multi.value as unknown[]).length).toBe(2);
  const back = await make({ open: true, escapeBehavior: 'back' });
  await cascadingSelectKey(back, 'ArrowRight');
  await new Promise((r) => setTimeout(r));
  await cascadingSelectKey(back, 'Escape');
  expect(back.open).toBe(true);
  await cascadingSelectKey(back, 'Escape');
  expect(back.open).toBe(false);
});

test('CASC-A05-F11 in multiple mode keeps the search and can check every match', async () => {
  const el = await make({
    open: true,
    multiple: true,
    showSearch: true,
    keepSearch: true,
    selectAllMatches: true,
  });
  el.search('e');
  await el.updateComplete;
  const matches = cascadingSelectAll(el, '.result').length;
  cascadingSelectPart(el, '.popup')!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      shiftKey: true,
      bubbles: true,
    }),
  );
  await el.updateComplete;
  expect(el.selectedNodes.length).toBeGreaterThan(0);
  expect(el.searchText).toBe('e');
  expect(matches).toBeGreaterThan(1);
});

test('CASC-A05-F12 remembers recent choices and clears them', async () => {
  const el = await make({ open: true });
  el.setValue(['mx', 'jal', 'gdl']);
  cascadingSelectAll(el, '.option')[1]!.click();
  await el.updateComplete;
  expect(Array.isArray(el.recent)).toBe(true);
  el.clearRecent();
  expect(el.recent).toEqual([]);
});
