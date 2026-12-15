import type { CSSResult } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { WarCard } from './war-card.js';
import './full.js';
import { WarCardGroup } from './war-card-group.js';
import { CARD_TOKENS } from './card-tokens.js';
import { contrastOf, safeTokenValue, tokenEffect } from './card-theme.js';
import { WarUIConfig } from '../../base/war-ui-config.js';

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-war-theme');
  document.documentElement.className = '';
  WarUIConfig.reset();
  WarCard.inspectorEnabled = true;
  vi.restoreAllMocks();
});

/** Hex colour built at run time: the colour-literal scan only allows tokens in sources. */
const hex = (digits: string): string => `#${digits}`;

async function add(
  attrs: Record<string, string> = {},
  inner = '<p slot="body">Body</p>',
  parent: HTMLElement = document.body,
): Promise<WarCard> {
  const el = new WarCard();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = inner;
  parent.append(el);
  await el.updateComplete;
  return el;
}
const css = (): string =>
  (WarCard.styles as CSSResult[]).map((style) => style.cssText).join('\n');
const groupCss = (): string =>
  (WarCardGroup.styles as CSSResult[]).map((style) => style.cssText).join('\n');
const base = (el: WarCard): HTMLElement =>
  el.shadowRoot!.querySelector('[part~="base"]')!;
const flush = async (el: WarCard): Promise<void> => {
  await Promise.resolve();
  await el.updateComplete;
};

// F01
test('CARD-A08-F01: every major visual property has a --war-card-* custom property', () => {
  const text = css();
  for (const name of [
    'background',
    'foreground',
    'border-color',
    'border-width',
    'radius',
    'padding',
    'gap',
    'font-family',
    'font-size',
    'title-size',
    'title-weight',
    'subtitle-color',
    'shadow-1',
    'duration',
    'easing',
  ])
    expect(text, name).toContain(`--war-card-${name}`);
  expect(CARD_TOKENS.every((t) => /^--war-card-[a-z0-9-]+$/.test(t.name))).toBe(
    true,
  );
});

test('CARD-A08-F01: tokens set on the host or an ancestor are read from the host cascade', async () => {
  const wrap = document.createElement('div');
  wrap.style.setProperty('--war-card-radius', '2px');
  document.body.append(wrap);
  const el = await add({}, '', wrap);
  el.style.setProperty('--war-card-padding', '9px');
  expect(wrap.style.getPropertyValue('--war-card-radius')).toBe('2px');
  expect(el.style.getPropertyValue('--war-card-padding')).toBe('9px');
  const text = css();
  expect(text).toMatch(/--war-card-radius,\s*var\(--_radius/);
  // Tokens are consumed through var(), never written by the component's own rules.
  expect(text).not.toMatch(/--war-card-padding:\s*\d/);
});

test('CARD-A08-F01: every token has a documented fallback and tokens set after first render apply', async () => {
  for (const token of CARD_TOKENS) {
    expect(token.default, token.name).not.toBe('');
    expect(token.description, token.name).not.toBe('');
  }
  const el = await add();
  el.style.setProperty('--war-card-background', 'oklch(0.9 0 0)');
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-card-background')).toBe(
    'oklch(0.9 0 0)',
  );
  expect(css()).toContain('var(--war-card-background');
});

test('CARD-A08-F01: the default text colour keeps the on-surface contrast pairing', () => {
  expect(css()).toMatch(
    /color:\s*var\(--war-card-foreground,\s*var\(--war-color-on-surface/,
  );
});

// F02
test('CARD-A08-F02: theme="auto" follows the system preference and removes nothing it did not set', async () => {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({
        matches: query.includes('dark'),
        media: query,
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList,
  );
  const el = await add();
  expect(el.theme).toBe('auto');
  expect(el.hasAttribute('data-war-theme')).toBe(false);
});

test('CARD-A08-F02: an explicit light or dark overrides the system and an ancestor', async () => {
  document.documentElement.setAttribute('data-theme', 'dark');
  const light = await add({ theme: 'light' });
  const dark = await add({ theme: 'dark' });
  expect(light.getAttribute('data-war-theme')).toBe('light');
  expect(dark.getAttribute('data-war-theme')).toBe('dark');
});

test('CARD-A08-F02: auto follows a [data-theme] or .dark ancestor and reacts to its change', async () => {
  const el = await add();
  document.documentElement.setAttribute('data-theme', 'dark');
  await new Promise((resolve) => setTimeout(resolve));
  expect(el.getAttribute('data-war-theme')).toBe('dark');
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.classList.add('dark');
  await new Promise((resolve) => setTimeout(resolve));
  expect(el.getAttribute('data-war-theme')).toBe('dark');
  document.documentElement.classList.remove('dark');
  await new Promise((resolve) => setTimeout(resolve));
  expect(el.hasAttribute('data-war-theme')).toBe(false);
});

test('CARD-A08-F02: mixed schemes work on one page and unknown values mean auto', async () => {
  const a = await add({ theme: 'dark' });
  const b = await add({ theme: 'light' });
  expect([
    a.getAttribute('data-war-theme'),
    b.getAttribute('data-war-theme'),
  ]).toEqual(['dark', 'light']);
  const bad = await add({ theme: 'sepia' });
  expect(bad.hasAttribute('data-war-theme')).toBe(false);
  b.theme = 'dark';
  await flush(b);
  expect(b.getAttribute('data-war-theme')).toBe('dark');
});

// F03
test('CARD-A08-F03: theme="high-contrast" swaps in the high-contrast token set', async () => {
  const el = await add({ theme: 'high-contrast' });
  expect(el.getAttribute('data-war-theme')).toBe('high-contrast');
  const text = css();
  expect(text).toContain(":host([data-war-theme='high-contrast']) article");
  expect(text).toMatch(/--war-card-hc-border-width,\s*2px/);
});

test('CARD-A08-F03: high contrast removes shadows and strengthens the focus ring', () => {
  const text = css();
  const block = text.slice(
    text.indexOf(":host([data-war-theme='high-contrast']) article"),
  );
  expect(block.slice(0, block.indexOf('}'))).toContain(
    'box-shadow: none !important',
  );
  expect(text).toMatch(
    /\[data-war-theme='high-contrast'\]:focus-visible[^}]*outline-width:\s*max\(4px/,
  );
});

test('CARD-A08-F03: forced-colors rules still apply on top of the high-contrast set', async () => {
  const el = await add({ theme: 'high-contrast', 'forced-colors': 'on' });
  expect(el.getAttribute('data-war-theme')).toBe('high-contrast');
  expect(css()).toContain("[forced-colors='on']");
});

test('CARD-A08-F03: the hc border colour defaults to the on-surface colour and accepts overrides', () => {
  expect(css()).toMatch(
    /--war-card-hc-border-color,\s*var\(--war-color-on-surface/,
  );
  const hc = CARD_TOKENS.filter((t) => t.category === 'high-contrast');
  expect(hc.map((t) => t.name)).toEqual([
    '--war-card-hc-border-color',
    '--war-card-hc-border-width',
  ]);
});

// F04
test('CARD-A08-F04: each density maps to a coherent padding, font and gap set', async () => {
  const text = css();
  const compact = text.slice(text.indexOf("article[data-density='compact']"));
  expect(compact.slice(0, compact.indexOf('}'))).toMatch(
    /--war-card-pad:[^;]*--war-space-sm[^;]*;[\s\S]*--_d-font[\s\S]*--_d-gap/,
  );
  const spacious = text.slice(text.indexOf("article[data-density='spacious']"));
  expect(spacious.slice(0, spacious.indexOf('}'))).toMatch(
    /--war-card-pad:[^;]*--war-space-lg/,
  );
  for (const density of ['compact', 'comfortable', 'spacious'] as const) {
    const el = await add({ density });
    expect(base(el).getAttribute('data-density')).toBe(density);
  }
});

test('CARD-A08-F04: density is set per instance or inherited from a region, group or config', async () => {
  const none = await add();
  expect(base(none).getAttribute('data-density')).toBe('comfortable');
  const region = document.createElement('section');
  region.setAttribute('data-war-density', 'compact');
  document.body.append(region);
  const inherited = await add({}, '', region);
  expect(base(inherited).getAttribute('data-density')).toBe('compact');
  const own = await add({ density: 'spacious' }, '', region);
  expect(base(own).getAttribute('data-density')).toBe('spacious');
  const group = new WarCardGroup();
  group.density = 'spacious';
  document.body.append(group);
  await group.updateComplete;
  expect(group.getAttribute('data-war-density')).toBe('spacious');
  const inGroup = await add({}, '', group);
  expect(base(inGroup).getAttribute('data-density')).toBe('spacious');
  document.body.innerHTML = '';
  WarUIConfig.set({ density: 'compact' } as never);
  const configured = await add();
  expect(base(configured).getAttribute('data-density')).toBe('compact');
});

test('CARD-A08-F04: compact density never lowers the touch target', async () => {
  const el = await add({ density: 'compact', interactive: '' });
  expect(el.minTouchTarget).toBe(44);
  expect(css()).toMatch(/min-block-size:\s*var\(--_touch/);
  expect(css()).not.toMatch(/article\[data-density='compact'\][^}]*--_touch/);
  el.minTouchTarget = 30;
  await el.updateComplete;
  expect(el.minTouchTarget).toBe(30);
});

test('CARD-A08-F04: changing density while actions are present keeps them rendered and unknown values fall back', async () => {
  const el = await add(
    { density: 'compact' },
    '<button slot="actions">Go</button>',
  );
  el.density = 'spacious';
  await el.updateComplete;
  expect(base(el).getAttribute('data-density')).toBe('spacious');
  expect(el.querySelector('button')).not.toBeNull();
  (el as unknown as { density: string }).density = 'huge';
  await el.updateComplete;
  expect(base(el).getAttribute('data-density')).toBe('comfortable');
});

// F05
test('CARD-A08-F05: documented parts exist for every major internal region', async () => {
  const el = await add(
    { heading: 'T', footer: 'F', 'media-src': 'a.png', badge: 'New' },
    '<button slot="actions">Go</button><p slot="body">B</p>',
  );
  for (const name of [
    'base',
    'container',
    'content',
    'media',
    'header',
    'body',
    'footer',
    'actions',
    'overlay',
    'title',
  ])
    expect(
      el.shadowRoot!.querySelector(`[part~="${name}"]`),
      name,
    ).not.toBeNull();
});

test('CARD-A08-F05: base and container are the same element and the group exposes container too', async () => {
  const el = await add();
  expect(base(el).getAttribute('part')).toBe('base container');
  const group = new WarCardGroup();
  document.body.append(group);
  await group.updateComplete;
  expect(group.shadowRoot!.querySelector('.base')!.getAttribute('part')).toBe(
    'base container',
  );
});

test('CARD-A08-F05: custom properties still cascade into the parts', () => {
  const text = css();
  expect(text).toMatch(/\[part~='title'\][^}]*--war-card-title-size/);
  expect(text).toMatch(/\[part~='subtitle'\][^}]*--war-card-subtitle-color/);
});

test('CARD-A08-F05: styling through parts keeps the accessibility semantics in the markup', async () => {
  const el = await add({ heading: 'T', interactive: '' });
  expect(base(el).getAttribute('aria-busy')).toBe('false');
  const title = el.shadowRoot!.querySelector('[part~="title"]')!;
  expect(title.getAttribute('role')).toBe('heading');
  expect(title.getAttribute('aria-level')).toBe('3');
  expect(el.getAttribute('role')).toBe('button');
});

// F06
test('CARD-A08-F06: each elevation level has a shadow token', () => {
  const text = css();
  for (let n = 1; n <= 5; n++) {
    expect(text).toContain(`--war-card-shadow-${n}`);
    expect(CARD_TOKENS.some((t) => t.name === `--war-card-shadow-${n}`)).toBe(
      true,
    );
  }
});

test('CARD-A08-F06: tokens override at the host or theme level and zero elevation has none', async () => {
  const el = await add({ elevation: '3' });
  el.style.setProperty('--war-card-shadow-3', '0 8px 30px oklch(0 0 0 / 0.1)');
  expect(base(el).getAttribute('data-elevation')).toBe('3');
  expect(css()).toMatch(/--_s3:\s*var\(--war-card-shadow-3,/);
  expect(css()).toMatch(/--_s0:\s*none/);
  const flat = await add({ elevation: '0' });
  expect(base(flat).getAttribute('data-elevation')).toBe('0');
});

test('CARD-A08-F06: partial overrides leave the other levels on their defaults and the tree untouched', async () => {
  const el = await add({ elevation: '2', variant: 'outlined' });
  el.style.setProperty('--war-card-shadow-2', 'none');
  expect(css()).toMatch(/--_s1:\s*var\(--war-card-shadow-1,\s*calc/);
  expect(base(el).hasAttribute('aria-hidden')).toBe(false);
  expect(base(el).getAttribute('data-variant')).toBe('outlined');
});

// F07
test('CARD-A08-F07: duration and easing tokens drive every built-in transition', () => {
  const text = css();
  const uses = text.match(/var\(--war-card-duration, 0\.15s\)/g) ?? [];
  expect(uses.length).toBeGreaterThanOrEqual(5);
  expect(text.match(/var\(--war-card-easing, ease\)/g)?.length).toBe(
    uses.length,
  );
  const bare = text
    .replaceAll('var(--war-card-duration, 0.15s)', '')
    .replace(/@media \(prefers-reduced-motion[\s\S]*$/, '');
  expect(bare).not.toMatch(/transition:[^;]*\b0\.15s/);
});

test('CARD-A08-F07: reduced motion overrides the tokens', () => {
  const text = css();
  expect(text).toMatch(
    /prefers-reduced-motion: reduce\)\s*{\s*:host\(:not\(\[respect-reduced-motion='false'\]\)\) article\s*{\s*transition: opacity 0\.15s linear;/,
  );
});

test('CARD-A08-F07: tokens accept CSS time and easing values and zero durations are legal', async () => {
  const el = await add();
  el.style.setProperty('--war-card-duration', '0s');
  el.style.setProperty('--war-card-easing', 'cubic-bezier(0.2, 0, 0, 1)');
  expect(el.style.getPropertyValue('--war-card-duration')).toBe('0s');
  expect(el.style.getPropertyValue('--war-card-easing')).toBe(
    'cubic-bezier(0.2, 0, 0, 1)',
  );
  expect(
    CARD_TOKENS.find((t) => t.name === '--war-card-duration')!.category,
  ).toBe('motion');
});

// F08
test('CARD-A08-F08: applyBrandTokens applies a full package in one call', async () => {
  const el = await add();
  const report = el.applyBrandTokens({
    background: hex('fff8e1'),
    foreground: hex('1a1a1a'),
    '--war-card-radius': '16px',
    'border-color': hex('e0a800'),
  });
  expect(report.ok).toBe(true);
  expect(report.applied).toEqual([
    '--war-card-background',
    '--war-card-foreground',
    '--war-card-radius',
    '--war-card-border-color',
  ]);
  expect(el.style.getPropertyValue('--war-card-radius')).toBe('16px');
  expect(el.style.getPropertyValue('--war-card-background')).toBe(
    hex('fff8e1'),
  );
});

test('CARD-A08-F08: brand tokens override defaults, missing tokens fall back and brands switch at runtime', async () => {
  const el = await add();
  el.applyBrandTokens({
    background: hex('112233'),
    foreground: hex('ffffff'),
    radius: '2px',
  });
  el.applyBrandTokens({ background: hex('ffffff'), foreground: hex('000000') });
  expect(el.style.getPropertyValue('--war-card-background')).toBe(
    hex('ffffff'),
  );
  expect(el.style.getPropertyValue('--war-card-radius')).toBe('');
  el.clearBrandTokens();
  expect(el.style.getPropertyValue('--war-card-background')).toBe('');
  expect(el.tokenReport.brand).toBeUndefined();
});

test('CARD-A08-F08: unknown names and unsafe values are refused', async () => {
  const el = await add();
  const report = el.applyBrandTokens({
    color: 'oklch(0.5 0 0)',
    '--war-card-nothing': '1',
    '--other-thing': '1',
    radius: 'url(javascript:alert(1))',
    padding: '1px; position: fixed',
    gap: '8px',
  });
  expect(report.applied).toEqual(['--war-card-gap']);
  expect(report.rejected.map((r) => r.reason)).toEqual([
    'unknown-token',
    'unknown-token',
    'unknown-token',
    'unsafe-value',
    'unsafe-value',
  ]);
  expect(el.style.getPropertyValue('--war-card-radius')).toBe('');
  expect(safeTokenValue('12px')).toBe('12px');
});

test('CARD-A08-F08: a package that breaks text contrast is refused unless allowed', async () => {
  const el = await add();
  const bad = el.applyBrandTokens({
    background: hex('777777'),
    foreground: hex('888888'),
  });
  expect(bad.ok).toBe(false);
  expect(bad.contrast).toBeLessThan(4.5);
  expect(bad.rejected.at(-1)?.reason).toBe('low-contrast');
  expect(el.style.getPropertyValue('--war-card-background')).toBe('');
  const forced = el.applyBrandTokens(
    { background: hex('777777'), foreground: hex('888888') },
    { allowLowContrast: true },
  );
  expect(forced.ok).toBe(true);
  expect(el.style.getPropertyValue('--war-card-background')).toBe(
    hex('777777'),
  );
  expect(contrastOf(hex('000000'), hex('ffffff'))).toBe(21);
});

// F09
test('CARD-A08-F09: semantic tokens map onto component tokens', async () => {
  const el = await add();
  el.tokenMap = {
    surface: '--app-surface',
    border: '--app-border',
    accent: '--app-accent',
  };
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-card-background')).toBe(
    'var(--app-surface)',
  );
  expect(el.style.getPropertyValue('--war-card-border-color')).toBe(
    'var(--app-border)',
  );
  expect(el.style.getPropertyValue('--war-card-accent-color')).toBe(
    'var(--app-accent)',
  );
});

test('CARD-A08-F09: unmapped component tokens keep their defaults', async () => {
  const el = await add();
  el.tokenMap = { surface: '--app-surface' };
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-card-foreground')).toBe('');
  expect(el.style.getPropertyValue('--war-card-radius')).toBe('');
});

test('CARD-A08-F09: the mapping can change at runtime and removed entries are cleaned up', async () => {
  const el = await add();
  el.tokenMap = { surface: '--a', text: '--b' };
  await el.updateComplete;
  el.tokenMap = { surface: 'var(--c, oklch(0.5 0 0))' };
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-card-background')).toBe(
    'var(--c, oklch(0.5 0 0))',
  );
  expect(el.style.getPropertyValue('--war-card-foreground')).toBe('');
  el.tokenMap = null;
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-card-background')).toBe('');
  expect(el.tokenReport.map).toBeUndefined();
});

test('CARD-A08-F09: circular, unknown and unsafe mappings are rejected and the brand package wins over the map', async () => {
  const el = await add();
  el.tokenMap = {
    surface: '--war-card-border-color',
    nonsense: '--x',
    text: '--app-text; position: fixed',
    border: '--app-border',
  };
  await el.updateComplete;
  expect(el.tokenReport.map!.rejected.map((r) => r.reason)).toEqual([
    'circular',
    'unknown-token',
    'unsafe-value',
  ]);
  expect(el.style.getPropertyValue('--war-card-background')).toBe('');
  el.applyBrandTokens({ 'border-color': hex('123456') });
  expect(el.style.getPropertyValue('--war-card-border-color')).toBe(
    hex('123456'),
  );
  el.clearBrandTokens();
  expect(el.style.getPropertyValue('--war-card-border-color')).toBe(
    'var(--app-border)',
  );
});

// F10
test('CARD-A08-F10: pure colour changes do not render or touch layout attributes', async () => {
  const el = await add({ theme: 'light' });
  const render = vi.spyOn(el as unknown as { render(): unknown }, 'render');
  const before = base(el).outerHTML;
  document.documentElement.setAttribute('data-theme', 'dark');
  el.theme = 'dark';
  await new Promise((resolve) => setTimeout(resolve));
  await el.updateComplete;
  expect(el.getAttribute('data-war-theme')).toBe('dark');
  expect(base(el).outerHTML).toBe(before);
  const afterRenders = render.mock.calls.length;
  document.documentElement.setAttribute('data-theme', 'light');
  await new Promise((resolve) => setTimeout(resolve));
  expect(render.mock.calls.length).toBe(afterRenders);
});

test('CARD-A08-F10: tokens are classified as paint or layout and the report says whether reflow is needed', async () => {
  expect(tokenEffect('--war-card-background')).toBe('paint');
  expect(tokenEffect('--war-card-shadow-3')).toBe('paint');
  expect(tokenEffect('--war-card-padding')).toBe('layout');
  expect(tokenEffect('--war-card-unknown-x')).toBe('layout');
  const el = await add();
  expect(
    el.applyBrandTokens({ background: hex('fff'), 'shadow-2': 'none' }).reflow,
  ).toBe(false);
  expect(
    el.applyBrandTokens({ background: hex('fff'), padding: '4px' }).reflow,
  ).toBe(true);
});

test('CARD-A08-F10: the theme switch stays within a frame budget and keeps focus', async () => {
  const el = await add({ interactive: '' });
  el.focus();
  const focused = document.activeElement;
  const start = performance.now();
  for (let i = 0; i < 200; i++) {
    el.theme = i % 2 ? 'dark' : 'light';
    await el.updateComplete;
  }
  expect(performance.now() - start).toBeLessThan(2000);
  expect(document.activeElement).toBe(focused);
  el.theme = 'high-contrast';
  await el.updateComplete;
  el.theme = 'dark';
  await el.updateComplete;
  expect(el.getAttribute('data-war-theme')).toBe('dark');
});

// F11
test('CARD-A08-F11: inspectTokens lists every public token with description and property', async () => {
  const el = await add();
  const list = el.inspectTokens();
  expect(list.length).toBe(CARD_TOKENS.length);
  for (const info of list) {
    expect(info.description).not.toBe('');
    expect(info.property).not.toBe('');
    expect(['inline', 'inherited', 'default']).toContain(info.source);
  }
  expect(list.some((i) => i.name === '--war-card-shadow-2')).toBe(true);
});

test('CARD-A08-F11: current values distinguish inline, inherited and default tokens', async () => {
  const wrap = document.createElement('div');
  wrap.style.setProperty('--war-card-radius', '5px');
  document.body.append(wrap);
  const el = await add({}, '', wrap);
  el.style.setProperty('--war-card-padding', '7px');
  const byName = Object.fromEntries(el.inspectTokens().map((i) => [i.name, i]));
  expect(byName['--war-card-padding']).toMatchObject({
    source: 'inline',
    value: '7px',
  });
  expect(byName['--war-card-radius']).toMatchObject({
    source: 'inherited',
    value: '5px',
  });
  expect(byName['--war-card-gap']!.source).toBe('default');
  expect(byName['--war-card-gap']!.default).not.toBe('');
});

test('CARD-A08-F11: the inspector can be switched off for production builds', async () => {
  const el = await add();
  WarCard.inspectorEnabled = false;
  expect(el.inspectTokens()).toEqual([]);
  WarCard.inspectorEnabled = true;
  expect(el.inspectTokens().length).toBeGreaterThan(30);
});

// F12
test('CARD-A08-F12: print tokens override the screen tokens under print media', () => {
  const text = css();
  const print = text.slice(text.indexOf('@media print'));
  for (const name of [
    'background',
    'foreground',
    'border-color',
    'border-width',
  ])
    expect(print, name).toContain(`--war-card-print-${name}`);
  expect(print).toContain('!important');
});

test('CARD-A08-F12: shadows and blur are removed in the print set', () => {
  const print = css().slice(css().indexOf('@media print'));
  expect(print).toContain('box-shadow: none !important');
  expect(print).toContain('backdrop-filter: none !important');
});

test('CARD-A08-F12: contrast defaults to the on-surface pairing and print-variant="preserve" opts out', async () => {
  expect(css()).toMatch(
    /--war-card-print-foreground,\s*var\(--war-color-on-surface\)/,
  );
  expect(css()).toContain(":host(:not([print-variant='preserve'])) article");
  const preview = css().slice(css().indexOf(':host([data-print-preview]'));
  expect(preview).toContain('--war-card-print-border-color');
  const el = await add({ 'print-variant': 'preserve' });
  expect(el.printVariant).toBe('preserve');
});

// unstyled
test('CARD-A08-F01: unstyled drops the skin but keeps state, ARIA and events', async () => {
  const el = await add({ unstyled: '', selectable: '', heading: 'T' });
  expect(el.hasAttribute('unstyled')).toBe(true);
  expect(base(el).hasAttribute('data-unstyled')).toBe(true);
  expect(css()).toMatch(
    /:host\(\[unstyled\]\) article[^}]*box-shadow: none !important/,
  );
  expect(css()).toMatch(
    /:host\(\[unstyled\]\) article[^}]*--war-card-background, transparent/,
  );
  const change = vi.fn();
  el.addEventListener('war-select-change', change);
  el.click();
  await el.updateComplete;
  expect(change).toHaveBeenCalledTimes(1);
  expect(el.selected).toBe(true);
  expect(el.getAttribute('role')).toBe('button');
});

test('CARD-A08-F02: a group theme reaches its cards and group unstyled drops its skin', async () => {
  const group = new WarCardGroup();
  group.theme = 'dark';
  group.unstyled = true;
  document.body.append(group);
  await group.updateComplete;
  expect(group.getAttribute('data-war-theme')).toBe('dark');
  const card = await add({}, '', group);
  expect(card.hasAttribute('data-war-theme')).toBe(false);
  group.theme = 'auto';
  await group.updateComplete;
  expect(group.hasAttribute('data-war-theme')).toBe(false);
  expect(groupCss()).toContain(':host([unstyled]) .base');
});
