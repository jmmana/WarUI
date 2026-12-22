import { afterEach, expect, test } from 'vitest';
import { timeDemos11 } from './time-demos-11.js';
import { openExample } from './datetime-test-kit.js';
import { warmUpExample } from './warm-up-example.js';

afterEach(() => {
  document.body.innerHTML = '';
});
const open = (id: string) => openExample(id, 'time-picker');
warmUpExample(() => open(Object.keys(timeDemos11)[0]!));
const key = (el: Element, k: string) =>
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
  );

test('every example mounts a picker in time mode', async () => {
  for (const id of Object.keys(timeDemos11)) {
    const { el, target } = await open(id);
    expect(el.mode, id).toBe('time');
    target.remove();
  }
});

test('F01 reads the direction from an ancestor', async () => {
  const x = await open('TIME-A08-F01');
  expect(x.el.getComputedDirection()).toBe('rtl');
  await x.button('ancestor dir = ltr');
  expect(x.el.getComputedDirection()).toBe('ltr');
  expect(x.log()).toContain('getComputedDirection() = ltr');
});

test('F03 theming tokens are applied without direction-specific rules', async () => {
  const x = await open('TIME-A08-F03');
  expect(x.el.focusRingWidth).toBe(3);
  await x.button('dir = rtl');
  expect(x.el.getComputedDirection()).toBe('rtl');
});

test('F04 the segment group keeps its own direction', async () => {
  const x = await open('TIME-A08-F04');
  expect(x.$('[part~=segments]').getAttribute('dir')).toBe('ltr');
  await x.button('segmentDirection = locale');
  expect(x.$('[part~=segments]').hasAttribute('dir')).toBe(false);
});

test('F07 uses the custom day-period labels', async () => {
  const x = await open('TIME-A08-F07');
  const text = x.all('[role=spinbutton]').map((s) => s.getAttribute('aria-valuetext'));
  expect(text.join(' ')).toMatch(/午前/);
});

test('F09 reads digits from other numbering systems', async () => {
  const x = await open('TIME-A08-F09');
  await x.type('١٤:٣٠');
  expect(String(x.el.getValue())).toMatch(/^14:30/);
});

test('F10 logical navigation ignores the visual direction', async () => {
  const x = await open('TIME-A08-F10');
  const first = x.all('[role=spinbutton]')[0]!;
  first.focus();
  key(first, 'ArrowRight');
  await x.settle();
  const visual = x.root.activeElement?.getAttribute('data-index');
  await x.button('segmentNavigation = logical');
  const again = x.all('[role=spinbutton]')[0]!;
  again.focus();
  key(again, 'ArrowRight');
  await x.settle();
  const logical = x.root.activeElement?.getAttribute('data-index');
  expect(visual).not.toBe(logical);
});

test('F11 selects the segment text on focus', async () => {
  const x = await open('TIME-A08-F11');
  expect(x.el.selectOnFocus).toBe(true);
  expect(x.$('[role=spinbutton]').dataset['selectOnFocus']).toBe('true');
});

test('F12 mirrors previous and next icons only', async () => {
  const x = await open('TIME-A08-F12');
  expect(x.el.iconMirror).toEqual({ previous: 'auto', next: 'auto' });
  expect(x.el.getComputedDirection()).toBe('rtl');
});

test('F13 reports the resolved placement', async () => {
  const x = await open('TIME-A08-F13');
  expect(x.el.getResolvedPlacement()).toBe('bottom-start');
  await x.button('getResolvedPlacement()');
  expect(x.log()).toContain('bottom-start');
});

test('F14 mirrors the column order', async () => {
  const x = await open('TIME-A08-F14');
  expect(x.el.getAttribute('column-order')).toBe('match-segments');
  await x.button('columnOrder = mirror');
  expect(x.el.getAttribute('column-order')).toBe('mirror');
});

test('F15 draws the same dial in both directions', async () => {
  const x = await open('TIME-A08-F15');
  const hand = () => x.$('[part=clock-hand]').getAttribute('x2');
  const rtl = hand();
  await x.button('dir = ltr');
  expect(hand()).toBe(rtl);
});

test('F16 isolates the offset label from the surrounding direction', async () => {
  const x = await open('TIME-A08-F16');
  const label = x.$('[part=offset-label]');
  expect(label.getAttribute('dir')).toBe('ltr');
  expect(label.textContent).toBe('UTC+4');
  await x.button('offsetLabelFormat = gmt');
  expect(x.$('[part=offset-label]').textContent).toBe('GMT+04:00');
});

test('F17 lets label and description choose their own direction', async () => {
  const x = await open('TIME-A08-F17');
  expect(x.$('[part=label]').getAttribute('dir')).toBe('auto');
  expect(x.$('[part=description]').getAttribute('dir')).toBe('auto');
});

test('F18 blocks early hours on the locale weekend', async () => {
  const x = await open('TIME-A08-F18');
  expect(x.el.isTimeDisabled).toBeTypeOf('function');
  const sat = new Date(Date.UTC(2024, 2, 16));
  const mon = new Date(Date.UTC(2024, 2, 18));
  expect(x.el.isTimeDisabled!('hour', 8, sat)).toBe(true);
  expect(x.el.isTimeDisabled!('hour', 8, mon)).toBe(false);
});

test('F21 lists the same parts in both directions', async () => {
  const x = await open('TIME-A08-F21');
  await x.button('snapshot ltr');
  await x.button('snapshot rtl');
  const lines = x.log().match(/(?:ltr|rtl): [a-z, -]+?(?=ltr:|rtl:|$)/g) ?? [];
  expect(lines.length).toBe(2);
  const parts = (dir: string) =>
    lines.find((l) => l.startsWith(dir))!.replace(`${dir}:`, '');
  expect(parts('ltr')).toBe(parts('rtl'));
});
