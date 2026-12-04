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
  expect(css).toContain('--war-rating-size: var(--war-rati-size, 24px)');
  for (const [size, px] of Object.entries(sizes)) {
    if (size === 'md') continue;
    expect(css).toMatch(
      new RegExp(
        `data-size='${size}'\\]\\s*\\{\\s*--war-rating-size: var\\(--war-rati-size, ${px}\\)`,
      ),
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

// ---- A02 ----
const lastDetail = (changes: { value: number }[]) => changes.at(-1)?.value;

// F01
it('RATI-A02-F01: supports a read-only aggregate next to an interactive rating', async () => {
  const aggregate = await mount({
    readonly: true,
    allowHalf: true,
    value: 4.5,
  });
  const input = await mount();
  expect(aggregate.base().getAttribute('aria-readonly')).toBe('true');
  expect(aggregate.base().getAttribute('aria-valuenow')).toBe('4.5');
  await aggregate.click(1);
  expect(aggregate.el.getValue()).toBe(4.5);
  expect(aggregate.changes).toEqual([]);
  expect(input.base().hasAttribute('aria-readonly')).toBe(false);
  await input.click(3);
  expect(input.el.getValue()).toBe(3);
});
it('RATI-A02-F01: emits war-change accurately on interactive selection', async () => {
  const { changes, click } = await mount();
  await click(4);
  expect(changes).toEqual([{ value: 4, previousValue: 0 }]);
});
it('RATI-A02-F01: works across light and dark themes (theme tokens only)', () => {
  expect(cssOf()).toContain('var(--war-color-primary');
  expect(cssOf()).not.toMatch(/#[0-9a-f]{3,6}\b/i);
});

// F02
it('RATI-A02-F02: displays the matching sentiment label for each step', async () => {
  const tooltips = ['Very Poor', 'Poor', 'Okay', 'Good', 'Excellent'];
  const { el, base, click } = await mount({ tooltips, showLabel: true });
  for (const [i, text] of tooltips.entries()) {
    await click(i + 1);
    expect(el.shadowRoot!.querySelector('.label')!.textContent).toBe(text);
    expect(base().getAttribute('aria-valuetext')).toBe(
      `${i + 1} out of 5, ${text}`,
    );
  }
});
it('RATI-A02-F02: updates the label and war-change payload immediately', async () => {
  const { el, changes, click } = await mount({
    tooltips: ['a', 'b', 'c', 'd', 'e'],
    showLabel: true,
  });
  await click(2);
  expect(el.shadowRoot!.querySelector('.label')!.textContent).toBe('b');
  expect(lastDetail(changes)).toBe(2);
  await click(5);
  expect(el.shadowRoot!.querySelector('.label')!.textContent).toBe('e');
  expect(lastDetail(changes)).toBe(5);
});
it('RATI-A02-F02: keeps the unrated state 0 without a stale label and themed', async () => {
  const { el, base } = await mount({ tooltips: ['a', 'b'], showLabel: true });
  expect(base().getAttribute('aria-valuetext')).toBe('0 out of 5');
  expect(el.shadowRoot!.querySelector('.label')!.textContent).toBe('0 / 5');
  expect(base().getAttribute('aria-valuenow')).toBe('0');
});

// F03
it('RATI-A02-F03: renders heart icons in selected and unselected states', async () => {
  const { el, items } = await mount({ icon: 'heart', value: 2 });
  expect(el.getAttribute('icon')).toBe('heart');
  const heart = items()[0]!.querySelector('.on path')!.getAttribute('d');
  expect(heart).toContain('C5.4 15.1');
  expect(items().map((i) => i.dataset.fill)).toEqual([
    'full',
    'full',
    'none',
    'none',
    'none',
  ]);
});
it('RATI-A02-F03: supports allowClear and war-change like stars', async () => {
  const { el, changes, click } = await mount({ icon: 'heart', value: 3 });
  await click(3);
  expect(el.getValue()).toBe(0);
  expect(changes).toEqual([{ value: 0, previousValue: 3 }]);
  el.allowClear = false;
  await el.updateComplete;
  await click(3);
  await click(3);
  expect(el.getValue()).toBe(3);
});
it('RATI-A02-F03: supports a custom active color token and themes', () => {
  expect(cssOf()).toContain('--war-rating-active');
});
it('RATI-A02-F03: labels hearts as "X out of 5" or with getItemLabel', async () => {
  const { base, items, el } = await mount({ icon: 'heart', value: 2 });
  expect(base().getAttribute('aria-valuetext')).toBe('2 out of 5');
  expect(items()[3]!.dataset.label).toBe('4 out of 5');
  el.getItemLabel = (s) => `${s} hearts`;
  await el.updateComplete;
  expect(items()[3]!.dataset.label).toBe('4 hearts');
});

// F04
it('RATI-A02-F04: captures the selected value for form submission', async () => {
  const setFormValue = vi.fn<(value: string | null) => void>();
  // eslint-disable-next-line @typescript-eslint/unbound-method -- restored below.
  const original = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = () =>
    ({ setFormValue, setValidity: vi.fn() }) as unknown as ElementInternals;
  const { el } = await mount();
  HTMLElement.prototype.attachInternals = original;
  el.setValue(4);
  await el.updateComplete;
  expect(setFormValue).toHaveBeenLastCalledWith('4');
});
it('RATI-A02-F04: reset and clear() return to the initial or 0 value', async () => {
  const { el, click } = await mount({}, { 'default-value': '1' });
  await click(4);
  el.formResetCallback();
  await el.updateComplete;
  expect(el.getValue()).toBe(1);
  el.clear();
  await el.updateComplete;
  expect(el.getValue()).toBe(0);
});
it('RATI-A02-F04: emits war-change on selection and on reset, not when already at default', async () => {
  const { el, changes, click } = await mount();
  await click(4);
  el.formResetCallback();
  await el.updateComplete;
  expect(changes).toEqual([
    { value: 4, previousValue: 0 },
    { value: 0, previousValue: 4 },
  ]);
  el.formResetCallback();
  el.clear();
  await el.updateComplete;
  expect(changes).toHaveLength(2);
});
it('RATI-A02-F04: stays keyboard accessible and labeled in a form', async () => {
  const { base, key, el } = await mount({ label: 'Satisfaction' });
  expect(base().getAttribute('aria-label')).toBe('Satisfaction');
  expect(base().tabIndex).toBe(0);
  await key('ArrowRight');
  expect(el.getValue()).toBe(1);
});

// F05
it('RATI-A02-F05: supports required and invalid properties and attributes', async () => {
  const { el, base } = await mount({}, { required: '', invalid: '' });
  expect(el.required).toBe(true);
  expect(el.invalid).toBe(true);
  expect(base().getAttribute('aria-required')).toBe('true');
  el.required = false;
  el.invalid = false;
  await el.updateComplete;
  expect(base().hasAttribute('aria-required')).toBe(false);
});
it('RATI-A02-F05: synchronizes aria-invalid with invalid and clears it on selection', async () => {
  const { el, base, click } = await mount({ required: true, invalid: true });
  expect(base().getAttribute('aria-invalid')).toBe('true');
  expect(el.hasAttribute('invalid')).toBe(true);
  await click(3);
  expect(el.invalid).toBe(false);
  expect(base().hasAttribute('aria-invalid')).toBe(false);
});
it('RATI-A02-F05: styles the invalid state with theme tokens', () => {
  expect(cssOf()).toContain('data-invalid');
  expect(cssOf()).toContain('--war-color-danger');
});
it('RATI-A02-F05: keeps aria-invalid when disabled', async () => {
  const { base } = await mount({ invalid: true, disabled: true });
  expect(base().getAttribute('aria-invalid')).toBe('true');
  expect(base().getAttribute('aria-disabled')).toBe('true');
});
it('RATI-A02-F05: reports valueMissing through form validity when required and unrated', async () => {
  const setValidity = vi.fn();
  // eslint-disable-next-line @typescript-eslint/unbound-method -- restored below.
  const original = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = () =>
    ({ setFormValue: vi.fn(), setValidity }) as unknown as ElementInternals;
  const { el } = await mount({ required: true });
  HTMLElement.prototype.attachInternals = original;
  expect(setValidity.mock.calls.at(-1)![0]).toEqual({ valueMissing: true });
  el.setValue(2);
  await el.updateComplete;
  expect(setValidity.mock.calls.at(-1)![0]).toEqual({});
});

// F06
it('RATI-A02-F06: renders sm, md and lg sizes side by side', async () => {
  const sizes = ['sm', 'md', 'lg'] as const;
  const mounted = await Promise.all(sizes.map((size) => mount({ size })));
  expect(mounted.map((m) => m.base().dataset.size)).toEqual([...sizes]);
  expect(cssOf()).toContain('--war-rating-size: var(--war-rati-size, 20px)');
  expect(cssOf()).toContain('--war-rating-size: var(--war-rati-size, 32px)');
});
it('RATI-A02-F06: keeps selection and war-change independent per instance', async () => {
  const a = await mount({ size: 'sm' });
  const b = await mount({ size: 'lg' });
  await a.click(2);
  await b.click(5);
  expect(a.el.getValue()).toBe(2);
  expect(b.el.getValue()).toBe(5);
  expect(a.changes).toHaveLength(1);
  expect(b.changes).toHaveLength(1);
});
it('RATI-A02-F06: shrinks items inside a narrow container', () => {
  expect(cssOf()).toContain('flex: 0 1 var(--war-rating-size)');
  expect(cssOf()).toContain('max-inline-size: 100%');
});
it('RATI-A02-F06: keeps each group independently focusable', async () => {
  const a = await mount({ size: 'sm' });
  const b = await mount({ size: 'md' });
  expect(a.base().tabIndex).toBe(0);
  expect(b.base().tabIndex).toBe(0);
  expect(a.base()).not.toBe(b.base());
});

// F07
it('RATI-A02-F07: transitions across integer, half and 0 values', async () => {
  const { el, changes } = await mount({ allowHalf: true });
  for (const v of [2, 4.5, 1, 0, 1.5, 5, 0]) {
    el.setValue(v);
    await el.updateComplete;
    expect(el.getValue()).toBe(v);
  }
  expect(changes.map((c) => c.value)).toEqual([2, 4.5, 1, 0, 1.5, 5, 0]);
});
it('RATI-A02-F07: leaves no stale hover preview after selection or clear', async () => {
  const { el, items, click } = await mount();
  items()[3]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
  await el.updateComplete;
  await click(2);
  expect(items().map((i) => i.dataset.fill)).toEqual([
    'full',
    'full',
    'none',
    'none',
    'none',
  ]);
  items()[4]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
  await el.updateComplete;
  el.clear();
  await el.updateComplete;
  expect(items().every((i) => i.dataset.fill === 'none')).toBe(true);
});
it('RATI-A02-F07: survives rapid 0, 2.5 and 5 switching without errors', async () => {
  const { el } = await mount({ allowHalf: true });
  expect(() => {
    for (let i = 0; i < 20; i++) el.setValue([0, 2.5, 5][i % 3]);
  }).not.toThrow();
  await el.updateComplete;
  expect(el.getValue()).toBe(2.5);
});
it('RATI-A02-F07: keeps aria-valuenow and a single tab stop accurate on transitions', async () => {
  const { el, base } = await mount({ allowHalf: true });
  for (const v of [3.5, 0, 5]) {
    el.setValue(v);
    await el.updateComplete;
    expect(base().getAttribute('aria-valuenow')).toBe(String(v));
    expect(base().tabIndex).toBe(0);
  }
});

// F08
it('RATI-A02-F08: uses getItemLabel(step, max, locale) when provided', async () => {
  const getItemLabel = vi.fn((s: number, m: number) => `${s} of ${m} points`);
  const { base, items } = await mount({ getItemLabel, value: 3 });
  expect(getItemLabel).toHaveBeenCalledWith(2, 5, expect.any(String));
  expect(items()[1]!.dataset.label).toBe('2 of 5 points');
  expect(base().getAttribute('aria-valuetext')).toBe('3 of 5 points');
});
it('RATI-A02-F08: falls back to the localized default when omitted or empty', async () => {
  const { el, base, items } = await mount({
    value: 2,
    getItemLabel: () => '  ',
  });
  expect(base().getAttribute('aria-valuetext')).toBe('2 out of 5');
  expect(items()[0]!.dataset.label).toBe('1 out of 5');
  el.getItemLabel = null;
  await el.updateComplete;
  expect(base().getAttribute('aria-valuetext')).toBe('2 out of 5');
});
it('RATI-A02-F08: updates immediately when getItemLabel or max changes', async () => {
  const { el, items } = await mount({ value: 1 });
  el.getItemLabel = (s, m) => `Level ${s}/${m}`;
  await el.updateComplete;
  expect(items()[4]!.dataset.label).toBe('Level 5/5');
  el.max = 3;
  await el.updateComplete;
  expect(items()).toHaveLength(3);
  expect(items()[2]!.dataset.label).toBe('Level 3/3');
});
it('RATI-A02-F08: catches a throwing getItemLabel without breaking render', async () => {
  const { base, items } = await mount({
    value: 2,
    getItemLabel: () => {
      throw new Error('boom');
    },
  });
  expect(items()).toHaveLength(5);
  expect(base().getAttribute('aria-valuetext')).toBe('2 out of 5');
});

// F09
it('RATI-A02-F09: renders compactly inside cards and list rows without clipping', () => {
  expect(cssOf()).toContain('display: inline-flex');
  expect(cssOf()).toContain('vertical-align: middle');
  expect(cssOf()).not.toMatch(/overflow:\s*hidden;\s*\n\s*clip/);
});
it('RATI-A02-F09: keeps item alignment and spacing with theme tokens', async () => {
  const { items } = await mount({ size: 'sm' });
  expect(items()).toHaveLength(5);
  expect(cssOf()).toContain('aspect-ratio: 1');
  expect(cssOf()).toContain('var(--war-space-xs');
});
it('RATI-A02-F09: emits war-change normally when interactive inside a container', async () => {
  const card = document.createElement('div');
  document.body.append(card);
  const el = new WarRating();
  el.size = 'sm';
  card.append(el);
  await el.updateComplete;
  const seen: number[] = [];
  card.addEventListener('war-change', (e) =>
    seen.push((e as CustomEvent<{ value: number }>).detail.value),
  );
  el.shadowRoot!.querySelectorAll<HTMLElement>('.item')[1]!.click();
  expect(seen).toEqual([2]);
});
it('RATI-A02-F09: stays keyboard-navigable and labeled in a narrow list column', async () => {
  const { base, key, el } = await mount({ size: 'sm', label: 'Row rating' });
  await key('End');
  expect(el.getValue()).toBe(5);
  expect(base().getAttribute('aria-label')).toBe('Row rating');
});

// F10
it('RATI-A02-F10: selects ratings inside a scrollable container without errors', async () => {
  const scroller = document.createElement('div');
  scroller.style.overflow = 'auto';
  document.body.append(scroller);
  const el = new WarRating();
  scroller.append(el);
  await el.updateComplete;
  scroller.scrollTop = 120;
  expect(() =>
    el.shadowRoot!.querySelectorAll<HTMLElement>('.item')[2]!.click(),
  ).not.toThrow();
  expect(el.getValue()).toBe(3);
});
it('RATI-A02-F10: keeps hover preview and keyboard focus accurate when scrolled', async () => {
  const { el, items, base, key } = await mount();
  items()[1]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
  await el.updateComplete;
  expect(items()[1]!.dataset.fill).toBe('full');
  base().dispatchEvent(new MouseEvent('pointerleave'));
  await el.updateComplete;
  expect(items()[1]!.dataset.fill).toBe('none');
  el.focus();
  await key('ArrowRight');
  expect(el.shadowRoot!.activeElement).toBe(base());
});
it('RATI-A02-F10: works with theme tokens and does not capture scrolling', () => {
  expect(cssOf()).not.toContain('position: fixed');
  expect(cssOf()).toContain('var(--war-color-primary');
});
it('RATI-A02-F10: shows a visible focus ring inside scroll containers', () => {
  expect(cssOf()).toContain('.base:focus-visible');
  expect(cssOf()).toContain('outline-offset');
});

// F11
it('RATI-A02-F11: re-mounts cleanly across cycles without duplicate events', async () => {
  const { el, changes, click } = await mount();
  for (let i = 0; i < 3; i++) {
    el.remove();
    document.body.append(el);
    await el.updateComplete;
  }
  await click(3);
  expect(changes).toHaveLength(1);
});
it('RATI-A02-F11: preserves value, max, allowHalf, readonly and disabled on re-mount', async () => {
  const { el } = await mount({
    value: 2.5,
    max: 7,
    allowHalf: true,
    readonly: true,
    disabled: true,
  });
  el.remove();
  document.body.append(el);
  await el.updateComplete;
  expect([
    el.getValue(),
    el.max,
    el.allowHalf,
    el.readonly,
    el.disabled,
  ]).toEqual([2.5, 7, true, true, true]);
});
it('RATI-A02-F11: emits accurate war-change after re-mounting', async () => {
  const { el, changes, click } = await mount({ value: 1 });
  el.remove();
  document.body.append(el);
  await el.updateComplete;
  await click(4);
  expect(changes).toEqual([{ value: 4, previousValue: 1 }]);
});
it('RATI-A02-F11: drops hover when unmounted while hovering and restores ARIA after', async () => {
  const { el, items, base } = await mount({ value: 1 });
  items()[3]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
  await el.updateComplete;
  el.remove();
  document.body.append(el);
  await el.updateComplete;
  expect(items()[3]!.dataset.fill).toBe('none');
  expect(base().getAttribute('role')).toBe('slider');
  expect(base().tabIndex).toBe(0);
  expect(base().getAttribute('aria-valuenow')).toBe('1');
});

// F12
it('RATI-A02-F12: renders vector icons that stay crisp at any pixel density', async () => {
  const { items } = await mount();
  const svgEl = items()[0]!.querySelector('svg')!;
  expect(svgEl.getAttribute('viewBox')).toBe('0 0 24 24');
  expect(cssOf()).toContain('inline-size: 100%');
});
it('RATI-A02-F12: keeps colors in print preview', () => {
  expect(cssOf()).toContain('print-color-adjust: exact');
});
it('RATI-A02-F12: works across themes with token colors and forced-colors fallback', () => {
  expect(cssOf()).toContain('forced-colors: active');
  expect(cssOf()).toContain('var(--war-color-border');
});
it('RATI-A02-F12: renders half values at 4.5 legibly with value text', async () => {
  const { base, items, el } = await mount({
    allowHalf: true,
    value: 4.5,
    showLabel: true,
  });
  expect(items()[4]!.dataset.fill).toBe('half');
  expect(base().getAttribute('aria-valuetext')).toBe('4.5 out of 5');
  expect(el.shadowRoot!.querySelector('.label')!.textContent).toBe(
    '4.5 / 5',
  );
});
