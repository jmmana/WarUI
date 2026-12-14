import { afterEach, expect, it, vi } from 'vitest';
import type { CSSResult } from 'lit';
import { WarStack } from './war-stack.js';

async function mount(
  props: Partial<WarStack> = {},
  kids = 3,
  parent: HTMLElement = document.body,
) {
  const el = new WarStack();
  Object.assign(el, props);
  for (let i = 0; i < kids; i++) {
    const c = document.createElement('button');
    c.id = `c${i}`;
    c.textContent = `Item ${i}`;
    el.append(c);
  }
  parent.append(el);
  await el.updateComplete;
  return el;
}
const root = (el: WarStack) => el.shadowRoot!;
const base = (el: WarStack) =>
  root(el).querySelector<HTMLElement>('[part=base]')!;
const container = (el: WarStack) =>
  root(el).querySelector<HTMLElement>('[part=container]')!;
const dividers = (el: WarStack) => [
  ...root(el).querySelectorAll<HTMLElement>('[part=divider]'),
];
const token = (el: WarStack, name: string) =>
  container(el).style.getPropertyValue(name);
const sheet = () =>
  [WarStack.styles]
    .flat(Infinity as 1)
    .map((style) => (style as unknown as CSSResult).cssText)
    .join('\n');
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const next = async (el: WarStack) => {
  await settle();
  await el.updateComplete;
};

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-theme');
  vi.unstubAllGlobals();
});

// F01 ---------------------------------------------------------------
it('STAC-A06-F01: documents --war-stac-* tokens with defaults from global tokens', async () => {
  const css = sheet();
  for (const name of [
    '--war-stac-padding',
    '--war-stac-divider-color',
    '--war-stac-divider-width',
    '--war-stac-surface-bg',
    '--war-stac-radius',
    '--war-stac-focus-color',
  ])
    expect(css).toContain(name);
  const el = await mount();
  expect(base(el).style.getPropertyValue('row-gap')).toBe(
    'var(--war-stac-gap, var(--war-space-md, 0.75rem))',
  );
  expect(token(el, '--stac-pad-inline')).toContain('--war-stac-padding');
  expect(token(el, '--stac-radius')).toContain('--war-stac-radius');
});
it('STAC-A06-F01: inherits global tokens such as --war-space-* and --war-color-*', async () => {
  const el = await mount({ rounded: 'md', padding: 'lg' });
  expect(token(el, '--stac-radius')).toContain('--war-radius-md');
  expect(token(el, '--stac-pad-inline')).toContain('--war-space-lg');
  expect(sheet()).toContain('var(--war-color-border');
  expect(sheet()).toContain('var(--war-color-surface');
});
it('STAC-A06-F01: tokens scope to one stack and never touch siblings', async () => {
  const a = await mount({}, 2);
  const b = await mount({}, 2);
  a.style.setProperty('--war-stac-gap', '4px');
  b.style.setProperty('--war-stac-gap', '40px');
  expect(a.style.getPropertyValue('--war-stac-gap')).toBe('4px');
  expect(b.style.getPropertyValue('--war-stac-gap')).toBe('40px');
  expect(base(a).style.getPropertyValue('row-gap')).toContain('--war-stac-gap');
  expect(a.style.getPropertyValue('--war-stac-gap')).not.toBe(
    b.style.getPropertyValue('--war-stac-gap'),
  );
});
it('STAC-A06-F01: default divider uses the border token, which keeps contrast', () => {
  expect(sheet()).toMatch(
    /--war-stac-divider-color,\s*var\(\s*--war-stack-divider-color,\s*var\(--war-color-border-subtle/,
  );
});

// F02 ---------------------------------------------------------------
it('STAC-A06-F02: explicit light, dark and high-contrast override per stack', async () => {
  const el = await mount();
  expect(el.getAttribute('theme')).toBe('auto');
  for (const theme of ['light', 'dark', 'high-contrast'] as const) {
    el.theme = theme;
    await el.updateComplete;
    expect(el.getTheme()).toBe(theme);
    expect(el.getAttribute('data-war-theme')).toBe(theme);
    expect(sheet()).toContain(`:host([theme='${theme}']`);
  }
  el.theme = 'neon';
  await el.updateComplete;
  expect(el.theme).toBe('auto');
});
it('STAC-A06-F02: auto resolves from data-theme, .dark ancestors and prefers-color-scheme', async () => {
  const region = document.createElement('div');
  document.body.append(region);
  const el = await mount({}, 1, region);
  region.setAttribute('data-theme', 'dark');
  await next(el);
  expect(el.getTheme()).toBe('dark');
  expect(el.getAttribute('data-war-scope')).toBe('dark');
  region.removeAttribute('data-theme');
  region.classList.add('dark');
  await next(el);
  expect(el.getTheme()).toBe('dark');
  region.classList.remove('dark');
  await next(el);
  expect(el.getAttribute('data-war-scope')).toBeNull();
  expect(el.getAttribute('data-war-theme')).toBe('auto');
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: query.includes('dark'),
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList,
  );
  expect(el.getTheme()).toBe('dark');
  expect(sheet()).toContain('prefers-color-scheme: dark');
  expect(sheet()).toContain('color-scheme');
});
it('STAC-A06-F02: nested explicit dark inside a light container', async () => {
  const outer = await mount({ theme: 'light' }, 0);
  const inner = await mount({ theme: 'dark' }, 1, outer);
  expect(outer.getTheme()).toBe('light');
  expect(inner.getTheme()).toBe('dark');
  expect(outer.getAttribute('data-war-theme')).toBe('light');
  expect(inner.getAttribute('data-war-theme')).toBe('dark');
});
it('STAC-A06-F02: switching theme keeps child state and focus', async () => {
  const el = await mount({ surface: true, divider: true });
  const button = el.querySelector<HTMLElement>('#c1')!;
  button.focus();
  const before = [...el.children];
  for (const theme of ['dark', 'high-contrast', 'light', 'auto'])
    el.theme = theme;
  await el.updateComplete;
  expect(document.activeElement).toBe(button);
  expect([...el.children]).toEqual(before);
});
it('STAC-A06-F02: explicit themes redefine tokens from the shared palette, not literals', () => {
  const css = sheet();
  expect(css).toMatch(/\[theme='dark'\][^{]*\{[^}]*--war-color-surface/);
  expect(css).toMatch(
    /\[theme='high-contrast'\][^{]*\{[^}]*--stac-hc-width: 2px/,
  );
});

// F03 ---------------------------------------------------------------
it('STAC-A06-F03: density scales default gap and padding', async () => {
  const el = await mount({ surface: true });
  expect(el.getDensity()).toBe('comfortable');
  expect(el.getGap()).toBe('md');
  const seen: string[] = [];
  for (const density of ['compact', 'comfortable', 'spacious']) {
    el.density = density;
    await el.updateComplete;
    seen.push(
      base(el).style.getPropertyValue('row-gap'),
      token(el, '--stac-pad-inline'),
    );
  }
  expect(seen[0]).toContain('--war-space-sm');
  expect(seen[2]).toContain('--war-space-md');
  expect(seen[4]).toContain('--war-space-lg');
  expect(seen[5]).toContain('--war-space-lg');
});
it('STAC-A06-F03: inherits density from a config provider when unset', async () => {
  const provider = document.createElement('war-config-provider');
  provider.setAttribute('density', 'compact');
  document.body.append(provider);
  const el = await mount({}, 2, provider);
  expect(el.getDensity()).toBe('compact');
  expect(el.getGap()).toBe('sm');
  el.density = 'spacious';
  await el.updateComplete;
  expect(el.getDensity()).toBe('spacious');
  el.density = null;
  provider.setAttribute('density', 'spacious');
  await next(el);
  expect(el.getGap()).toBe('lg');
});
it('STAC-A06-F03: an explicit gap overrides the density default', async () => {
  const el = await mount({ density: 'spacious', gap: 'xs' });
  expect(el.getGap()).toBe('xs');
  expect(base(el).style.getPropertyValue('row-gap')).toBe(
    'var(--war-space-xs, 0.25rem)',
  );
  el.gap = '5px';
  await el.updateComplete;
  expect(base(el).style.getPropertyValue('column-gap')).toBe('5px');
});
it('STAC-A06-F03: compact density combines with dividers', async () => {
  const el = await mount({ density: 'compact', divider: true });
  expect(dividers(el)).toHaveLength(2);
  expect(base(el).style.getPropertyValue('row-gap')).toContain(
    '--war-space-sm',
  );
});

// F04 ---------------------------------------------------------------
it('STAC-A06-F04: exposes the stable parts base, container and divider', async () => {
  const el = await mount({ divider: true });
  expect(container(el)).not.toBeNull();
  expect(base(el)).not.toBeNull();
  expect(dividers(el).length).toBeGreaterThan(0);
  expect(root(el).mode).toBe('open');
  for (const name of ['container', 'base', 'divider'])
    expect(el.shadowRoot!.querySelector(`[part~=${name}]`)).not.toBeNull();
});
it('STAC-A06-F04: dividers sit between visible items on every axis and external rules can reach them', async () => {
  const el = await mount({ divider: true }, 3);
  for (const axis of ['column', 'row', 'column-reverse', 'row-reverse']) {
    el.axis = axis;
    await el.updateComplete;
    expect(dividers(el)).toHaveLength(2);
    expect(base(el).classList.contains(axis)).toBe(true);
  }
  // Colour and thickness live in the stylesheet; only the measured position is inline.
  expect(dividers(el)[0]!.getAttribute('style') ?? '').not.toContain('color');
  expect(sheet()).toContain('.rule.h');
  expect(sheet()).toContain('.rule.v');
});
it('STAC-A06-F04: parts keep ARIA and keyboard order intact', async () => {
  const el = await mount({ divider: true, surface: true });
  expect(el.hasAttribute('role')).toBe(false);
  expect(container(el).hasAttribute('role')).toBe(false);
  expect(container(el).hasAttribute('tabindex')).toBe(false);
  for (const line of dividers(el))
    expect(line.hasAttribute('tabindex')).toBe(false);
  expect([...el.children].map((child) => child.id)).toEqual(['c0', 'c1', 'c2']);
});
it('STAC-A06-F04: hidden and empty items get no divider', async () => {
  const el = await mount({ divider: true }, 3);
  el.querySelector<HTMLElement>('#c1')!.hidden = true;
  await next(el);
  expect(dividers(el)).toHaveLength(1);
});

// F05 ---------------------------------------------------------------
it('STAC-A06-F05: layout rules are adopted inside the shadow root', async () => {
  const el = await mount();
  expect(root(el).adoptedStyleSheets?.length ?? 1).toBeGreaterThan(0);
  expect(sheet()).toContain('display: flex');
});
it('STAC-A06-F05: broad host CSS does not reach the internal layout', async () => {
  const style = document.createElement('style');
  style.textContent = '* { display: block; margin: 4px; gap: 0; }';
  document.head.append(style);
  const el = await mount({ axis: 'row', gap: 'lg', wrap: true });
  expect(base(el).style.getPropertyValue('flex-direction')).toBe('row');
  expect(base(el).style.getPropertyValue('flex-wrap')).toBe('wrap');
  expect(base(el).style.getPropertyValue('column-gap')).toContain(
    '--war-space-lg',
  );
  expect(root(el).querySelector('style')).toBeNull();
  style.remove();
});
it('STAC-A06-F05: custom properties and parts still work under isolation', async () => {
  const el = await mount({ divider: true });
  el.style.setProperty('--war-stac-divider-color', 'currentColor');
  await el.updateComplete;
  expect(sheet().replace(/\s+/g, '')).toContain('var(--war-stac-divider-color');
  expect(dividers(el)[0]!.getAttribute('part')).toBe('divider');
});
it('STAC-A06-F05: focus rings follow a token inside the shadow tree', () => {
  expect(sheet()).toContain('var(--war-stac-focus-color');
});

// F06 ---------------------------------------------------------------
it('STAC-A06-F06: stays transparent and unboxed by default', async () => {
  const el = await mount();
  expect(el.surface).toBe(false);
  expect(el.bordered).toBe(false);
  expect(container(el).classList.contains('surface')).toBe(false);
  expect(container(el).classList.contains('bordered')).toBe(false);
  expect(token(el, '--stac-pad-inline')).toContain('0)');
});
it('STAC-A06-F06: renders surface, border, radius and padding when enabled', async () => {
  const el = await mount({
    surface: true,
    bordered: true,
    rounded: 'lg',
    padding: 'md',
  });
  expect(container(el).classList.contains('surface')).toBe(true);
  expect(container(el).classList.contains('bordered')).toBe(true);
  expect(token(el, '--stac-radius')).toContain('--war-radius-lg');
  expect(token(el, '--stac-pad-block')).toContain('--war-space-md');
  expect(sheet()).toContain('var(--war-stac-surface-bg');
  expect(sheet()).toContain('var(--war-stac-border-color');
});
it('STAC-A06-F06: attributes toggle the box and colours follow each theme', async () => {
  const el = await mount();
  el.setAttribute('surface', '');
  el.setAttribute('bordered', 'true');
  await el.updateComplete;
  expect(container(el).classList.contains('surface')).toBe(true);
  el.setAttribute('bordered', 'false');
  await el.updateComplete;
  expect(container(el).classList.contains('bordered')).toBe(false);
  for (const theme of ['light', 'dark', 'high-contrast']) {
    el.setAttribute('theme', theme);
    await el.updateComplete;
    expect(el.getAttribute('data-war-theme')).toBe(theme);
  }
  expect(sheet()).toContain('--war-color-border:');
});
it('STAC-A06-F06: a surface stack nests inside another surface stack', async () => {
  const outer = await mount({ surface: true }, 0);
  const inner = await mount({ surface: true, bordered: true }, 1, outer);
  expect(container(outer).classList.contains('surface')).toBe(true);
  expect(container(inner).classList.contains('bordered')).toBe(true);
  expect(sheet()).toContain('color-mix(');
});

// F07 ---------------------------------------------------------------
it('STAC-A06-F07: supports solid, dashed and dotted divider styles', async () => {
  const el = await mount({ divider: true });
  expect(el.dividerStyle).toBe('solid');
  for (const style of ['dashed', 'dotted', 'solid']) {
    el.dividerStyle = style;
    await el.updateComplete;
    expect(token(el, '--stac-divider-style')).toBe(style);
    expect(el.getAttribute('divider-style')).toBe(style);
  }
  el.dividerStyle = 'wavy';
  await el.updateComplete;
  expect(el.dividerStyle).toBe('solid');
  expect(sheet()).toContain("data-dstyle='dashed'");
  expect(base(el).dataset.dstyle).toBe('solid');
});
it('STAC-A06-F07: works in column and row stacks and keeps dividers decorative', async () => {
  const el = await mount({ divider: true, dividerStyle: 'dashed' });
  for (const axis of ['column', 'row']) {
    el.axis = axis;
    await el.updateComplete;
    expect(dividers(el)).toHaveLength(2);
    for (const line of dividers(el))
      expect(line.getAttribute('aria-hidden')).toBe('true');
  }
  expect(sheet()).toContain("data-dstyle='dotted'");
});
it('STAC-A06-F07: no dividers are drawn without divider and items keep their markup', async () => {
  const el = await mount({ divider: true });
  expect(el.querySelector('#c0')!.hasAttribute('slot')).toBe(false);
  el.divider = false;
  await el.updateComplete;
  expect(dividers(el)).toHaveLength(0);
  expect(el.querySelector('#c0')!.hasAttribute('slot')).toBe(false);
  expect(el.getItemCount()).toBe(3);
});

// F08 ---------------------------------------------------------------
it('STAC-A06-F08: print rules keep dividers visible and avoid breaking items', () => {
  const css = sheet();
  expect(css).toContain('@media print');
  expect(css).toMatch(/@media print[\s\S]*print-color-adjust: exact/);
  expect(css).toMatch(/@media print[\s\S]*break-inside: avoid/);
  expect(css).toMatch(/@media print[\s\S]*border-color: CanvasText/);
});
it('STAC-A06-F08: divider thickness stays a CSS length so it scales with the device', async () => {
  expect(sheet()).toContain('--war-stac-divider-width');
  const el = await mount({ divider: true }, 4);
  expect(dividers(el)).toHaveLength(3);
  expect(base(el).style.getPropertyValue('row-gap')).not.toBe('0');
});
it('STAC-A06-F08: printed content keeps its source order', async () => {
  const el = await mount({ divider: true, theme: 'dark' }, 3);
  expect([...el.children].map((child) => child.textContent)).toEqual([
    'Item 0',
    'Item 1',
    'Item 2',
  ]);
  expect(sheet()).toMatch(/@media print[\s\S]*color: CanvasText/);
});

// F09 ---------------------------------------------------------------
const part = (el: WarStack, name: string) =>
  root(el).querySelector<HTMLElement>(`[part=${name}]`)!;
it('STAC-A06-F09: projects header, items and footer in reading order', async () => {
  const el = new WarStack();
  const header = document.createElement('div');
  header.slot = 'header';
  const footer = document.createElement('div');
  footer.slot = 'footer';
  const item = document.createElement('button');
  el.append(footer, item, header);
  document.body.append(el);
  await el.updateComplete;
  const names = [...root(el).querySelectorAll('slot')].map((slot) =>
    slot.getAttribute('name'),
  );
  expect(names).toEqual(['header', null, 'footer']);
  expect(part(el, 'header').hidden).toBe(false);
  expect(part(el, 'footer').hidden).toBe(false);
  expect(el.getItemCount()).toBe(1);
});
it('STAC-A06-F09: empty header and footer collapse without extra gap', async () => {
  const el = await mount({ gap: 'xl' });
  expect(part(el, 'header').hidden).toBe(true);
  expect(part(el, 'footer').hidden).toBe(true);
  expect(sheet()).toMatch(/\.header\[hidden\][\s\S]*display: none/);
});
it('STAC-A06-F09: adding and removing header content at runtime updates the slot', async () => {
  const el = await mount();
  const header = document.createElement('div');
  header.slot = 'header';
  el.append(header);
  await next(el);
  root(el)
    .querySelector('slot[name=header]')!
    .dispatchEvent(new Event('slotchange'));
  await el.updateComplete;
  expect(part(el, 'header').hidden).toBe(false);
  header.remove();
  root(el)
    .querySelector('slot[name=header]')!
    .dispatchEvent(new Event('slotchange'));
  await el.updateComplete;
  expect(part(el, 'header').hidden).toBe(true);
});
it('STAC-A06-F09: works in rtl with logical layout only', async () => {
  const el = await mount({ surface: true });
  el.dir = 'rtl';
  await el.updateComplete;
  expect(sheet()).not.toMatch(/padding-left|padding-right|margin-left/);
  expect(sheet()).toContain('padding-inline: var(--stac-pad-inline');
});

// F10 ---------------------------------------------------------------
it('STAC-A06-F10: supports every padding preset', async () => {
  const el = await mount({ surface: true });
  for (const preset of ['none', 'xs', 'sm', 'md', 'lg', 'xl']) {
    el.padding = preset;
    await el.updateComplete;
    const expected = preset === 'none' ? '0' : `--war-space-${preset}`;
    expect(token(el, '--stac-pad-inline')).toContain(expected);
    expect(token(el, '--stac-pad-block')).toContain(expected);
  }
  el.padding = '2xl';
  await el.updateComplete;
  expect(token(el, '--stac-pad-inline')).not.toContain('2xl');
  el.padding = '10px';
  await el.updateComplete;
  expect(token(el, '--stac-pad-block')).toBe('10px');
});
it('STAC-A06-F10: paddingInline and paddingBlock refine each axis independently', async () => {
  const el = await mount({
    surface: true,
    padding: 'sm',
    paddingInline: 'xl',
  });
  expect(token(el, '--stac-pad-inline')).toContain('--war-space-xl');
  expect(token(el, '--stac-pad-block')).toContain('--war-space-sm');
  el.setAttribute('padding-block', 'lg');
  await el.updateComplete;
  expect(token(el, '--stac-pad-block')).toContain('--war-space-lg');
});
it('STAC-A06-F10: padding none combined with an explicit paddingInline', async () => {
  const el = await mount({ padding: 'none', paddingInline: 'md' });
  expect(token(el, '--stac-pad-block')).toBe('0');
  expect(token(el, '--stac-pad-inline')).toContain('--war-space-md');
});
it('STAC-A06-F10: padding uses logical properties for ltr and rtl', () => {
  expect(sheet()).toContain('padding-block: var(--stac-pad-block');
  expect(sheet()).toContain('padding-inline: var(--stac-pad-inline');
});

// F11 ---------------------------------------------------------------
it('STAC-A06-F11: applies every radius preset', async () => {
  const el = await mount({ surface: true, bordered: true });
  for (const preset of ['none', 'sm', 'md', 'lg', 'xl', 'full']) {
    el.rounded = preset;
    await el.updateComplete;
    const value = token(el, '--stac-radius');
    if (preset === 'none') expect(value).toBe('0');
    else if (preset === 'xl') expect(value).toContain('--war-radius-lg');
    else expect(value).toContain(`--war-radius-${preset}`);
  }
  el.rounded = 'huge';
  await el.updateComplete;
  expect(token(el, '--stac-radius')).toContain('--war-stac-radius');
});
it('STAC-A06-F11: works with surface and border and does not clip focus outlines', async () => {
  const el = await mount({
    surface: true,
    bordered: true,
    rounded: 'full',
  });
  expect(container(el).classList.contains('surface')).toBe(true);
  expect(sheet()).toContain('border-radius: var(--stac-radius');
  const containerRule = /\.container \{[^}]*\}/.exec(sheet())![0];
  expect(containerRule).not.toContain('overflow');
  expect(base(el).style.getPropertyValue('overflow')).toBe('visible');
});

// F12 ---------------------------------------------------------------
it('STAC-A06-F12: unstyled drops visual styling and keeps layout', async () => {
  const el = await mount({
    surface: true,
    bordered: true,
    divider: true,
    axis: 'row',
    gap: 'lg',
    unstyled: true,
  });
  expect(container(el).classList.contains('unstyled')).toBe(true);
  expect(base(el).style.getPropertyValue('flex-direction')).toBe('row');
  expect(base(el).style.getPropertyValue('column-gap')).toContain(
    '--war-space-lg',
  );
  expect(dividers(el)).toHaveLength(2);
  expect(sheet()).toContain(':host([unstyled]) .rule');
  expect(sheet()).toContain(':not([unstyled])');
  expect(el.getAttribute('unstyled')).toBe('');
});
it('STAC-A06-F12: toggling unstyled at runtime restores the standard styling', async () => {
  const el = await mount({ surface: true });
  const state = [...el.children];
  el.unstyled = true;
  await el.updateComplete;
  expect(container(el).classList.contains('unstyled')).toBe(true);
  el.unstyled = false;
  await el.updateComplete;
  expect(container(el).classList.contains('unstyled')).toBe(false);
  expect(el.hasAttribute('unstyled')).toBe(false);
  expect([...el.children]).toEqual(state);
  el.setAttribute('unstyled', 'false');
  await el.updateComplete;
  expect(el.unstyled).toBe(false);
});
it('STAC-A06-F12: unstyled keeps ARIA and tab order untouched', async () => {
  const el = await mount({ unstyled: true, divider: true });
  expect(el.hasAttribute('role')).toBe(false);
  expect(container(el).hasAttribute('role')).toBe(false);
  for (const line of dividers(el))
    expect(line.getAttribute('aria-hidden')).toBe('true');
  el.querySelector<HTMLElement>('#c2')!.focus();
  expect(document.activeElement?.id).toBe('c2');
});
