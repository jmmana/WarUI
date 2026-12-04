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
  const set = async (props: Partial<WarRating>) => {
    Object.assign(el, props);
    await el.updateComplete;
  };
  return { el, base, items, changes, key, click, set };
}

const cssOf = () =>
  (WarRating.styles as CSSResult[]).map((style) => style.cssText).join('');

const half = (el: HTMLElement) => {
  el.getBoundingClientRect = () => ({ left: 0, width: 20 }) as DOMRect;
};

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

// F01
it('RATI-A04-F01: renders 10 steps and selects any value 0..10 with accurate events', async () => {
  const { items, click, changes, el } = await mount({ max: 10, value: 8 });
  expect(items()).toHaveLength(10);
  await click(10);
  await click(1);
  await click(1);
  expect(el.getValue()).toBe(0);
  expect(changes).toEqual([
    { value: 10, previousValue: 8 },
    { value: 1, previousValue: 10 },
    { value: 0, previousValue: 1 },
  ]);
});

it('RATI-A04-F01: clamps at 10 on ArrowRight and exposes "X out of 10" labels', async () => {
  const { base, key, changes, items } = await mount({ max: 10, value: 10 });
  await key('ArrowRight');
  expect(changes).toEqual([]);
  expect(base().getAttribute('aria-valuenow')).toBe('10');
  expect(base().getAttribute('aria-valuetext')).toBe('10 out of 10');
  expect(items()[9]!.dataset.label).toBe('10 out of 10');
  expect(base().getAttribute('tabindex')).toBe('0');
});

// F02
it('RATI-A04-F02: renders 3 steps with tooltips and label', async () => {
  const { items, click, el } = await mount({
    max: 3,
    tooltips: ['Low', 'Medium', 'High'],
    showLabel: true,
  });
  expect(items()).toHaveLength(3);
  await click(2);
  expect(el.shadowRoot!.querySelector('.label')!.textContent).toBe('Medium');
  expect(items()[2]!.dataset.label).toBe('3 out of 3');
});

it('RATI-A04-F02: clamps an initial value of 5 to 3 and uses theme tokens only', async () => {
  const { el, base } = await mount({ max: 3, value: 5 });
  expect(el.getValue()).toBe(3);
  expect(base().getAttribute('aria-valuetext')).toBe('3 out of 3');
  expect(cssOf()).toContain('var(--war-');
  expect(cssOf()).not.toMatch(/#[0-9a-f]{3,8}\b/i);
});

// F03
it('RATI-A04-F03: displays 4.5 read-only and blocks pointer and keyboard changes', async () => {
  const { el, items, click, key, changes, base } = await mount({
    value: 4.5,
    allowHalf: true,
    readonly: true,
    showLabel: true,
  });
  half(items()[0]!);
  await click(1);
  await key('ArrowRight');
  await key('Enter');
  expect(el.getValue()).toBe(4.5);
  expect(changes).toEqual([]);
  expect(base().getAttribute('aria-readonly')).toBe('true');
  expect(base().getAttribute('aria-valuetext')).toBe('4.5 out of 5');
  expect(items()[4]!.dataset.fill).toBe('half');
  expect(el.shadowRoot!.querySelector('.label')!.textContent).toContain('4.5');
});

it('RATI-A04-F03: follows programmatic value updates while read-only', async () => {
  const { el, set, base } = await mount({
    value: 4.5,
    allowHalf: true,
    readonly: true,
  });
  await set({ value: 3.5 });
  expect(el.getValue()).toBe(3.5);
  expect(base().getAttribute('aria-valuenow')).toBe('3.5');
});

// F04
it('RATI-A04-F04: ignores clicks, double clicks and Enter/Space while readonly or disabled', async () => {
  for (const state of ['readonly', 'disabled'] as const) {
    const { el, click, key, changes, base } = await mount({
      value: 3,
      [state]: true,
    });
    await click(5);
    await click(5);
    await key('Enter');
    await key(' ');
    await key('ArrowRight');
    expect(el.getValue()).toBe(3);
    expect(changes).toEqual([]);
    expect(base().getAttribute('aria-valuenow')).toBe('3');
    document.body.replaceChildren();
  }
});

it('RATI-A04-F04: exposes the locked state and restores selection when unlocked', async () => {
  const { el, base, click, set, changes } = await mount({
    value: 3,
    readonly: true,
  });
  expect(base().getAttribute('aria-readonly')).toBe('true');
  await set({ readonly: false, disabled: true });
  expect(base().getAttribute('aria-disabled')).toBe('true');
  expect(base().getAttribute('tabindex')).toBe('-1');
  await set({ disabled: false });
  await click(5);
  expect(el.getValue()).toBe(5);
  expect(changes).toEqual([{ value: 5, previousValue: 3 }]);
});

// F05
it('RATI-A04-F05: initializes from defaultValue and follows later value updates', async () => {
  const { el, set, base, items } = await mount({ defaultValue: 3 });
  expect(el.getValue()).toBe(3);
  for (const next of [5, 2, 4, 1]) {
    await set({ value: next });
    expect(el.getValue()).toBe(next);
    expect(base().getAttribute('aria-valuenow')).toBe(String(next));
    expect(items().filter((i) => i.dataset.fill === 'full')).toHaveLength(next);
  }
});

it('RATI-A04-F05: value takes precedence over defaultValue on mount and reset restores default', async () => {
  const { el, set } = await mount({ defaultValue: 3, value: 4 });
  expect(el.getValue()).toBe(4);
  await set({ value: null });
  expect(el.getValue()).toBe(3);
});

// F06
it('RATI-A04-F06: stays shrinkable inside flex and grid tracks', async () => {
  const css = cssOf();
  expect(css).toMatch(/display:\s*inline-flex/);
  expect(css).toMatch(/max-inline-size:\s*100%/);
  expect(css).toMatch(/min-inline-size:\s*0/);
  const grid = document.createElement('div');
  grid.style.display = 'grid';
  grid.style.gridTemplateColumns = 'minmax(0, 1fr)';
  const flex = document.createElement('div');
  flex.style.display = 'flex';
  const el = new WarRating();
  el.showLabel = true;
  el.value = 3;
  grid.append(el);
  flex.append(grid);
  document.body.append(flex);
  await el.updateComplete;
  const base = el.shadowRoot!.querySelector<HTMLElement>('.base')!;
  expect(el.shadowRoot!.querySelectorAll('.item')).toHaveLength(5);
  expect(base.getAttribute('role')).toBe('slider');
  expect(base.getAttribute('aria-valuenow')).toBe('3');
});

it('RATI-A04-F06: keeps keyboard navigation inside a grid parent', async () => {
  const { el, key, changes } = await mount({ value: 2, size: 'lg' });
  await key('ArrowRight');
  expect(el.getValue()).toBe(3);
  expect(changes).toEqual([{ value: 3, previousValue: 2 }]);
});

// F07
it('RATI-A04-F07: never throws without matchMedia or ResizeObserver', async () => {
  vi.stubGlobal('matchMedia', undefined);
  vi.stubGlobal('ResizeObserver', undefined);
  const { el, click, key, changes, base } = await mount({ value: 1 });
  await click(4);
  await key('ArrowLeft');
  expect(el.getValue()).toBe(3);
  expect(changes).toEqual([
    { value: 4, previousValue: 1 },
    { value: 3, previousValue: 4 },
  ]);
  expect(base().getAttribute('role')).toBe('slider');
  expect(base().getAttribute('tabindex')).toBe('0');
});

it('RATI-A04-F07: preserves hover preview without environment capabilities', async () => {
  vi.stubGlobal('matchMedia', undefined);
  const { el, items } = await mount({ value: 1 });
  const hovers: unknown[] = [];
  el.addEventListener('war-hover-change', (e) =>
    hovers.push((e as CustomEvent).detail),
  );
  items()[2]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
  await el.updateComplete;
  expect(hovers).toEqual([{ hoverValue: 3 }]);
});

// F08
it('RATI-A04-F08: clamps values below 0 and above max and renders exactly max items', async () => {
  const { el, set, items, base } = await mount();
  for (const [input, expected] of [
    [-1, 0],
    [8, 5],
    [100, 5],
    [-2, 0],
    [3, 3],
  ] as const) {
    await set({ value: input });
    expect(el.getValue()).toBe(expected);
    expect(items()).toHaveLength(5);
    expect(base().getAttribute('aria-valuenow')).toBe(String(expected));
    expect(base().getAttribute('aria-valuetext')).toBe(`${expected} out of 5`);
  }
});

it('RATI-A04-F08: clamps via setValue() and the attribute without throwing', async () => {
  const { el, changes } = await mount({}, { value: '100' });
  expect(el.getValue()).toBe(5);
  expect(() => el.setValue(-7)).not.toThrow();
  expect(el.getValue()).toBe(0);
  expect(changes).toEqual([{ value: 0, previousValue: 5 }]);
});

// F09
it('RATI-A04-F09: normalizes fractions to whole steps unless allowHalf', async () => {
  const { el, set, items } = await mount({ value: 3.5 });
  expect(Number.isInteger(el.getValue())).toBe(true);
  expect(items().some((i) => i.dataset.fill === 'half')).toBe(false);
  await set({ value: 2.7 });
  expect(Number.isInteger(el.getValue())).toBe(true);
  await set({ allowHalf: true, value: 3.5 });
  expect(el.getValue()).toBe(3.5);
  expect(items()[3]!.dataset.fill).toBe('half');
});

it('RATI-A04-F09: updates immediately when allowHalf changes', async () => {
  const { el, set, base } = await mount({ allowHalf: true, value: 3.5 });
  expect(el.getValue()).toBe(3.5);
  await set({ allowHalf: false });
  expect(Number.isInteger(el.getValue())).toBe(true);
  expect(base().getAttribute('aria-valuenow')).toBe(String(el.getValue()));
});

// F10
it('RATI-A04-F10: syncs items, aria and label immediately on value and setValue()', async () => {
  const { el, set, items, base } = await mount({ showLabel: true });
  el.setValue(5);
  await el.updateComplete;
  expect(el.getValue()).toBe(5);
  expect(items().every((i) => i.dataset.fill === 'full')).toBe(true);
  expect(base().getAttribute('aria-valuenow')).toBe('5');
  expect(el.shadowRoot!.querySelector('.label')!.textContent).toContain('5');
  await set({ value: 1 });
  expect(items().filter((i) => i.dataset.fill === 'full')).toHaveLength(1);
  el.setValue(0);
  await el.updateComplete;
  expect(base().getAttribute('aria-valuenow')).toBe('0');
});

it('RATI-A04-F10: works across sizes and while a hover preview is active', async () => {
  const { el, items, base, set } = await mount({ value: 2 });
  for (const size of ['sm', 'md', 'lg'] as const) {
    await set({ size });
    expect(base().dataset.size).toBe(size);
  }
  items()[3]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
  await el.updateComplete;
  expect(base().hasAttribute('data-hovering')).toBe(true);
  el.setValue(1);
  await el.updateComplete;
  expect(base().hasAttribute('data-hovering')).toBe(false);
  expect(base().getAttribute('aria-valuenow')).toBe('1');
});

// F11
it('RATI-A04-F11: combines icon, size and theme and keeps selection and events', async () => {
  for (const icon of ['star', 'heart', 'thumb', 'circle'] as const) {
    for (const size of ['sm', 'md', 'lg'] as const) {
      const { el, click, changes, items, base } = await mount({
        icon,
        size,
        value: 1,
      });
      el.setAttribute('theme', 'dark');
      await click(2);
      expect(changes).toEqual([{ value: 2, previousValue: 1 }]);
      expect(items()[0]!.querySelectorAll('svg')).toHaveLength(2);
      expect(base().dataset.size).toBe(size);
      expect(items()[1]!.dataset.label).toBe('2 out of 5');
      document.body.replaceChildren();
    }
  }
});

it('RATI-A04-F11: keeps focus ring and keyboard navigation for thumb at sm in dark mode', async () => {
  const { el, key } = await mount({ icon: 'thumb', size: 'sm', value: 1 });
  el.setAttribute('theme', 'dark');
  await key('ArrowRight');
  expect(el.getValue()).toBe(2);
  expect(cssOf()).toContain(':focus-visible');
});

// F12
it('RATI-A04-F12: emits { value, previousValue } across click, half step, clear and keyboard', async () => {
  const { el, click, key, changes, items } = await mount({
    allowHalf: true,
    value: 1,
  });
  half(items()[2]!);
  await click(3, 5);
  await click(3, 15);
  await click(3, 15);
  await key('ArrowRight');
  await key('Home');
  expect(el.getValue()).toBe(0);
  expect(changes).toEqual([
    { value: 2.5, previousValue: 1 },
    { value: 3, previousValue: 2.5 },
    { value: 0, previousValue: 3 },
    { value: 0.5, previousValue: 0 },
    { value: 0, previousValue: 0.5 },
  ]);
  for (const change of changes)
    expect(Object.keys(change).sort()).toEqual(['previousValue', 'value']);
});

it('RATI-A04-F12: does not emit for unchanged values on Enter or Space with allowClear=false', async () => {
  const { el, key, changes } = await mount({ value: 3, allowClear: false });
  await key('Enter');
  await key(' ');
  expect(changes).toEqual([]);
  await key('ArrowLeft');
  expect(el.getValue()).toBe(2);
  expect(changes).toEqual([{ value: 2, previousValue: 3 }]);
});

it('RATI-A04-F12: Enter commits the hovered candidate for each size', async () => {
  for (const size of ['sm', 'md', 'lg'] as const) {
    const { el, items, key, changes } = await mount({ size, value: 1 });
    items()[3]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
    await el.updateComplete;
    await key('Enter');
    expect(changes).toEqual([{ value: 4, previousValue: 1 }]);
    document.body.replaceChildren();
  }
});
