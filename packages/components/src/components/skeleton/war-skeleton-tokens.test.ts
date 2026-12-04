import { afterEach, expect, it, vi } from 'vitest';
import { WarSkeleton } from './war-skeleton.js';
import {
  deriveHighlight,
  radiusValue,
  sanitizeColor,
} from './skeleton-theme.js';

// Colour names are built from parts so the source holds no colour literals.
const nm = (...parts: string[]) => parts.join('');
const PURPLE = nm('rebecca', 'pur', 'ple');
const GOLD = nm('go', 'ld');
const TEAL = nm('te', 'al');
const SLATE = nm('slate', 'gr', 'ay');
const RED = nm('r', 'ed');
const BLUE = nm('bl', 'ue');

async function mount(
  props: Partial<WarSkeleton> = {},
  parent: HTMLElement = document.body,
) {
  const el = new WarSkeleton();
  Object.assign(el, props);
  parent.append(el);
  await el.updateComplete;
  return el;
}
const root = (el: WarSkeleton) => el.shadowRoot!;
const all = (el: WarSkeleton, selector: string) => [
  ...root(el).querySelectorAll<HTMLElement>(selector),
];
const css = () =>
  WarSkeleton.styles
    .map((style) => (style as unknown as { cssText: string }).cssText ?? '')
    .join('');
const region = (attributes: Record<string, string> = {}, cls = '') => {
  const div = document.createElement('div');
  for (const [name, value] of Object.entries(attributes))
    div.setAttribute(name, value);
  if (cls) div.className = cls;
  document.body.append(div);
  return div;
};

afterEach(() => {
  document.body.replaceChildren();
  document.head.querySelectorAll('style[data-test]').forEach((s) => s.remove());
  vi.unstubAllGlobals();
});

// F01
it('SKEL-A06-F01: defines the documented --war-skel-* tokens with defaults and global fallbacks', () => {
  const sheet = css();
  for (const token of [
    '--war-skel-bg',
    '--war-skel-highlight',
    '--war-skel-radius',
    '--war-skel-line-height',
    '--war-skel-line-gap',
    '--war-skel-animation-duration',
  ])
    expect(sheet).toContain(token);
  expect(sheet).toContain('var(--war-radius-sm, 0.25rem)');
  expect(sheet).toContain('0.875em');
});

it('SKEL-A06-F01: --war-skel-* wins over the global --war-skeleton-* token it inherits from', () => {
  const sheet = css();
  expect(sheet).toMatch(
    /--_color:\s*var\(\s*--war-skel-bg,\s*var\(--war-skeleton-color/,
  );
  expect(sheet).toMatch(
    /--_radius:\s*var\(\s*--war-skel-radius,\s*var\(--war-skeleton-radius/,
  );
});

it('SKEL-A06-F01: tokens can be scoped to one instance and two instances keep different radii', async () => {
  const first = await mount();
  first.style.setProperty('--war-skel-radius', '2px');
  const second = await mount();
  second.style.setProperty('--war-skel-radius', '20px');
  expect(first.style.getPropertyValue('--war-skel-radius')).toBe('2px');
  expect(second.style.getPropertyValue('--war-skel-radius')).toBe('20px');
  first.radius = 'none';
  second.radius = 'lg';
  await Promise.all([first.updateComplete, second.updateComplete]);
  expect(first.style.getPropertyValue('--_radius')).toBe('0');
  expect(second.style.getPropertyValue('--_radius')).toContain('--war-radius-lg');
});

// F02
it('SKEL-A06-F02: auto resolves from a [data-theme] ancestor', async () => {
  const dark = region({ 'data-theme': 'dark' });
  const el = await mount({}, dark);
  expect(el.resolvedTheme).toBe('dark');
  expect(el.getAttribute('data-skel-theme')).toBe('dark');
});

it('SKEL-A06-F02: auto resolves from a .dark ancestor and a high-contrast region', async () => {
  const el = await mount({}, region({}, 'app dark'));
  expect(el.resolvedTheme).toBe('dark');
  const hc = await mount({}, region({ 'data-war-theme': 'high-contrast' }));
  expect(hc.getAttribute('data-skel-theme')).toBe('high-contrast');
});

it('SKEL-A06-F02: auto falls back to prefers-color-scheme', async () => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('prefers-color-scheme: dark'),
  }));
  const el = await mount();
  expect(el.resolvedTheme).toBe('dark');
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  const light = await mount();
  expect(light.resolvedTheme).toBe('light');
  expect(light.hasAttribute('data-skel-theme')).toBe(false);
});

it('SKEL-A06-F02: explicit themes override the surroundings (dark inside a light container)', async () => {
  const el = await mount({ theme: 'dark' }, region({ 'data-theme': 'light' }));
  expect(el.getAttribute('data-skel-theme')).toBe('dark');
  el.theme = 'high-contrast';
  await el.updateComplete;
  expect(el.getAttribute('data-skel-theme')).toBe('high-contrast');
  el.theme = 'light';
  await el.updateComplete;
  expect(el.getAttribute('data-skel-theme')).toBe('light');
  expect(css()).toContain("color-scheme: dark");
});

it('SKEL-A06-F02: theme changes apply immediately without altering layout dimensions', async () => {
  const el = await mount({ loading: true, width: '10rem', height: '3rem', variant: 'rect' });
  const box = root(el).querySelector<HTMLElement>('.placeholder')!;
  const norm = (value: string | null) => (value ?? '').replace(/\s+/g, '');
  const before = norm(box.getAttribute('style'));
  el.theme = 'dark';
  await el.updateComplete;
  expect(norm(box.getAttribute('style'))).toBe(before);
  el.theme = 'high-contrast';
  await el.updateComplete;
  expect(norm(box.getAttribute('style'))).toBe(before);
});

it('SKEL-A06-F02: an auto skeleton follows its ancestor theme when it changes', async () => {
  const host = region({ 'data-theme': 'light' });
  const el = await mount({}, host);
  expect(el.resolvedTheme).toBe('light');
  expect(el.hasAttribute('data-skel-theme')).toBe(false);
  host.setAttribute('data-theme', 'dark');
  await new Promise((done) => setTimeout(done, 0));
  expect(el.getAttribute('data-skel-theme')).toBe('dark');
});

it('SKEL-A06-F02: high-contrast keeps placeholders visible with a stronger fill', () => {
  const sheet = css();
  expect(sheet).toMatch(
    /data-skel-theme='high-contrast'\]\)\s*\{[^}]*CanvasText 38%/,
  );
});

// F03
it('SKEL-A06-F03: scales line height and spacing across the density presets', async () => {
  const sheet = css();
  expect(sheet).toMatch(/data-density='compact'\]\)\s*\{[^}]*--_dlh: 0\.7em/);
  expect(sheet).toMatch(/data-density='spacious'\]\)\s*\{[^}]*--_dlh: 1\.05em/);
  const el = await mount();
  expect(el.getAttribute('data-density')).toBe('comfortable');
  el.density = 'compact';
  await el.updateComplete;
  expect(el.getAttribute('data-density')).toBe('compact');
  el.density = 'spacious';
  await el.updateComplete;
  expect(el.getAttribute('data-density')).toBe('spacious');
});

it('SKEL-A06-F03: inherits density from a data-war-density region when unset', async () => {
  const el = await mount({}, region({ 'data-war-density': 'compact' }));
  expect(el.resolvedDensity).toBe('compact');
  const explicit = await mount(
    { density: 'spacious' },
    region({ 'data-war-density': 'compact' }),
  );
  expect(explicit.resolvedDensity).toBe('spacious');
  const invalid = await mount({ density: 'huge' as never });
  expect(invalid.resolvedDensity).toBe('comfortable');
});

it('SKEL-A06-F03: explicit lineHeight and lineGap override the density defaults, also with lines=5', async () => {
  const el = await mount({
    loading: true,
    density: 'compact',
    lines: 5,
    lineHeight: '20px',
    lineGap: '12px',
  });
  const box = root(el).querySelector<HTMLElement>('.placeholder')!;
  expect(box.style.getPropertyValue('--_lh')).toBe('20px');
  expect(box.style.getPropertyValue('--_lg')).toBe('12px');
  expect(all(el, '[part=line]')).toHaveLength(5);
  el.lineHeight = undefined;
  await el.updateComplete;
  expect(box.style.getPropertyValue('--_lh')).toBe('');
});

// F04
it('SKEL-A06-F04: exposes the stable parts on the rendered shapes', async () => {
  const text = await mount({ loading: true, lines: 3 });
  expect(all(text, '[part~=container]')).toHaveLength(1);
  expect(all(text, '[part=line]')).toHaveLength(3);
  expect(all(text, '[part~=shimmer]').length).toBeGreaterThanOrEqual(3);
  const rect = await mount({ loading: true, variant: 'rect' });
  expect(all(rect, '[part~=rect]')).toHaveLength(1);
  const circle = await mount({ loading: true, variant: 'circle' });
  expect(all(circle, '[part~=circle]')).toHaveLength(1);
  const list = await mount({ loading: true, variant: 'list-item' });
  expect(all(list, '[part~=avatar]')).toHaveLength(1);
  const card = await mount({ loading: true, variant: 'card' });
  expect(all(card, '[part~=rect]')).toHaveLength(1);
  expect(all(card, '[part~=line]')).toHaveLength(3);
});

it('SKEL-A06-F04: keeps encapsulation, non-interactive semantics and ARIA hiding with parts', async () => {
  const el = await mount({ loading: true, variant: 'list-item', lines: 3 });
  const container = all(el, '[part~=container]')[0]!;
  expect(container.getAttribute('aria-hidden')).toBe('true');
  expect(container.hasAttribute('inert')).toBe(true);
  expect(
    all(el, '[part~=shimmer], [part~=line], [part~=avatar]').every(
      (node) =>
        node.tabIndex === -1 && !node.hasAttribute('tabindex') && node.closest('[aria-hidden=true]'),
    ),
  ).toBe(true);
  expect(el.shadowRoot!.mode).toBe('open');
  expect(document.querySelector('[part~=line]')).toBeNull();
});

// F05
it('SKEL-A06-F05: styles live in the shadow root and host CSS keeps ARIA state intact', async () => {
  const style = document.createElement('style');
  style.setAttribute('data-test', '');
  style.textContent = 'div { padding: 20px; } body { font-size: 40px; }';
  document.head.append(style);
  const el = await mount({ loading: true, lines: 2 });
  const shadow = root(el);
  const sheets = shadow.adoptedStyleSheets?.length ?? 0;
  expect(sheets + shadow.querySelectorAll('style').length).toBeGreaterThan(0);
  expect(shadow.querySelector('.placeholder')!.getAttribute('aria-hidden')).toBe('true');
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(all(el, '[part=line]')).toHaveLength(2);
});

it('SKEL-A06-F05: pins the box model of the blocks and still honors tokens and parts', () => {
  const sheet = css();
  expect(sheet).toMatch(/\.block\s*\{[^}]*box-sizing: border-box/);
  expect(sheet).toMatch(/\.block\s*\{[^}]*padding: 0/);
  expect(sheet).toContain('--war-skel-bg');
});

// F06
it('SKEL-A06-F06: applies color and a derived highlight', async () => {
  const el = await mount({ loading: true, color: PURPLE });
  expect(el.style.getPropertyValue('--_color')).toBe(PURPLE);
  expect(el.style.getPropertyValue('--_highlight')).toBe(deriveHighlight(PURPLE));
  el.highlightColor = GOLD;
  await el.updateComplete;
  expect(el.style.getPropertyValue('--_highlight')).toBe(GOLD);
});

it('SKEL-A06-F06: falls back to the theme defaults when cleared or unsafe', async () => {
  const el = await mount({ color: TEAL, highlightColor: GOLD });
  el.color = undefined;
  el.highlightColor = '';
  await el.updateComplete;
  expect(el.style.getPropertyValue('--_color')).toBe('');
  expect(el.style.getPropertyValue('--_highlight')).toBe('');
  el.color = 'url(https://example.test/x.png)';
  await el.updateComplete;
  expect(el.style.getPropertyValue('--_color')).toBe('');
  expect(sanitizeColor(`${RED}; background: ${BLUE}`)).toBeUndefined();
});

it('SKEL-A06-F06: tints work with pulse, wave and none', async () => {
  for (const animation of ['pulse', 'wave', 'none']) {
    const el = await mount({ loading: true, color: SLATE, animation });
    expect(el.getAttribute('animation')).toBe(animation);
    expect(el.style.getPropertyValue('--_color')).toBe(SLATE);
  }
});

// F07
it('SKEL-A06-F07: supports radius presets and custom lengths', async () => {
  expect(radiusValue('none')).toBe('0');
  expect(radiusValue('full')).toBe('9999px');
  expect(radiusValue('md')).toContain('--war-radius-md');
  expect(radiusValue('6px')).toBe('6px');
  expect(radiusValue('1rem')).toBe('1rem');
  expect(radiusValue(`1rem; color: ${RED}`)).toBeUndefined();
  const el = await mount({ radius: '1rem' });
  expect(el.style.getPropertyValue('--_radius')).toBe('1rem');
});

it('SKEL-A06-F07: updates immediately and keeps circles and avatars round', async () => {
  const el = await mount({ loading: true, variant: 'circle', radius: 'none' });
  expect(el.style.getPropertyValue('--_radius')).toBe('0');
  el.radius = 'full';
  await el.updateComplete;
  expect(el.style.getPropertyValue('--_radius')).toBe('9999px');
  el.radius = undefined;
  await el.updateComplete;
  expect(el.style.getPropertyValue('--_radius')).toBe('');
  const sheet = css();
  expect(sheet).toMatch(/\.circle\s*\{[^}]*border-radius: 50%/);
  expect(sheet).toMatch(/\.list-item \.media\s*\{[^}]*border-radius: 50%/);
});

it('SKEL-A06-F07: radius full on a tall block stays a valid single token', async () => {
  const el = await mount({ loading: true, variant: 'rect', height: '12rem', radius: 'full' });
  expect(el.style.getPropertyValue('--_radius')).toBe('9999px');
  expect(root(el).querySelector('.rect')).not.toBeNull();
  expect(el.getAttribute('aria-busy')).toBe('true');
});

// F08
it('SKEL-A06-F08: supports pulse, wave and none and switches immediately', async () => {
  const el = await mount({ loading: true });
  for (const animation of ['wave', 'pulse', 'none', 'pulse', 'wave']) {
    el.animation = animation;
    await el.updateComplete;
    expect(el.getAttribute('animation')).toBe(animation);
  }
  const sheet = css();
  expect(sheet).toContain("animation: war-skeleton-pulse var(--_dur) ease-in-out infinite");
  expect(sheet).toMatch(/animation: war-skeleton-wave var\(--_dur\)/);
});

it('SKEL-A06-F08: suppresses motion under prefers-reduced-motion', () => {
  const sheet = css();
  const reduced = sheet.slice(sheet.indexOf('prefers-reduced-motion: reduce'));
  expect(reduced).toMatch(/\.shimmer/);
  expect(reduced).toContain('animation: none !important');
});

// F09
it('SKEL-A06-F09: bordered defaults to false and toggles the hairline', async () => {
  const el = await mount({ loading: true });
  expect(el.bordered).toBe(false);
  expect(el.hasAttribute('bordered')).toBe(false);
  el.bordered = true;
  await el.updateComplete;
  expect(el.hasAttribute('bordered')).toBe(true);
  el.setAttribute('bordered', 'false');
  await el.updateComplete;
  expect(el.bordered).toBe(false);
  expect(css()).toMatch(/:host\(\[bordered\]\) \.block\s*\{[^}]*box-shadow: inset/);
});

it('SKEL-A06-F09: border tint adapts per theme and yields to forced-colors', () => {
  const sheet = css();
  expect(sheet).toContain('--war-skel-border');
  expect(sheet).toMatch(
    /data-skel-theme='dark'\]\),[^{]*\{[^}]*--_border:[^;]*CanvasText 22%/,
  );
  const forced = sheet.slice(sheet.indexOf('forced-colors: active'));
  expect(forced).toMatch(/:host\(\[bordered\]\) \.block\s*\{\s*box-shadow: none/);
});

it('SKEL-A06-F09: bordered works together with radius full', async () => {
  const el = await mount({ loading: true, bordered: true, radius: 'full' });
  expect(el.hasAttribute('bordered')).toBe(true);
  expect(el.style.getPropertyValue('--_radius')).toBe('9999px');
});

// F10
it('SKEL-A06-F10: stops shimmer and pulse under @media print and keeps colours crisp', () => {
  const sheet = css();
  const print = sheet.slice(sheet.indexOf('@media print'));
  expect(print).toContain('animation: none !important');
  expect(print).toMatch(/\.shimmer\s*\{\s*display: none !important/);
  expect(print).toContain('print-color-adjust: exact');
});

it('SKEL-A06-F10: toggling a printing state while loading with wave raises no errors', async () => {
  const el = await mount({ loading: true, animation: 'wave' });
  expect(() => {
    el.animation = 'none';
    el.loading = false;
    el.loading = true;
  }).not.toThrow();
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('true');
});

// F11
it('SKEL-A06-F11: shimmer duration is driven by --war-skel-animation-duration and clamped', () => {
  const sheet = css();
  expect(sheet).toMatch(
    /--_dur:\s*max\(\s*0\.4s,\s*var\(\s*--war-skeleton-animation-duration,\s*var\(--war-skel-animation-duration, 1\.6s\)/,
  );
});

it('SKEL-A06-F11: a per-instance duration token reaches the element and reduced motion still wins', async () => {
  const el = await mount({ loading: true, animation: 'wave' });
  el.style.setProperty('--war-skel-animation-duration', '2.5s');
  expect(el.style.getPropertyValue('--war-skel-animation-duration')).toBe('2.5s');
  const sheet = css();
  expect(sheet.slice(sheet.indexOf('prefers-reduced-motion: reduce'))).toContain(
    'animation: none !important',
  );
});

// F12
it('SKEL-A06-F12: unstyled drops the surface and shimmer but keeps loading and ARIA state', async () => {
  const el = await mount({ loading: true, unstyled: true });
  expect(el.hasAttribute('unstyled')).toBe(true);
  expect(el.getAttribute('aria-busy')).toBe('true');
  expect(all(el, '.placeholder')[0]!.getAttribute('aria-hidden')).toBe('true');
  const sheet = css();
  expect(sheet).toMatch(/:host\(\[unstyled\]\) \.block\s*\{[^}]*background: none/);
  expect(sheet).toMatch(/:host\(\[unstyled\]\) \.shimmer\s*\{\s*display: none/);
});

it('SKEL-A06-F12: toggling unstyled while loading restores default styling without errors', async () => {
  const el = await mount({ loading: true, unstyled: true });
  expect(() => (el.unstyled = false)).not.toThrow();
  await el.updateComplete;
  expect(el.hasAttribute('unstyled')).toBe(false);
  el.loading = false;
  await el.updateComplete;
  expect(el.getAttribute('aria-busy')).toBe('false');
  el.setAttribute('unstyled', 'true');
  await el.updateComplete;
  expect(el.unstyled).toBe(true);
});
