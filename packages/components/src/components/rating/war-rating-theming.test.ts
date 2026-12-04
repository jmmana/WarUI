import type { CSSResult } from 'lit';
import { afterEach, expect, it } from 'vitest';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { WarRating } from './war-rating.js';

async function mount(
  props: Partial<WarRating> = {},
  attrs: Record<string, string> = {},
  parent: HTMLElement = document.body,
) {
  const el = new WarRating();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  Object.assign(el, props);
  parent.append(el);
  await el.updateComplete;
  const root = el.shadowRoot!;
  const base = () => root.querySelector<HTMLElement>('.base')!;
  const items = () => [...root.querySelectorAll<HTMLElement>('.item')];
  const changes: { value: number }[] = [];
  el.addEventListener('war-change', (e) =>
    changes.push((e as CustomEvent<{ value: number }>).detail),
  );
  const click = async (n: number) => {
    items()[n - 1]!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
  };
  return { el, root, base, items, changes, click };
}

const cssOf = () =>
  (WarRating.styles as CSSResult[]).map((style) => style.cssText).join('');

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-theme');
  WarUIConfig.reset();
});

// F01
it('RATI-A06-F01: documents semantic --war-rati-* tokens with defaults', () => {
  const css = cssOf();
  for (const token of [
    '--war-rati-active-color',
    '--war-rati-inactive-color',
    '--war-rati-hover-color',
    '--war-rati-size',
    '--war-rati-gap',
    '--war-rati-focus-ring',
    '--war-rati-label-color',
  ])
    expect(css).toContain(token);
  expect(css).toContain('var(--war-color-primary');
});

it('RATI-A06-F01: tokens inherit from global WarUI tokens and the legacy names', () => {
  const css = cssOf();
  expect(css).toContain('--war-rating-active-color');
  expect(css).toContain('--war-color-border');
  expect(css).toContain('--war-color-focus');
});

it('RATI-A06-F01: tokens can be scoped to an instance or a parent container', async () => {
  const box = document.createElement('div');
  box.style.setProperty('--war-rati-active-color', 'var(--war-color-primary)');
  document.body.append(box);
  const a = await mount({}, {}, box);
  const b = await mount({}, {});
  b.el.style.setProperty('--war-rati-active-color', 'var(--war-color-danger)');
  // Custom properties inherit, so a container or the host itself can scope them.
  expect(a.el.parentElement).toBe(box);
  expect(box.style.getPropertyValue('--war-rati-active-color')).toBe(
    'var(--war-color-primary)',
  );
  expect(a.el.style.getPropertyValue('--war-rati-active-color')).toBe('');
  expect(b.el.style.getPropertyValue('--war-rati-active-color')).toBe(
    'var(--war-color-danger)',
  );
  expect(cssOf()).toContain('--war-rati-active-color,');
});

// F02
it('RATI-A06-F02: explicit themes set the WarUI theme scope and keep value', async () => {
  const { el, base } = await mount({ value: 4 });
  for (const theme of ['light', 'dark', 'high-contrast'] as const) {
    el.theme = theme;
    await el.updateComplete;
    expect(el.getAttribute('data-war-theme')).toBe(theme);
    expect(base().dataset.themeResolved).toBe(theme);
    expect(el.getValue()).toBe(4);
  }
  el.theme = 'auto';
  await el.updateComplete;
  expect(el.hasAttribute('data-war-theme')).toBe(false);
});

it('RATI-A06-F02: auto resolves from [data-theme] and .dark ancestors', async () => {
  const box = document.createElement('div');
  box.setAttribute('data-theme', 'dark');
  document.body.append(box);
  const dark = await mount({ value: 2 }, {}, box);
  expect(dark.base().dataset.themeResolved).toBe('dark');
  expect(dark.el.getAttribute('data-war-theme')).toBe('dark');
  const tail = document.createElement('section');
  tail.className = 'dark';
  document.body.append(tail);
  const cls = await mount({}, {}, tail);
  expect(cls.base().dataset.themeResolved).toBe('dark');
  expect(dark.el.getValue()).toBe(2);
});

it('RATI-A06-F02: auto follows prefers-color-scheme without ancestors', async () => {
  const { base } = await mount();
  expect(['light', 'dark']).toContain(base().dataset.themeResolved);
});

it('RATI-A06-F02: explicit dark inside a light container stays dark', async () => {
  const box = document.createElement('div');
  box.setAttribute('data-theme', 'light');
  document.body.append(box);
  const { base, el } = await mount({ theme: 'dark' }, {}, box);
  expect(base().dataset.themeResolved).toBe('dark');
  expect(el.getAttribute('data-war-theme')).toBe('dark');
});

it('RATI-A06-F02: reacts to a page theme change without losing value', async () => {
  const { el, base } = await mount({ value: 3 });
  document.documentElement.setAttribute('data-theme', 'dark');
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  expect(base().dataset.themeResolved).toBe('dark');
  expect(el.getValue()).toBe(3);
});

it('RATI-A06-F02: high contrast thickens the focus ring', () => {
  expect(cssOf()).toMatch(/high-contrast'\]\) \.base:focus-visible/);
});

// F03
it('RATI-A06-F03: density presets adjust spacing, default comfortable', async () => {
  const { el, base } = await mount();
  expect(base().dataset.density).toBe('comfortable');
  for (const density of ['compact', 'spacious', 'comfortable'] as const) {
    el.density = density;
    await el.updateComplete;
    expect(base().dataset.density).toBe(density);
  }
  const css = cssOf();
  expect(css).toContain("data-density='compact'");
  expect(css).toContain("data-density='spacious'");
});

it('RATI-A06-F03: inherits density from WarUIConfig and page regions', async () => {
  WarUIConfig.set({ density: 'compact' });
  const config = await mount();
  expect(config.base().dataset.density).toBe('compact');
  const region = document.createElement('div');
  region.setAttribute('data-war-density', 'comfortable');
  document.body.append(region);
  const inside = await mount({}, {}, region);
  expect(inside.base().dataset.density).toBe('spacious');
  const local = await mount({ density: 'comfortable' });
  expect(local.base().dataset.density).toBe('comfortable');
});

it('RATI-A06-F03: an explicit --war-rati-gap wins over density', () => {
  const css = cssOf();
  expect(css).toContain('--_item-gap: var(--war-rati-gap, 0px)');
  expect(css).toContain('--_item-gap: var(--war-rati-gap, 6px)');
  expect(css).toContain('gap: var(--_item-gap)');
});

it('RATI-A06-F03: compact with max=10 renders ten operable items', async () => {
  const { items, el, changes, click } = await mount(
    { density: 'compact', max: 10 },
    {},
  );
  expect(items()).toHaveLength(10);
  await click(7);
  expect(el.getValue()).toBe(7);
  expect(changes).toHaveLength(1);
  expect(el.shadowRoot!.querySelector('.base')!.getAttribute('tabindex')).toBe(
    '0',
  );
});

// F04
it('RATI-A06-F04: exposes stable parts', async () => {
  const { root } = await mount({ showLabel: true, value: 2 });
  const parts = (selector: string) =>
    root.querySelector(selector)!.getAttribute('part')!.split(' ');
  expect(parts('.base')).toEqual(expect.arrayContaining(['base', 'container']));
  expect(parts('.items')).toEqual(['group']);
  expect(parts('.item')).toContain('item');
  expect(parts('svg')).toEqual(['icon']);
  expect(parts('.label')).toEqual(['label']);
});

it('RATI-A06-F04: active and inactive items are distinguishable by part', async () => {
  const { items } = await mount({ value: 2 });
  const parts = items().map((item) => item.getAttribute('part'));
  expect(parts[0]).toContain('item-active');
  expect(parts[1]).toContain('item-active');
  expect(parts[2]).toContain('item-inactive');
});

it('RATI-A06-F04: parts keep ARIA semantics and the shadow root closed to outside CSS', async () => {
  const { base, el } = await mount({ value: 3 });
  expect(base().getAttribute('role')).toBe('slider');
  expect(base().getAttribute('aria-valuenow')).toBe('3');
  expect(el.shadowRoot).not.toBeNull();
  expect(cssOf()).toContain('.base:focus-visible');
});

// F05
it('RATI-A06-F05: styles live in the shadow root and never leak', async () => {
  const { el, root } = await mount();
  const adopted = root.adoptedStyleSheets?.length ?? 0;
  const inline = root.querySelectorAll('style').length;
  expect(adopted + inline).toBeGreaterThan(0);
  expect(el.querySelector('style')).toBeNull();
});

it('RATI-A06-F05: internal geometry does not rely on host button, span or svg rules', async () => {
  const { root } = await mount();
  expect(root.querySelectorAll('button')).toHaveLength(0);
  const css = cssOf();
  expect(css).toContain('aspect-ratio: 1');
  expect(css).toContain('inline-size: 100%');
  expect(css).toContain('--war-rati-size');
});

it('RATI-A06-F05: still honors tokens and parts under host resets', async () => {
  const style = document.createElement('style');
  style.textContent = 'button{padding:20px}svg{width:100px}span{margin:9px}';
  document.head.append(style);
  const { base, items } = await mount({ value: 1 });
  expect(items()).toHaveLength(5);
  expect(base().getAttribute('part')).toContain('base');
  style.remove();
});

// F06
it('RATI-A06-F06: size presets update immediately and keep events', async () => {
  const { el, base, click, changes } = await mount({
    allowHalf: true,
    value: 3.5,
  });
  expect(base().dataset.size).toBe('md');
  for (const size of ['sm', 'lg', 'md'] as const) {
    el.size = size;
    await el.updateComplete;
    expect(base().dataset.size).toBe(size);
    expect(el.getValue()).toBe(3.5);
  }
  await click(5);
  expect(changes.at(-1)?.value).toBeDefined();
  expect(base().getAttribute('tabindex')).toBe('0');
});

it('RATI-A06-F06: label font scales with the size and tokens override the size', () => {
  const css = cssOf();
  expect(css).toContain('font-size: calc(var(--war-rating-size) * 0.55)');
  expect(css).toContain('var(--war-rati-size, 20px)');
  expect(css).toContain('var(--war-rati-size, 32px)');
});

// F07
it('RATI-A06-F07: icon presets switch without losing value', async () => {
  const { el, root } = await mount({ value: 3, allowHalf: true });
  const shapes = new Set<string>();
  for (const icon of ['star', 'heart', 'thumb', 'circle'] as const) {
    el.icon = icon;
    await el.updateComplete;
    shapes.add(root.querySelector('svg')!.innerHTML);
    expect(el.getValue()).toBe(3);
  }
  expect(shapes.size).toBe(4);
});

it('RATI-A06-F07: icon styling follows the theme tokens', async () => {
  const { el, root } = await mount({ icon: 'heart', theme: 'dark' });
  expect(root.querySelector('svg.on')).not.toBeNull();
  expect(el.getAttribute('data-war-theme')).toBe('dark');
  expect(cssOf()).toContain('var(--_active)');
});

it('RATI-A06-F07: items keep their accessible labels for every icon', async () => {
  const { el, items } = await mount({ value: 2 });
  el.icon = 'circle';
  await el.updateComplete;
  expect(items()[0]!.dataset.label).toContain('1');
  expect(el.shadowRoot!.querySelector('svg')!.getAttribute('aria-hidden')).toBe(
    'true',
  );
});

// F08
it('RATI-A06-F08: renders a slotted icon in every item and restores the default', async () => {
  const el = new WarRating();
  const custom = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  custom.setAttribute('slot', 'icon');
  custom.setAttribute('viewBox', '0 0 40 20');
  el.append(custom);
  document.body.append(el);
  await el.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  const root = el.shadowRoot!;
  expect(root.querySelectorAll('.item .glyph')).toHaveLength(10);
  expect(root.querySelector('.glyph')!.getAttribute('aria-hidden')).toBe('true');
  expect(root.querySelector('.glyph svg[viewBox="0 0 40 20"]')).not.toBeNull();
  custom.remove();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  expect(root.querySelectorAll('.glyph')).toHaveLength(0);
  expect(root.querySelectorAll('svg.on')).toHaveLength(5);
});

it('RATI-A06-F08: selection and events keep working with a custom icon', async () => {
  const el = new WarRating();
  const custom = document.createElement('i');
  custom.slot = 'icon';
  el.append(custom);
  document.body.append(el);
  await el.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  const changes: number[] = [];
  el.addEventListener('war-change', (e) =>
    changes.push((e as CustomEvent<{ value: number }>).detail.value),
  );
  el.shadowRoot!.querySelectorAll<HTMLElement>('.item')[2]!.click();
  await el.updateComplete;
  expect(changes).toEqual([3]);
});

// F09
it('RATI-A06-F09: ships print and vector rules with a clear filled/unfilled state', () => {
  const css = cssOf();
  expect(css).toContain('@media print');
  expect(css).toContain('print-color-adjust: exact');
  expect(css).toContain('shape-rendering: geometricPrecision');
  expect(css).toMatch(/@media print[\s\S]*\.off \{\s*fill: none;/);
});

it('RATI-A06-F09: keeps value, max and a legible label for half values', async () => {
  const { base, root } = await mount({
    value: 3.5,
    allowHalf: true,
    showLabel: true,
  });
  expect(base().getAttribute('aria-valuenow')).toBe('3.5');
  expect(base().getAttribute('aria-valuemax')).toBe('5');
  expect(root.querySelector('.label')!.textContent).toContain('3.5');
  expect(root.querySelectorAll('.item[data-fill="half"]')).toHaveLength(1);
  expect(cssOf()).toMatch(/@media print[\s\S]*\.label \{\s*color/);
});

// F10
it('RATI-A06-F10: shows and hides the readout', async () => {
  const { el, root } = await mount({ value: 4 });
  expect(root.querySelector('.label')).toBeNull();
  el.showLabel = true;
  await el.updateComplete;
  expect(root.querySelector('.label')!.textContent).toContain('4');
  expect(root.querySelector('.label')!.getAttribute('aria-hidden')).toBe('true');
});

it('RATI-A06-F10: tooltips, labelFormat and value changes update the readout', async () => {
  const { el, root } = await mount({ value: 4, showLabel: true });
  el.tooltips = ['Poor', 'Fair', 'Good', 'Great', 'Excellent'];
  await el.updateComplete;
  expect(root.querySelector('.label')!.textContent).toBe('Great');
  el.setValue(5);
  await el.updateComplete;
  expect(root.querySelector('.label')!.textContent).toBe('Excellent');
  el.tooltips = [];
  el.labelFormat = '{value} of {max}';
  await el.updateComplete;
  expect(root.querySelector('.label')!.textContent).toBe('5 of 5');
  el.labelFormat = (value, max) => `${value * 2}/${max * 2}`;
  await el.updateComplete;
  expect(root.querySelector('.label')!.textContent).toBe('10/10');
});

it('RATI-A06-F10: short tooltips and throwing formats fall back to the numeric readout', async () => {
  const { el, root } = await mount({
    value: 4,
    showLabel: true,
    tooltips: ['Poor', 'Fair'],
  });
  expect(root.querySelector('.label')!.textContent).toContain('4');
  el.tooltips = [];
  el.labelFormat = () => {
    throw new Error('boom');
  };
  await el.updateComplete;
  expect(root.querySelector('.label')!.textContent).toContain('4');
});

// F11
it('RATI-A06-F11: previews hover without changing the committed value', async () => {
  const { el, base, items } = await mount({ value: 2 });
  items()[3]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
  await el.updateComplete;
  expect(base().hasAttribute('data-war-hovering')).toBe(true);
  expect(items().filter((i) => i.dataset.fill === 'full')).toHaveLength(4);
  expect(el.getValue()).toBe(2);
  expect(base().getAttribute('aria-valuenow')).toBe('2');
  base().dispatchEvent(new MouseEvent('pointerleave'));
  await el.updateComplete;
  expect(base().hasAttribute('data-war-hovering')).toBe(false);
  expect(items().filter((i) => i.dataset.fill === 'full')).toHaveLength(2);
});

it('RATI-A06-F11: supports half-item preview', async () => {
  const { el, items } = await mount({ value: 2, allowHalf: true });
  const target = items()[3]!;
  target.getBoundingClientRect = () => ({ left: 0, width: 20 }) as DOMRect;
  target.dispatchEvent(
    new MouseEvent('pointermove', { clientX: 4, bubbles: true }),
  );
  await el.updateComplete;
  expect(items()[3]!.dataset.fill).toBe('half');
  expect(el.getValue()).toBe(2);
});

it('RATI-A06-F11: readonly and disabled never preview', async () => {
  for (const props of [{ readonly: true }, { disabled: true }]) {
    const { el, base, items } = await mount({ value: 2, ...props });
    items()[3]!.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
    await el.updateComplete;
    expect(base().hasAttribute('data-war-hovering')).toBe(false);
  }
});

// F12
it('RATI-A06-F12: unstyled drops the skin but keeps state, ARIA and events', async () => {
  const { el, base, items, changes, click } = await mount({
    unstyled: true,
    value: 2.5,
    allowHalf: true,
  });
  expect(base().hasAttribute('data-unstyled')).toBe(true);
  expect(items()[0]!.hasAttribute('data-unstyled')).toBe(true);
  expect(base().getAttribute('role')).toBe('slider');
  expect(base().getAttribute('aria-valuenow')).toBe('2.5');
  await click(4);
  expect(changes).toHaveLength(1);
  expect(cssOf()).toContain('.base[data-unstyled]');
  expect(el.hasAttribute('unstyled')).toBe(true);
});

it('RATI-A06-F12: restores the default skin when set back to false', async () => {
  const { el, base, items } = await mount({ unstyled: true, value: 3 });
  el.unstyled = false;
  await el.updateComplete;
  expect(base().hasAttribute('data-unstyled')).toBe(false);
  expect(items()[0]!.hasAttribute('data-unstyled')).toBe(false);
  expect(el.hasAttribute('unstyled')).toBe(false);
  expect(el.getValue()).toBe(3);
});

it('RATI-A06-F12: keyboard navigation works in unstyled mode', async () => {
  const { el, base } = await mount({ unstyled: true, value: 2 });
  base().dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
  );
  await el.updateComplete;
  expect(el.getValue()).toBe(3);
});

it('RATI-A06-F12: stylesheet has no literal colours', () => {
  expect(cssOf()).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  expect(cssOf()).not.toMatch(/\brgba?\(|\bhsla?\(/);
});
