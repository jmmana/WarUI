import type { CSSResult } from 'lit';
import { afterEach, expect, it } from 'vitest';
import { WarRating } from './war-rating.js';

async function mount(props: Partial<WarRating> = {}) {
  const el = new WarRating();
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
const hoverOn = async (el: WarRating, item: HTMLElement, clientX: number) => {
  item.dispatchEvent(new MouseEvent('pointermove', { clientX }));
  await el.updateComplete;
};
const leave = async (el: WarRating, base: HTMLElement) => {
  base.dispatchEvent(new MouseEvent('pointerleave'));
  await el.updateComplete;
};
const labelOf = (el: WarRating) =>
  el.shadowRoot!.querySelector('.label')?.textContent;
const glyphOf = (item: HTMLElement) =>
  item.querySelector('path, circle')!.outerHTML;

// F01
it('RATI-A03-F01: selects half and whole increments by pointer half', async () => {
  const { el, items, click } = await mount({ allowHalf: true });
  half(items()[2]!);
  await click(3, 4);
  expect(el.getValue()).toBe(2.5);
  await click(3, 15);
  expect(el.getValue()).toBe(3);
});
it('RATI-A03-F01: emits the exact numeric value in war-change', async () => {
  const { items, click, changes } = await mount({ allowHalf: true });
  half(items()[2]!);
  await click(3, 4);
  expect(changes.at(-1)).toEqual({ value: 2.5, previousValue: 0 });
});
it('RATI-A03-F01: selects 0.5 on the first item and works with themed tokens', async () => {
  const { el, items, click } = await mount({ allowHalf: true });
  half(items()[0]!);
  await click(1, 2);
  expect(el.getValue()).toBe(0.5);
  expect(cssOf()).toContain('var(--war-color-primary');
});

// F02
it('RATI-A03-F02: renders thumb icons in selected and unselected states', async () => {
  const { items } = await mount({ icon: 'thumb', value: 2 });
  expect(items()).toHaveLength(5);
  expect(items()[0]!.dataset.fill).toBe('full');
  expect(items()[3]!.dataset.fill).toBe('none');
  expect(items()[0]!.querySelectorAll('svg')).toHaveLength(2);
});
it('RATI-A03-F02: keeps selection, hover preview and war-change with thumbs', async () => {
  const { el, items, changes, click } = await mount({ icon: 'thumb' });
  await hoverOn(el, items()[3]!, 0);
  expect(items()[3]!.dataset.fill).toBe('full');
  await click(4);
  expect(changes.at(-1)).toEqual({ value: 4, previousValue: 0 });
});
it('RATI-A03-F02: switches between star, heart, thumb and circle with labels intact', async () => {
  const { el, items, base } = await mount({ value: 3 });
  const seen = new Set<string>();
  for (const icon of ['star', 'heart', 'thumb', 'circle'] as const) {
    el.icon = icon;
    await el.updateComplete;
    seen.add(glyphOf(items()[0]!));
    expect(items()[2]!.dataset.label).toBe('3 out of 5');
  }
  expect(seen.size).toBe(4);
  expect(base().getAttribute('role')).toBe('slider');
});

// F03
it('RATI-A03-F03: renders circle indicators in selected and unselected states', async () => {
  const { items } = await mount({ icon: 'circle', value: 3 });
  expect(items()[0]!.querySelector('circle')).not.toBeNull();
  expect(items()[2]!.dataset.fill).toBe('full');
  expect(items()[3]!.dataset.fill).toBe('none');
});
it('RATI-A03-F03: preserves selection, hover preview and war-change with circles', async () => {
  const { el, items, changes, click } = await mount({ icon: 'circle' });
  await hoverOn(el, items()[1]!, 0);
  expect(items()[1]!.dataset.fill).toBe('full');
  await click(5);
  expect(changes.at(-1)).toEqual({ value: 5, previousValue: 0 });
});
it('RATI-A03-F03: supports sm, md and lg sizes with accessible labels', async () => {
  const { el, base, items } = await mount({ icon: 'circle', size: 'sm' });
  expect(base().dataset.size).toBe('sm');
  for (const size of ['md', 'lg'] as const) {
    el.size = size;
    await el.updateComplete;
    expect(base().dataset.size).toBe(size);
  }
  expect(items()[0]!.dataset.label).toBe('1 out of 5');
});

// F04
it('RATI-A03-F04: allows selection in interactive mode', async () => {
  const { el, click, changes } = await mount();
  await click(3);
  expect(el.getValue()).toBe(3);
  expect(changes).toHaveLength(1);
});
it('RATI-A03-F04: blocks user changes in readonly and disabled modes', async () => {
  const { el, click, key, changes } = await mount({ value: 2 });
  for (const mode of ['readonly', 'disabled'] as const) {
    el[mode] = true;
    await el.updateComplete;
    await click(5);
    await key('ArrowRight');
    expect(el.getValue()).toBe(2);
    el[mode] = false;
    await el.updateComplete;
  }
  expect(changes).toHaveLength(0);
});
it('RATI-A03-F04: switches mode immediately, exposes semantics and keeps the value', async () => {
  const { el, base, click } = await mount({ value: 2 });
  el.readonly = true;
  await el.updateComplete;
  expect(base().getAttribute('aria-readonly')).toBe('true');
  expect(base().dataset.interactive).toBe('false');
  el.readonly = false;
  el.disabled = true;
  await el.updateComplete;
  expect(base().getAttribute('aria-disabled')).toBe('true');
  expect(base().getAttribute('aria-readonly')).toBeNull();
  el.disabled = false;
  await el.updateComplete;
  expect(base().dataset.interactive).toBe('true');
  await click(4);
  expect(el.getValue()).toBe(4);
});

// F05
it('RATI-A03-F05: clears the hover preview when the pointer leaves', async () => {
  const { el, items, base } = await mount({ value: 2 });
  await hoverOn(el, items()[4]!, 0);
  expect(items()[4]!.dataset.fill).toBe('full');
  await leave(el, base());
  expect(items()[4]!.dataset.fill).toBe('none');
  expect(items()[1]!.dataset.fill).toBe('full');
});
it('RATI-A03-F05: leaves the committed value unchanged and emits hover-change null', async () => {
  const { el, items, base, changes } = await mount({ value: 2 });
  const hovers: (number | null)[] = [];
  el.addEventListener('war-hover-change', (e) =>
    hovers.push(
      (e as CustomEvent<{ hoverValue: number | null }>).detail.hoverValue,
    ),
  );
  await hoverOn(el, items()[4]!, 0);
  await leave(el, base());
  expect(hovers).toEqual([5, null]);
  expect(el.getValue()).toBe(2);
  expect(changes).toHaveLength(0);
});
it('RATI-A03-F05: keeps aria-valuenow on the committed value while hovering and after a quick leave', async () => {
  const { el, items, base } = await mount({ value: 2 });
  await hoverOn(el, items()[4]!, 0);
  expect(base().getAttribute('aria-valuenow')).toBe('2');
  await leave(el, base());
  await leave(el, base());
  expect(base().getAttribute('aria-valuenow')).toBe('2');
});

// F06
it('RATI-A03-F06: clear() resets the value to 0', async () => {
  const { el } = await mount({ value: 4 });
  el.clear();
  await el.updateComplete;
  expect(el.getValue()).toBe(0);
});
it('RATI-A03-F06: clear() emits war-change with value and previousValue', async () => {
  const { el, changes } = await mount({ value: 4 });
  el.clear();
  expect(changes).toEqual([{ value: 0, previousValue: 4 }]);
});
it('RATI-A03-F06: clear() on 0 emits nothing and updates the slider state after clearing', async () => {
  const { el, base, changes } = await mount({ value: 0 });
  el.clear();
  expect(changes).toHaveLength(0);
  el.value = 3;
  await el.updateComplete;
  el.clear();
  await el.updateComplete;
  expect(base().getAttribute('aria-valuenow')).toBe('0');
  expect(base().getAttribute('aria-valuetext')).toBe('0 out of 5');
});

// F07
it('RATI-A03-F07: renders the updated item count immediately when max changes', async () => {
  const { el, items } = await mount({ value: 3 });
  el.max = 10;
  await el.updateComplete;
  expect(items()).toHaveLength(10);
  el.max = 3;
  await el.updateComplete;
  expect(items()).toHaveLength(3);
});
it('RATI-A03-F07: preserves value when it fits and clamps when above max', async () => {
  const { el } = await mount({ value: 3 });
  el.max = 10;
  await el.updateComplete;
  el.max = 5;
  await el.updateComplete;
  expect(el.getValue()).toBe(3);
  el.max = 2;
  await el.updateComplete;
  expect(el.getValue()).toBe(2);
  el.max = 5;
  await el.updateComplete;
  expect(el.getValue()).toBe(2);
});
it('RATI-A03-F07: updates item labels and keeps a single tab stop', async () => {
  const { el, items, base } = await mount({ value: 3 });
  el.max = 10;
  await el.updateComplete;
  expect(items()[2]!.dataset.label).toBe('3 out of 10');
  expect(base().getAttribute('aria-valuemax')).toBe('10');
  expect(base().getAttribute('tabindex')).toBe('0');
  expect(el.shadowRoot!.querySelectorAll('[tabindex]')).toHaveLength(1);
});

// F08
it('RATI-A03-F08: applies the active, inactive and hover color tokens', () => {
  const css = cssOf();
  expect(css).toContain('--war-rating-active-color');
  expect(css).toContain('--war-rating-inactive-color');
  expect(css).toContain('--war-rating-hover-color');
});
it('RATI-A03-F08: marks hovering so the hover color applies and clears it on leave', async () => {
  const { el, items, base } = await mount({ value: 1 });
  expect(base().hasAttribute('data-hovering')).toBe(false);
  await hoverOn(el, items()[3]!, 0);
  expect(base().hasAttribute('data-hovering')).toBe(true);
  await leave(el, base());
  expect(base().hasAttribute('data-hovering')).toBe(false);
});
it('RATI-A03-F08: tokens update live, fall back to theme tokens and keep half fills', async () => {
  const { el, items } = await mount({ allowHalf: true, value: 2.5 });
  el.style.setProperty('--war-rating-active-color', 'oklch(0.6 0.2 150)');
  expect(el.style.getPropertyValue('--war-rating-active-color')).toBe(
    'oklch(0.6 0.2 150)',
  );
  expect(items()[2]!.dataset.fill).toBe('half');
  expect(cssOf()).toContain('var(--war-color-primary');
  expect(cssOf()).toContain('forced-colors: active');
});

// F09
it('RATI-A03-F09: steps by 0.5 with the arrow keys', async () => {
  const { el, key } = await mount({ allowHalf: true });
  for (let i = 0; i < 5; i++) await key('ArrowRight');
  expect(el.getValue()).toBe(2.5);
  await key('ArrowUp');
  expect(el.getValue()).toBe(3);
  await key('ArrowLeft');
  await key('ArrowDown');
  expect(el.getValue()).toBe(2);
});
it('RATI-A03-F09: clamps at 0 and max and reaches max from 4.5', async () => {
  const { el, key } = await mount({ allowHalf: true, value: 4.5 });
  await key('ArrowRight');
  expect(el.getValue()).toBe(5);
  await key('ArrowRight');
  expect(el.getValue()).toBe(5);
  el.value = 0;
  await el.updateComplete;
  await key('ArrowLeft');
  expect(el.getValue()).toBe(0);
});
it('RATI-A03-F09: emits war-change with half-step values and updates ARIA', async () => {
  const { base, key, changes } = await mount({ allowHalf: true });
  await key('ArrowRight');
  await key('ArrowRight');
  await key('ArrowRight');
  expect(changes.map((c) => c.value)).toEqual([0.5, 1, 1.5]);
  expect(base().getAttribute('aria-valuenow')).toBe('1.5');
  expect(base().getAttribute('aria-valuetext')).toBe('1.5 out of 5');
});

// F10
it('RATI-A03-F10: keeps value, hover and flags isolated per instance', async () => {
  const a = await mount({ value: 1 });
  const b = await mount({ value: 2, readonly: true });
  await b.click(4);
  await a.click(5);
  expect(a.el.getValue()).toBe(5);
  expect(b.el.getValue()).toBe(2);
  await hoverOn(a.el, a.items()[0]!, 0);
  expect(b.base().hasAttribute('data-hovering')).toBe(false);
  expect(b.el.readonly).toBe(true);
  expect(a.el.readonly).toBe(false);
});
it('RATI-A03-F10: emits war-change only from the interacted instance', async () => {
  const a = await mount();
  const b = await mount();
  const c = await mount({ disabled: true });
  await b.click(4);
  expect(a.changes).toHaveLength(0);
  expect(b.changes).toEqual([{ value: 4, previousValue: 0 }]);
  expect(c.changes).toHaveLength(0);
  await b.key('ArrowLeft');
  expect(a.el.getValue()).toBe(0);
});
it('RATI-A03-F10: keeps ARIA and the tab stop isolated per group', async () => {
  const a = await mount({ value: 1, label: 'A' });
  const b = await mount({ value: 4, label: 'B', disabled: true });
  expect(a.base().getAttribute('aria-valuenow')).toBe('1');
  expect(b.base().getAttribute('aria-valuenow')).toBe('4');
  expect(a.base().getAttribute('tabindex')).toBe('0');
  expect(b.base().getAttribute('tabindex')).toBe('-1');
  expect(a.base().getAttribute('aria-label')).toBe('A');
});

// F11
it('RATI-A03-F11: displays a numeric value / max readout with show-label', async () => {
  const { el } = await mount({ allowHalf: true, value: 4.5, showLabel: true });
  expect(labelOf(el)).toBe('4.5 / 5');
});
it('RATI-A03-F11: updates the readout when value, max or tooltips change', async () => {
  const { el } = await mount({ value: 4, showLabel: true });
  expect(labelOf(el)).toBe('4 / 5');
  el.max = 10;
  await el.updateComplete;
  expect(labelOf(el)).toBe('4 / 10');
  el.value = 7;
  await el.updateComplete;
  expect(labelOf(el)).toBe('7 / 10');
  el.tooltips = ['a', 'b', 'c', 'd', 'e', 'f', 'Great'];
  await el.updateComplete;
  expect(labelOf(el)).toBe('Great');
});
it('RATI-A03-F11: hides the readout without show-label and shows 0 / max at zero', async () => {
  const { el } = await mount({ value: 0, showLabel: true });
  expect(labelOf(el)).toBe('0 / 5');
  el.showLabel = false;
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.label')).toBeNull();
});

// F12
it('RATI-A03-F12: combines allow-half, allow-clear, show-label and war-change', async () => {
  const { el, items, click } = await mount({
    allowHalf: true,
    allowClear: true,
    showLabel: true,
  });
  half(items()[3]!);
  await click(4, 4);
  expect(el.getValue()).toBe(3.5);
  expect(labelOf(el)).toBe('3.5 / 5');
  await click(4, 4);
  expect(el.getValue()).toBe(0);
  expect(labelOf(el)).toBe('0 / 5');
});
it('RATI-A03-F12: emits accurate payloads across selection and clearing', async () => {
  const { items, click, changes } = await mount({
    allowHalf: true,
    allowClear: true,
  });
  half(items()[2]!);
  await click(3, 4);
  await click(3, 4);
  await click(3, 15);
  expect(changes).toEqual([
    { value: 2.5, previousValue: 0 },
    { value: 0, previousValue: 2.5 },
    { value: 3, previousValue: 0 },
  ]);
});
it('RATI-A03-F12: keeps labels, slider state and keyboard working across modes', async () => {
  const { el, base, items, key } = await mount({
    allowHalf: true,
    allowClear: true,
    showLabel: true,
    value: 2.5,
  });
  expect(base().getAttribute('aria-valuenow')).toBe('2.5');
  expect(items()[2]!.dataset.label).toBe('3 out of 5');
  await key('ArrowRight');
  expect(labelOf(el)).toBe('3 / 5');
  await key('Home');
  expect(el.getValue()).toBe(0);
});
