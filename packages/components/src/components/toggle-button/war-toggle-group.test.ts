import { afterEach, expect, test, vi } from 'vitest';
import { WarToggleButton } from './war-toggle-button.js';
import { WarToggleGroup } from './war-toggle-group.js';
import {
  buildToggleGroupSummary,
  clearGroupSelection,
  setGroupDisabled,
  setGroupReadOnly,
  setGroupValue,
  setGroupValues,
} from './toggle-group-helpers.js';

afterEach(() => document.body.replaceChildren());

async function group(
  attrs: Record<string, string> = {},
  values = ['a', 'b', 'c'],
): Promise<{ g: WarToggleGroup; b: WarToggleButton[] }> {
  const g = new WarToggleGroup();
  for (const [k, v] of Object.entries(attrs)) g.setAttribute(k, v);
  const b = values.map((v) => {
    const el = new WarToggleButton();
    el.setAttribute('value', v);
    el.textContent = v.toUpperCase();
    g.append(el);
    return el;
  });
  document.body.append(g);
  await g.updateComplete;
  await Promise.all(b.map((x) => x.updateComplete));
  return { g, b };
}
const click = (b: WarToggleButton): void =>
  b.shadowRoot!.querySelector('button')!.click();

test('TOGG-A03-F01 exclusive group keeps one pressed', async () => {
  const { b } = await group({ exclusive: '' });
  click(b[0]!);
  click(b[1]!);
  expect(b.map((x) => x.pressed)).toEqual([false, true, false]);
});

test('TOGG-A03-F02 multi group lists selected values', async () => {
  const { g, b } = await group();
  click(b[0]!);
  click(b[2]!);
  expect(g.getSelectedValues()).toEqual(['a', 'c']);
});

test('TOGG-A03-F03 allow-empty false keeps the last pressed', async () => {
  const { b } = await group({ exclusive: '', 'allow-empty': 'false' });
  click(b[0]!);
  click(b[0]!);
  expect(b[0]!.pressed).toBe(true);
});

test('TOGG-A03-F04 group value helpers set whole selections', async () => {
  const { g, b } = await group({ exclusive: '' });
  g.setGroupValue('b');
  expect(b.map((x) => x.pressed)).toEqual([false, true, false]);
  const multi = await group();
  setGroupValues(multi.b, ['a', 'c']);
  expect(multi.b.map((x) => x.pressed)).toEqual([true, false, true]);
  setGroupValue(b, 'zzz');
  expect(b.some((x) => x.pressed)).toBe(false);
});

test('TOGG-A03-F05 summary reports counts', async () => {
  const { b } = await group();
  click(b[1]!);
  expect(buildToggleGroupSummary(b, false)).toEqual({
    selectedValues: ['b'],
    selectedCount: 1,
    totalCount: 3,
    exclusive: false,
  });
});

test('TOGG-A03-F06 disabled and read-only propagate', async () => {
  const { g, b } = await group();
  g.disabled = true;
  await g.updateComplete;
  expect(b.every((x) => x.disabled)).toBe(true);
  g.disabled = false;
  await g.updateComplete;
  expect(b.some((x) => x.disabled)).toBe(false);
  setGroupDisabled(b, true);
  setGroupReadOnly(b, true);
  expect(b[0]!.readOnly).toBe(true);
});

test('TOGG-A03-F07/F08/F10 layout attributes reflect', async () => {
  const { g } = await group({
    attached: '',
    orientation: 'vertical',
    'equal-width': '',
  });
  expect(g.hasAttribute('attached')).toBe(true);
  expect(g.getAttribute('orientation')).toBe('vertical');
  expect(g.hasAttribute('equal-width')).toBe(true);
  expect(g.getAttribute('role')).toBe('group');
});

test('TOGG-A03-F09 clear respects allow-empty', async () => {
  const { g, b } = await group();
  click(b[0]!);
  expect(g.clearGroupSelection()).toBe(true);
  expect(b[0]!.pressed).toBe(false);
  expect(clearGroupSelection(b, false)).toBe(false);
  const ex = await group({ exclusive: '', 'allow-empty': 'false' });
  expect(ex.g.clearGroupSelection()).toBe(false);
});

test('TOGG-A03-F11 war-group-change carries a structured payload', async () => {
  const { g, b } = await group({ exclusive: '' });
  const seen = vi.fn();
  g.addEventListener('war-group-change', seen);
  click(b[1]!);
  g.setGroupValue('c');
  const [user, api] = seen.mock.calls.map(
    (c) => (c[0] as CustomEvent).detail as Record<string, unknown>,
  );
  expect(user).toMatchObject({
    value: 'b',
    values: ['b'],
    pressedCount: 1,
    totalCount: 3,
    source: 'user',
  });
  expect(api).toMatchObject({ value: 'c', source: 'api' });
  expect(seen).toHaveBeenCalledTimes(2);
});

test('TOGG-A03-F12 dynamically added buttons join and removed ones leave', async () => {
  const { g, b } = await group({ exclusive: '' });
  click(b[0]!);
  const extra = new WarToggleButton();
  extra.setAttribute('value', 'd');
  g.append(extra);
  await extra.updateComplete;
  click(extra);
  expect(b[0]!.pressed).toBe(false);
  expect(g.getSelectedValues()).toEqual(['d']);
  extra.remove();
  expect(g.buttons).toHaveLength(3);
  expect(g.summary().totalCount).toBe(3);
});

test('an exclusive filter can switch back to an option marked `pressed`', async () => {
  const { g, b } = await group({ exclusive: '', 'allow-empty': 'false' }, [
    'all',
    'open',
  ]);
  b[0]!.setAttribute('pressed', '');
  await b[0]!.updateComplete;
  b[1]!.click();
  await b[1]!.updateComplete;
  b[0]!.click();
  expect(g.getSelectedValues()).toEqual(['all']);
});

test('the spoken state stays visually hidden', () => {
  const sheets = WarToggleButton.elementStyles.map((s) =>
    'cssText' in s ? s.cssText : '',
  );
  expect(sheets.join('')).toMatch(/\.sr\s*\{[^}]*clip-path/);
  expect(sheets.some((s) => s.startsWith('undefined'))).toBe(false);
});
