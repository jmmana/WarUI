import type { CSSResult } from 'lit';
import { afterEach, expect, it, vi } from 'vitest';
import { WarRating } from './war-rating.js';

async function mount(
  props: Partial<WarRating> = {},
  attrs: Record<string, string> = {},
) {
  const el = new WarRating();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  const base = () => el.shadowRoot!.querySelector<HTMLElement>('.base')!;
  const items = () => [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('.item'),
  ];
  const changes: { value: number; previousValue: number }[] = [];
  el.addEventListener('war-change', (e) =>
    changes.push(
      (e as CustomEvent<{ value: number; previousValue: number }>).detail,
    ),
  );
  const key = async (k: string) => {
    base().dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
    );
    await el.updateComplete;
  };
  const click = async (n: number, clientX = 0) => {
    items()[n - 1]!.dispatchEvent(
      new MouseEvent('click', { clientX, bubbles: true }),
    );
    await el.updateComplete;
  };
  return { el, base, items, changes, key, click };
}

const cssOf = () =>
  (WarRating.styles as CSSResult[]).map((style) => style.cssText).join('');

afterEach(() => document.body.replaceChildren());

const half = (el: HTMLElement) => {
  el.getBoundingClientRect = () => ({ left: 0, width: 20 }) as DOMRect;
};

// F01
it('RATI-A01-F01: selects values in uncontrolled mode from defaultValue', async () => {
  const { el, click } = await mount({}, { 'default-value': '2' });
  expect(el.getValue()).toBe(2);
  await click(4);
  expect(el.getValue()).toBe(4);
});

it('RATI-A01-F01: starts at 0 without a default and follows controlled value updates', async () => {
  const { el, base } = await mount();
  expect(el.getValue()).toBe(0);
  el.value = 3;
  await el.updateComplete;
  expect(base().getAttribute('aria-valuenow')).toBe('3');
});

it('RATI-A01-F01: emits war-change with value and previousValue', async () => {
  const { changes, click } = await mount({ value: 1 });
  await click(3);
  expect(changes).toEqual([{ value: 3, previousValue: 1 }]);
});

it('RATI-A01-F01: updates immediately via property, attribute and setValue()', async () => {
  const { el, changes } = await mount();
  el.value = 1;
  await el.updateComplete;
  expect(el.getValue()).toBe(1);
  el.setAttribute('value', '2');
  await el.updateComplete;
  expect(el.getValue()).toBe(2);
  el.setValue(4);
  expect(el.getValue()).toBe(4);
  expect(changes).toEqual([{ value: 4, previousValue: 2 }]);
});

it('RATI-A01-F01: does not change when clicking the same value with allow-clear false', async () => {
  const { el, changes, click } = await mount(
    {},
    { 'allow-clear': 'false', 'default-value': '3' },
  );
  await click(3);
  await click(3);
  expect(el.getValue()).toBe(3);
  expect(changes).toEqual([]);
});

it('RATI-A01-F01: setting value from outside does not emit war-change', async () => {
  const { el, changes } = await mount({ value: 1 });
  el.value = 5;
  await el.updateComplete;
  expect(changes).toEqual([]);
});

it('RATI-A01-F01: keeps aria-valuenow and valuetext synchronized with the value', async () => {
  const { el, base } = await mount({ value: 2 });
  expect(base().getAttribute('aria-valuetext')).toBe('2 out of 5');
  el.setValue(5);
  await el.updateComplete;
  expect(base().getAttribute('aria-valuenow')).toBe('5');
  expect(base().getAttribute('aria-valuetext')).toBe('5 out of 5');
});

// F02
it('RATI-A01-F02: renders max steps, defaulting to 5', async () => {
  const { el, items } = await mount();
  expect(items()).toHaveLength(5);
  el.max = 10;
  await el.updateComplete;
  expect(items()).toHaveLength(10);
});

it('RATI-A01-F02: clamps value when max is lowered below it', async () => {
  const { el } = await mount({ value: 4 });
  el.max = 3;
  await el.updateComplete;
  expect(el.getValue()).toBe(3);
  expect(el.value).toBe(3);
});

it('RATI-A01-F02: updates when max changes via attribute', async () => {
  const { el, items } = await mount();
  el.setAttribute('max', '3');
  await el.updateComplete;
  expect(items()).toHaveLength(3);
  el.setAttribute('max', '7');
  await el.updateComplete;
  expect(items()).toHaveLength(7);
});

it('RATI-A01-F02: invalid max falls back to 5', async () => {
  const { el, items } = await mount({ max: 0 });
  expect(items()).toHaveLength(5);
  el.max = Number.NaN;
  await el.updateComplete;
  expect(items()).toHaveLength(5);
});

it('RATI-A01-F02: updates group bounds and value text when max changes', async () => {
  const { el, base } = await mount({ value: 4 });
  el.max = 3;
  await el.updateComplete;
  expect(base().getAttribute('aria-valuemin')).toBe('0');
  expect(base().getAttribute('aria-valuemax')).toBe('3');
  expect(base().getAttribute('aria-valuetext')).toBe('3 out of 3');
});

// F03
it('RATI-A01-F03: supports .5 values with allow-half', async () => {
  const { el, items } = await mount({ allowHalf: true });
  el.setValue(0.5);
  expect(el.getValue()).toBe(0.5);
  el.setValue(2.5);
  await el.updateComplete;
  expect(el.getValue()).toBe(2.5);
  expect(items()[2]!.dataset.fill).toBe('half');
  expect(items()[1]!.dataset.fill).toBe('full');
});

it('RATI-A01-F03: snaps to whole steps without allow-half', async () => {
  const { el } = await mount();
  el.setValue(2.4);
  expect(el.getValue()).toBe(2);
  el.setValue(2.5);
  expect(el.getValue()).toBe(3);
});

it('RATI-A01-F03: emits half-step values in war-change', async () => {
  const { changes, items, click } = await mount({ allowHalf: true });
  half(items()[2]!);
  await click(3, 4);
  await click(3, 16);
  expect(changes).toEqual([
    { value: 2.5, previousValue: 0 },
    { value: 3, previousValue: 2.5 },
  ]);
});

it('RATI-A01-F03: snaps 3.5 to a whole value when allow-half is turned off', async () => {
  const { el } = await mount({ allowHalf: true, value: 3.5 });
  el.allowHalf = false;
  await el.updateComplete;
  expect(el.getValue()).toBe(4);
});

it('RATI-A01-F03: exposes half-step value text', async () => {
  const { base } = await mount({ allowHalf: true, value: 3.5 });
  expect(base().getAttribute('aria-valuetext')).toBe('3.5 out of 5');
});

it('RATI-A01-F03: allow-half accepts the attribute false as off', async () => {
  const { el } = await mount(
    {},
    { 'allow-half': 'false', 'default-value': '2.5' },
  );
  expect(el.allowHalf).toBe(false);
  expect(el.getValue()).toBe(3);
});

// F04
it('RATI-A01-F04: clears to 0 and emits war-change when clicking the active value', async () => {
  const { el, changes, click } = await mount({ value: 4 });
  await click(4);
  expect(el.getValue()).toBe(0);
  expect(changes).toEqual([{ value: 0, previousValue: 4 }]);
});

it('RATI-A01-F04: keeps the rating when allow-clear is false', async () => {
  const { el, click } = await mount({ value: 4, allowClear: false });
  await click(4);
  expect(el.getValue()).toBe(4);
});

it('RATI-A01-F04: allow-clear is on by default and attribute false turns it off', async () => {
  expect((await mount()).el.allowClear).toBe(true);
  expect((await mount({}, { 'allow-clear': 'false' })).el.allowClear).toBe(
    false,
  );
});

it('RATI-A01-F04: clear() clears the rating and emits war-change', async () => {
  const { el, changes } = await mount({ value: 3 });
  el.clear();
  expect(el.getValue()).toBe(0);
  expect(changes).toEqual([{ value: 0, previousValue: 3 }]);
  el.clear();
  expect(changes).toHaveLength(1);
});

it('RATI-A01-F04: clears a half value on repeat click of the same half', async () => {
  const { el, items, click } = await mount({ allowHalf: true, value: 3.5 });
  half(items()[3]!);
  await click(4, 4);
  expect(el.getValue()).toBe(0);
});

it('RATI-A01-F04: clicking a different half of the active item changes instead of clearing', async () => {
  const { el, items, click } = await mount({ allowHalf: true, value: 3.5 });
  half(items()[3]!);
  await click(4, 16);
  expect(el.getValue()).toBe(4);
});

it('RATI-A01-F04: keyboard selection stays predictable with allow-clear false', async () => {
  const { el, key } = await mount({ allowClear: false, value: 1 });
  await key('ArrowLeft');
  expect(el.getValue()).toBe(0);
  await key('Home');
  expect(el.getValue()).toBe(1);
});

// F05
it('RATI-A01-F05: setValue sets the value and getValue returns it', async () => {
  const { el } = await mount();
  el.setValue(3);
  expect(el.getValue()).toBe(3);
});

it('RATI-A01-F05: clamps out-of-range values into 0..max', async () => {
  const { el } = await mount();
  el.setValue(10);
  expect(el.getValue()).toBe(5);
  el.setValue(-3);
  expect(el.getValue()).toBe(0);
  el.setValue(Number.NaN);
  expect(el.getValue()).toBe(0);
});

it('RATI-A01-F05: respects allow-half for fractional values', async () => {
  const { el } = await mount();
  el.setValue(3.5);
  expect(el.getValue()).toBe(4);
  el.allowHalf = true;
  el.setValue(3.5);
  expect(el.getValue()).toBe(3.5);
  el.setValue(3.7);
  expect(el.getValue()).toBe(3.5);
});

it('RATI-A01-F05: setValue(10) with max 5 clamps to 5', async () => {
  const { el } = await mount({ max: 5 });
  el.setValue(10);
  expect(el.getValue()).toBe(5);
});

it('RATI-A01-F05: keeps ARIA state and focus after setValue()', async () => {
  const { el, base } = await mount();
  base().focus();
  el.setValue(4);
  await el.updateComplete;
  expect(base().getAttribute('aria-valuenow')).toBe('4');
  expect(el.shadowRoot!.activeElement).toBe(base());
});

// F06
it('RATI-A01-F06: emits value and previousValue on every change', async () => {
  const { el, changes } = await mount({ value: 2 });
  el.setValue(4);
  el.setValue(1);
  expect(changes).toEqual([
    { value: 4, previousValue: 2 },
    { value: 1, previousValue: 4 },
  ]);
});

it('RATI-A01-F06: records the old rating as previousValue when clearing', async () => {
  const { changes, click } = await mount({ value: 4 });
  await click(4);
  expect(changes).toEqual([{ value: 0, previousValue: 4 }]);
});

it('RATI-A01-F06: does not emit when the value does not change', async () => {
  const { el, changes, click } = await mount({ value: 2 });
  el.setValue(2);
  el.setValue(2.2);
  expect(changes).toEqual([]);
  await click(2);
  expect(changes).toHaveLength(1);
});

it('RATI-A01-F06: selecting 0 at 0 does not emit', async () => {
  const { el, changes } = await mount();
  el.setValue(0);
  el.clear();
  expect(changes).toEqual([]);
});

it('RATI-A01-F06: war-change is not announced through a live region', async () => {
  const { el } = await mount();
  el.setValue(3);
  await el.updateComplete;
  expect(
    el.shadowRoot!.querySelector('[aria-live],[role=status],[role=alert]'),
  ).toBeNull();
});

// F07
const hoverLog = (el: HTMLElement) => {
  const hovers: (number | null)[] = [];
  el.addEventListener('war-hover-change', (e) =>
    hovers.push(
      (e as CustomEvent<{ hoverValue: number | null }>).detail.hoverValue,
    ),
  );
  return hovers;
};

it('RATI-A01-F07: highlights the candidate without committing the value', async () => {
  const { el, items } = await mount({ value: 2 });
  items()[3]!.dispatchEvent(new MouseEvent('pointermove'));
  await el.updateComplete;
  expect(items()[3]!.dataset.fill).toBe('full');
  expect(el.getValue()).toBe(2);
});

it('RATI-A01-F07: emits war-hover-change with the candidate and null on leave', async () => {
  const { el, base, items } = await mount({ value: 2 });
  const hovers = hoverLog(el);
  items()[3]!.dispatchEvent(new MouseEvent('pointermove'));
  items()[3]!.dispatchEvent(new MouseEvent('pointermove'));
  base().dispatchEvent(new MouseEvent('pointerleave'));
  await el.updateComplete;
  expect(hovers).toEqual([4, null]);
  expect(items()[3]!.dataset.fill).toBe('none');
});

it('RATI-A01-F07: emits no hover changes when readonly or disabled', async () => {
  const { el, items } = await mount({ readonly: true });
  const hovers = hoverLog(el);
  items()[1]!.dispatchEvent(new MouseEvent('pointermove'));
  el.readonly = false;
  el.disabled = true;
  await el.updateComplete;
  items()[1]!.dispatchEvent(new MouseEvent('pointermove'));
  expect(hovers).toEqual([]);
});

it('RATI-A01-F07: hover distinguishes left and right halves with allow-half', async () => {
  const { el, items } = await mount({ allowHalf: true });
  const hovers = hoverLog(el);
  half(items()[1]!);
  items()[1]!.dispatchEvent(new MouseEvent('pointermove', { clientX: 4 }));
  items()[1]!.dispatchEvent(new MouseEvent('pointermove', { clientX: 16 }));
  expect(hovers).toEqual([1.5, 2]);
  expect(el.getValue()).toBe(0);
});

it('RATI-A01-F07: aria-valuenow keeps the committed value during hover', async () => {
  const { el, base, items } = await mount({ value: 2 });
  items()[4]!.dispatchEvent(new MouseEvent('pointermove'));
  await el.updateComplete;
  expect(base().getAttribute('aria-valuenow')).toBe('2');
});

it('RATI-A01-F07: hover is cleared when the control becomes read-only', async () => {
  const { el, items } = await mount();
  const hovers = hoverLog(el);
  items()[2]!.dispatchEvent(new MouseEvent('pointermove'));
  el.readonly = true;
  await el.updateComplete;
  expect(hovers).toEqual([3, null]);
});

// F08
it('RATI-A01-F08: maps tooltips[index] to each step', async () => {
  const { el, base } = await mount({
    tooltips: ['Poor', 'Fair', 'Good'],
    value: 1,
  });
  expect(base().getAttribute('aria-valuetext')).toBe('1 out of 5, Poor');
  el.setValue(3);
  await el.updateComplete;
  expect(base().getAttribute('aria-valuetext')).toBe('3 out of 5, Good');
});

it('RATI-A01-F08: falls back to numbers when tooltips is omitted, short or has empty strings', async () => {
  const { el, base } = await mount({ tooltips: ['Poor', ''], value: 2 });
  expect(base().getAttribute('aria-valuetext')).toBe('2 out of 5');
  el.setValue(5);
  await el.updateComplete;
  expect(base().getAttribute('aria-valuetext')).toBe('5 out of 5');
  el.tooltips = null;
  await el.updateComplete;
  expect(base().getAttribute('aria-valuetext')).toBe('5 out of 5');
});

it('RATI-A01-F08: updates immediately when tooltips changes', async () => {
  const { el, base } = await mount({ tooltips: ['A'], value: 1 });
  el.tooltips = ['B'];
  await el.updateComplete;
  expect(base().getAttribute('aria-valuetext')).toBe('1 out of 5, B');
});

it('RATI-A01-F08: show-label displays the hovered or selected label', async () => {
  const { el, items } = await mount({
    tooltips: ['Poor', 'Fair', 'Good'],
    value: 3,
    showLabel: true,
  });
  const label = () => el.shadowRoot!.querySelector('.label')!.textContent;
  expect(label()).toBe('Good');
  items()[0]!.dispatchEvent(new MouseEvent('pointermove'));
  await el.updateComplete;
  expect(label()).toBe('Poor');
});

it('RATI-A01-F08: a half value uses the label of the step it falls in', async () => {
  const { base } = await mount({
    allowHalf: true,
    tooltips: ['Poor', 'Fair', 'Good'],
    value: 2.5,
  });
  expect(base().getAttribute('aria-valuetext')).toBe('2.5 out of 5, Good');
});

// F09
it('RATI-A01-F09: renders value, max, size and icon on the first update', async () => {
  const { base, items } = await mount(
    {},
    { value: '4', max: '5', size: 'lg', icon: 'heart' },
  );
  expect(items().map((i) => i.dataset.fill)).toEqual([
    'full',
    'full',
    'full',
    'full',
    'none',
  ]);
  expect(base().dataset.size).toBe('lg');
  expect(items()[0]!.querySelectorAll('svg')).toHaveLength(2);
});

it('RATI-A01-F09: the icon changes the glyph and an unknown icon falls back to star', async () => {
  const { el, items } = await mount({ icon: 'heart' });
  const heart = items()[0]!.innerHTML;
  el.icon = 'circle';
  await el.updateComplete;
  expect(items()[0]!.innerHTML).not.toBe(heart);
  el.icon = 'bogus' as 'star';
  await el.updateComplete;
  const star = items()[0]!.innerHTML;
  el.icon = 'star';
  await el.updateComplete;
  expect(items()[0]!.innerHTML).toBe(star);
});

it('RATI-A01-F09: an unknown size falls back to md', async () => {
  const { base } = await mount({ size: 'huge' as 'md' });
  expect(base().dataset.size).toBe('md');
});

it('RATI-A01-F09: styling uses theme tokens, so light and dark themes apply', async () => {
  await mount();
  const css = cssOf();
  expect(css).toContain('var(--war-color-primary');
  expect(css).toContain('var(--war-color-border');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
  expect(css).toContain('forced-colors: active');
});

it('RATI-A01-F09: mounting from HTML markup exposes group role, label and value immediately', async () => {
  document.body.innerHTML =
    '<war-rating value="4" max="5" size="lg" icon="star"></war-rating>';
  const el = document.body.firstElementChild as WarRating;
  await el.updateComplete;
  const base = el.shadowRoot!.querySelector('.base')!;
  expect(base.getAttribute('role')).toBe('slider');
  expect(base.getAttribute('aria-label')).toBe('Rating');
  expect(base.getAttribute('aria-valuenow')).toBe('4');
});

// F10
it('RATI-A01-F10: never renders the strings null or undefined', async () => {
  const { el } = await mount({ value: 4, tooltips: ['a'], label: 'x' });
  el.value = null;
  el.max = null;
  el.tooltips = null;
  el.label = null;
  el.defaultValue = null;
  await el.updateComplete;
  expect(el.shadowRoot!.innerHTML).not.toMatch(/null|undefined/);
});

it('RATI-A01-F10: handles null and undefined across optional props without throwing', async () => {
  const { el } = await mount();
  expect(() => {
    el.value = undefined as unknown as null;
    el.max = undefined as unknown as null;
    el.tooltips = undefined as unknown as null;
    el.setValue(null);
    el.setValue(undefined);
  }).not.toThrow();
  await el.updateComplete;
  expect(el.getValue()).toBe(0);
});

it('RATI-A01-F10: restores state when valid values return', async () => {
  const { el, base, items } = await mount({ value: 4 });
  el.value = null;
  el.max = null;
  await el.updateComplete;
  el.max = 3;
  el.value = 2;
  el.tooltips = ['x', 'y'];
  await el.updateComplete;
  expect(items()).toHaveLength(3);
  expect(base().getAttribute('aria-valuetext')).toBe('2 out of 3, y');
});

it('RATI-A01-F10: value set to null after 4 goes back to 0', async () => {
  const { el } = await mount({ value: 4 });
  el.value = null;
  await el.updateComplete;
  expect(el.getValue()).toBe(0);
  expect(el.value).toBe(0);
});

it('RATI-A01-F10: ARIA attributes stay free of null or undefined artifacts', async () => {
  const { el, base } = await mount();
  el.label = null;
  el.tooltips = null;
  await el.updateComplete;
  for (const attribute of base().getAttributeNames())
    expect(base().getAttribute(attribute)).not.toMatch(/null|undefined/);
  expect(base().getAttribute('aria-label')).toBe('Rating');
});

// F11
it('RATI-A01-F11: items shrink and the host never exceeds its container', async () => {
  await mount({ max: 10, size: 'lg', showLabel: true });
  const css = cssOf();
  expect(css).toContain('max-inline-size: 100%');
  expect(css).toContain('flex: 0 1 var(--war-rating-size)');
});

it('RATI-A01-F11: a long label is truncated instead of overflowing', async () => {
  const { el } = await mount({
    showLabel: true,
    tooltips: ['x'.repeat(200)],
    value: 1,
  });
  expect(el.shadowRoot!.querySelector('.label')).not.toBeNull();
  const css = cssOf();
  expect(css).toContain('text-overflow: ellipsis');
  expect(css).toContain('overflow: hidden');
});

it('RATI-A01-F11: items stay selectable at every size and max', async () => {
  for (const size of ['sm', 'md', 'lg'] as const) {
    const { el, click } = await mount({ size, max: 10 });
    await click(7);
    expect(el.getValue()).toBe(7);
  }
});

it('RATI-A01-F11: no horizontal scrolling traps in the shadow styles', async () => {
  await mount();
  expect(cssOf()).not.toContain('overflow-x: scroll');
  expect(cssOf()).not.toContain('overflow-x: auto');
});

// F12
it('RATI-A01-F12: label box has a fixed height so toggling show-label cannot shift siblings vertically', async () => {
  await mount({ showLabel: true });
  expect(cssOf()).toContain('block-size: var(--war-rating-size)');
});

it('RATI-A01-F12: item dimensions are predictable for every size', () => {
  const sizes = { xs: '16px', sm: '20px', md: '24px', lg: '32px', xl: '40px' };
  const css = cssOf();
  expect(css).toContain('aspect-ratio: 1');
  expect(css).toContain('--war-rating-size: 24px');
  for (const [size, px] of Object.entries(sizes)) {
    if (size === 'md') continue;
    expect(css).toMatch(
      new RegExp(`data-size='${size}'\\]\\s*\\{\\s*--war-rating-size: ${px}`),
    );
  }
});

it('RATI-A01-F12: changing value and allow-half keeps the same number of items', async () => {
  const { el, items } = await mount();
  el.setValue(3);
  el.allowHalf = true;
  el.setValue(3.5);
  await el.updateComplete;
  expect(items()).toHaveLength(5);
});

it('RATI-A01-F12: fill states use clipping, not layout changes, and work in light and dark', async () => {
  await mount();
  const css = cssOf();
  expect(css).toContain('clip-path');
  expect(css).toContain('position: absolute');
});

// Accessibility, keyboard, modes
it('RATI-A01: exposes role slider with min, max, now and text', async () => {
  const { base } = await mount({ value: 3 });
  expect(base().getAttribute('role')).toBe('slider');
  expect(base().getAttribute('aria-valuemin')).toBe('0');
  expect(base().getAttribute('aria-valuemax')).toBe('5');
  expect(base().getAttribute('aria-valuenow')).toBe('3');
  expect(base().getAttribute('aria-valuetext')).toBe('3 out of 5');
  expect(base().getAttribute('tabindex')).toBe('0');
});

it('RATI-A01: accessible name comes from label, then aria-label, then the default', async () => {
  const { el, base } = await mount();
  expect(base().getAttribute('aria-label')).toBe('Rating');
  el.label = 'Quality';
  await el.updateComplete;
  expect(base().getAttribute('aria-label')).toBe('Quality');
});

it('RATI-A01: ArrowRight, ArrowUp increase and ArrowLeft, ArrowDown decrease by one step', async () => {
  const { el, key } = await mount({ value: 2 });
  await key('ArrowRight');
  await key('ArrowUp');
  expect(el.getValue()).toBe(4);
  await key('ArrowLeft');
  await key('ArrowDown');
  expect(el.getValue()).toBe(2);
});

it('RATI-A01: arrows move by half steps with allow-half and stop at the bounds', async () => {
  const { el, key } = await mount({ allowHalf: true, value: 4.5 });
  await key('ArrowRight');
  await key('ArrowRight');
  expect(el.getValue()).toBe(5);
  el.value = 0.5;
  await el.updateComplete;
  await key('ArrowLeft');
  await key('ArrowLeft');
  expect(el.getValue()).toBe(0);
});

it('RATI-A01: Home goes to 0 and End to max', async () => {
  const { el, key } = await mount({ value: 2 });
  await key('End');
  expect(el.getValue()).toBe(5);
  await key('Home');
  expect(el.getValue()).toBe(0);
});

it('RATI-A01: PageUp and PageDown move by two steps', async () => {
  const { el, key } = await mount({ value: 2 });
  await key('PageUp');
  expect(el.getValue()).toBe(4);
  await key('PageDown');
  await key('PageDown');
  await key('PageDown');
  expect(el.getValue()).toBe(0);
});

it('RATI-A01: handled keys prevent default and other keys do not', async () => {
  const { base } = await mount();
  const arrow = new KeyboardEvent('keydown', {
    key: 'ArrowRight',
    cancelable: true,
  });
  base().dispatchEvent(arrow);
  expect(arrow.defaultPrevented).toBe(true);
  const tab = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true });
  base().dispatchEvent(tab);
  expect(tab.defaultPrevented).toBe(false);
  const modified = new KeyboardEvent('keydown', {
    key: 'ArrowRight',
    ctrlKey: true,
    cancelable: true,
  });
  base().dispatchEvent(modified);
  expect(modified.defaultPrevented).toBe(false);
});

it('RATI-A01: arrows mirror in right-to-left text', async () => {
  const { el, key } = await mount({ value: 2 });
  el.setAttribute('dir', 'rtl');
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  await key('ArrowLeft');
  expect(el.getValue()).toBe(3);
});

it('RATI-A01: read-only mode keeps focus and value text but ignores input', async () => {
  const { el, base, key, click } = await mount({ readonly: true, value: 2 });
  await key('ArrowRight');
  await click(5);
  expect(el.getValue()).toBe(2);
  expect(base().getAttribute('aria-readonly')).toBe('true');
  expect(base().getAttribute('tabindex')).toBe('0');
  expect(base().getAttribute('aria-valuetext')).toBe('2 out of 5');
});

it('RATI-A01: disabled mode is not focusable, is announced and ignores input', async () => {
  const { el, base, key, click } = await mount({ disabled: true, value: 2 });
  await key('End');
  await click(5);
  expect(el.getValue()).toBe(2);
  expect(base().getAttribute('aria-disabled')).toBe('true');
  expect(base().getAttribute('tabindex')).toBe('-1');
});

it('RATI-A01: focus() moves focus to the slider', async () => {
  const { el, base } = await mount();
  el.focus();
  expect(el.shadowRoot!.activeElement).toBe(base());
});

it('RATI-A01: submits the numeric value and resets to the default', async () => {
  const setFormValue = vi.fn<(value: string | null) => void>();
  // eslint-disable-next-line @typescript-eslint/unbound-method -- restored below.
  const original = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = () =>
    ({ setFormValue }) as unknown as ElementInternals;
  const { el } = await mount({}, { 'default-value': '2' });
  HTMLElement.prototype.attachInternals = original;
  el.setValue(4);
  await el.updateComplete;
  expect(setFormValue).toHaveBeenLastCalledWith('4');
  el.formResetCallback();
  await el.updateComplete;
  expect(el.getValue()).toBe(2);
  el.formStateRestoreCallback('3');
  await el.updateComplete;
  expect(el.getValue()).toBe(3);
  el.formDisabledCallback(true);
  expect(setFormValue).toHaveBeenLastCalledWith(null);
});

it('RATI-A01: a changed defaultValue applies only while the value was never set', async () => {
  const { el } = await mount({}, { 'default-value': '2' });
  el.defaultValue = 3;
  await el.updateComplete;
  expect(el.getValue()).toBe(3);
  el.setValue(1);
  el.defaultValue = 4;
  await el.updateComplete;
  expect(el.getValue()).toBe(1);
});
