import { afterEach, expect, test } from 'vitest';
import {
  cascadingSelectAll,
  cascadingSelectClick,
  cascadingSelectKey,
  cascadingSelectMake as make,
  cascadingSelectOption,
  cascadingSelectPart,
} from './cascading-test-kit.js';

afterEach(() => document.body.replaceChildren());

const field = (el: Element) => cascadingSelectPart(el, '.field')!;
const med = ['co', 'ant', 'med'];

test('CASC-A07-F01 the field is a named combobox whose state follows the popup', async () => {
  const el = await make({ label: 'Place', value: med });
  expect(field(el).getAttribute('role')).toBe('combobox');
  expect(field(el).getAttribute('aria-label')).toBe('Place');
  expect(field(el).getAttribute('aria-expanded')).toBe('false');
  expect(field(el).dataset['valueText']).toBe('Colombia, Antioquia, Medellín');
  el.show();
  await el.updateComplete;
  expect(field(el).getAttribute('aria-expanded')).toBe('true');
  expect(field(el).getAttribute('aria-controls')).toBe(
    cascadingSelectPart(el, '.popup')!.id,
  );
});

test('CASC-A07-F02 options expose level, position, size and expanded state', async () => {
  const lazy = [
    { value: 'a', label: 'A', isLeaf: false },
    { value: 'b', label: 'B' },
  ];
  const el = await make({ open: true }, lazy);
  const a = cascadingSelectOption(el, 'A')!;
  expect(a.getAttribute('aria-level')).toBe('1');
  expect(a.getAttribute('aria-posinset')).toBe('1');
  expect(a.getAttribute('aria-setsize')).toBe('2');
  expect(a.getAttribute('aria-expanded')).toBe('false');
  expect(cascadingSelectOption(el, 'B')!.hasAttribute('aria-expanded')).toBe(
    false,
  );
});

test('CASC-A07-F03 documents and remaps the keyboard and reports conflicts', async () => {
  const el = await make({ open: true, keymap: { expand: 'l', collapse: 'h' } });
  expect(el.keymapHelp().find((k) => k.action === 'expand')!.key).toBe('l');
  await cascadingSelectKey(el, 'l');
  await new Promise((r) => setTimeout(r));
  expect(el.expandedPath.map((n) => n.value)).toEqual(['co']);
  const conflicts: unknown[] = [];
  const dup = await make({ open: true, keymap: { next: 'x', previous: 'x' } });
  dup.addEventListener('war-keyconflict', (e) =>
    conflicts.push((e as CustomEvent).detail),
  );
  await cascadingSelectKey(dup, 'x');
  expect(conflicts.length).toBeGreaterThan(0);
});

test('CASC-A07-F04 returns focus to the field on close and can focus search on open', async () => {
  const el = await make({ returnFocus: true });
  el.show();
  await el.updateComplete;
  el.hide();
  await el.updateComplete;
  await el.updateComplete;
  expect(el.shadowRoot!.activeElement).toBe(field(el));
  const search = await make({ showSearch: true, focusOnOpen: 'search' });
  search.show();
  await search.updateComplete;
  await search.updateComplete;
  expect(search.shadowRoot!.activeElement).toBe(
    cascadingSelectPart(search, '.search'),
  );
});

test('CASC-A07-F05 uses active descendant or roving focus', async () => {
  const el = await make({ open: true });
  expect(field(el).getAttribute('aria-activedescendant')).toBe(
    cascadingSelectOption(el, 'Colombia')!.id,
  );
  const roving = await make({ open: true, focusModel: 'roving' });
  expect(field(roving).hasAttribute('aria-activedescendant')).toBe(false);
  expect(
    cascadingSelectOption(roving, 'Colombia')!.getAttribute('tabindex'),
  ).toBe('0');
  expect(
    cascadingSelectOption(roving, 'México')!.getAttribute('tabindex'),
  ).toBe('-1');
});

test('CASC-A07-F06 announces level, loading and results, and can be silenced', async () => {
  const el = await make({ showSearch: true });
  el.show();
  await el.updateComplete;
  expect(el.live).toContain('Level 1, 3 options');
  el.search('med');
  expect(el.live).toBe('1 result');
  const quiet = await make({ announce: false });
  quiet.show();
  await quiet.updateComplete;
  expect(quiet.live).toBe('');
});

test('CASC-A07-F07 builds the selected path text with the spoken separator', async () => {
  const el = await make({ open: true, spokenSeparator: ' then ' });
  await cascadingSelectClick(el, 'México');
  await cascadingSelectClick(el, 'Jalisco');
  await cascadingSelectClick(el, 'Guadalajara');
  expect(el.live).toBe('Selected México then Jalisco then Guadalajara');
});

test('CASC-A07-F08 multiple mode exposes aria-checked and a summary', async () => {
  const el = await make({ open: true, multiple: true });
  await cascadingSelectClick(el, 'México');
  await cascadingSelectClick(el, 'Jalisco');
  await cascadingSelectClick(el, 'Guadalajara');
  expect(
    cascadingSelectOption(el, 'Guadalajara')!.getAttribute('aria-checked'),
  ).toBe('true');
  expect(
    cascadingSelectOption(el, 'Jalisco')!.getAttribute('aria-checked'),
  ).toBe('true');
  expect(el.selectionSummary).toBe('1 selected');
  expect(
    cascadingSelectPart(el, '[role="tree"]')!.getAttribute(
      'aria-multiselectable',
    ),
  ).toBe('true');
});

test('CASC-A07-F09 search results state their count and a custom empty text', async () => {
  const el = await make({
    open: true,
    showSearch: true,
    noResultsText: 'Nothing here',
  });
  el.search('med');
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.results')!.getAttribute('aria-label')).toBe(
    '1 result',
  );
  expect(
    cascadingSelectAll(el, '.result')[0]!.getAttribute('aria-setsize'),
  ).toBe('1');
  el.search('zzz');
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.message')!.textContent?.trim()).toBe(
    'Nothing here',
  );
});

test('CASC-A07-F10 focus ring and target size are token based', async () => {
  const el = await make({});
  el.setToken('--war-cascading-target-size', '3rem');
  expect(el.getToken('--war-cascading-target-size')).toBe('3rem');
  expect(field(el).getAttribute('tabindex')).toBe('0');
});

test('CASC-A07-F11 forced contrast can be switched on and survives re-render', async () => {
  const el = await make({ contrastMode: 'forced', open: true });
  expect(el.getAttribute('contrast-mode')).toBe('forced');
  await cascadingSelectClick(el, 'Colombia');
  expect(cascadingSelectOption(el, 'Colombia')!.dataset['path']).toBe('true');
  expect(cascadingSelectOption(el, 'Colombia')!.dataset['active']).toBe('true');
});

test('CASC-A07-F12 reduced motion is respected and reflected', async () => {
  const el = await make({ motion: 'reduce' });
  expect(el.getAttribute('motion')).toBe('reduce');
});
