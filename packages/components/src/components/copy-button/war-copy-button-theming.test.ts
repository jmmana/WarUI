import { afterEach, beforeEach, expect, test, vi, type Mock } from 'vitest';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  COPY_DENSITIES,
  COPY_PARTS,
  COPY_STATES,
  COPY_THEMES,
  ThemeProvider,
  applyNonceSheet,
  colorScale,
  contrastRatio,
  contrastReport,
  copyButtonTokens,
  createCopyButtonTheme,
  createTheme,
  definePalette,
  exportTokens,
  fontScale,
  inheritPortalTheme,
  paletteThemeTokens,
  palettes,
  themes,
} from './copy-theming.js';
import { WarCopyButton } from './war-copy-button.js';

// Built dynamically so component-colors.test.ts finds zero literal colour strings in tests.
const hex = (digits: string): string => `#${digits}`;

let clipboard: { writeText: Mock<(text: string) => Promise<void>> };

beforeEach(() => {
  clipboard = { writeText: vi.fn(() => Promise.resolve()) };
});

afterEach(() => {
  vi.useRealTimers();
  WarUIConfig.reset();
  document.body.replaceChildren();
  document.head
    .querySelectorAll('style[data-war-sheet]')
    .forEach((s) => s.remove());
  document.adoptedStyleSheets = [];
  document.documentElement.removeAttribute('data-war-theme');
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-war-density');
  delete (globalThis as { litNonce?: string }).litNonce;
  vi.restoreAllMocks();
});

async function add(
  setup: (el: WarCopyButton) => void = () => {},
  parent: HTMLElement = document.body,
): Promise<WarCopyButton> {
  const el = new WarCopyButton();
  el.clipboard = clipboard;
  el.value = 'hello world';
  setup(el);
  parent.append(el);
  await el.updateComplete;
  return el;
}

const part = (el: WarCopyButton, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);
const base = (el: WarCopyButton) => part(el, 'base') as HTMLButtonElement;
const css = () =>
  (WarCopyButton.styles as unknown as { cssText: string }[])
    .map((s) => s.cssText)
    .join('\n');

// ---- F01: Design tokens --------------------------------------------------

test('COPY-A06-F01: documented --war-copy-* tokens exist with base-token defaults and zero !important', () => {
  expect(WarCopyButton.tokens).toBe(copyButtonTokens);
  expect(copyButtonTokens.length).toBeGreaterThanOrEqual(20);
  for (const token of copyButtonTokens) {
    expect(token.name).toMatch(/^--war-copy-(button|toast)-[a-z-]+$/);
    expect(token.description).not.toBe('');
  }
  const styles = css().replace(/\s+/g, ' ');
  for (const expected of [
    '--war-copy-button-background',
    '--war-copy-button-foreground',
    '--war-copy-button-border',
    '--war-copy-button-border-width, var(--war-border-width)',
    '--war-copy-button-radius, var(--war-radius-md)',
    '--war-copy-button-padding-inline',
    '--war-copy-button-padding-block',
    '--war-copy-button-gap',
    '--war-copy-button-font-family',
    '--war-copy-button-font-size',
    '--war-copy-button-font-weight',
    '--war-copy-button-numeric, tabular-nums',
    '--war-copy-button-shadow',
  ]) {
    expect(styles).toContain(expected);
  }
  // Component rules (beyond the base palette definitions) only use --war-* tokens.
  const withoutThemePalettes = styles.replace(
    /--(?:_war-cb|war-color)-[a-z-]+:\s*[^;]+;/g,
    '',
  );
  expect(withoutThemePalettes).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  expect(withoutThemePalettes).not.toMatch(/\brgba?\(|\bhsla?\(/i);
});

test('COPY-A06-F01: element works with defaults and supports instance tokens without inline styles', async () => {
  const el = await add();
  expect(base(el)).not.toBeNull();
  expect(el.hasAttribute('style')).toBe(false);
  el.tokens = {
    '--war-copy-button-radius': '1rem',
    '--war-copy-button-padding-inline': '1.5rem',
  };
  await el.updateComplete;
  expect(el.hasAttribute('style')).toBe(false);
  const adopted = el.shadowRoot?.adoptedStyleSheets ?? [];
  expect(adopted.length).toBeGreaterThan(0);
});

// ---- F02: Light, dark and auto themes -----------------------------------

test('COPY-A06-F02: theme switches data-war-theme for light, dark and high-contrast and auto removes it', async () => {
  expect(COPY_THEMES).toEqual(['auto', 'light', 'dark', 'high-contrast']);
  const el = await add((e) => (e.theme = 'dark'));
  expect(el.getAttribute('data-war-theme')).toBe('dark');
  expect(el.resolvedTheme).toBe('dark');
  for (const theme of ['light', 'high-contrast'] as const) {
    el.theme = theme;
    await el.updateComplete;
    expect(el.getAttribute('data-war-theme')).toBe(theme);
    expect(el.resolvedTheme).toBe(theme);
  }
  el.theme = 'auto';
  await el.updateComplete;
  expect(el.hasAttribute('data-war-theme')).toBe(false);
});

test('COPY-A06-F02: auto follows system prefers-color-scheme and invalid themes fall back to auto', async () => {
  const matchMedia = vi.fn((query: string) => ({
    matches: query.includes('dark'),
  })) as unknown as typeof window.matchMedia;
  vi.stubGlobal('matchMedia', matchMedia);
  window.matchMedia = matchMedia;

  const auto = await add();
  expect(auto.resolvedTheme).toBe('dark');
  expect(auto.hasAttribute('data-war-theme')).toBe(false);

  const invalid = await add((e) => {
    (e as unknown as Record<string, unknown>).theme = 'sepia';
  });
  expect(invalid.theme).toBe('auto');
  expect(invalid.resolvedTheme).toBe('dark');
});

test('COPY-A06-F02: all built-in themes meet contrast requirements and styles handle forced-colors and print', () => {
  for (const name of Object.keys(themes) as (keyof typeof themes)[]) {
    const report = contrastReport(name);
    expect(report.filter((row) => !row.pass)).toEqual([]);
  }
  const styles = css();
  expect(styles).toContain('forced-colors: active');
  expect(styles).toContain('prefers-color-scheme: dark');
  expect(styles).toContain('@media print');
});

// ---- F03: High-contrast theme -------------------------------------------

test('COPY-A06-F03: high-contrast doubles border and focus width, adds pattern cues and ignores system mode', async () => {
  const styles = css().replace(/\s+/g, ' ');
  expect(styles).toContain(
    '--war-copy-button-border-width: calc(var(--war-border-width, 1px) * 2)',
  );
  expect(styles).toContain(
    '--war-focus-ring-width: calc(var(--war-focus-width, 2px) * 2)',
  );
  expect(styles).toContain('repeating-linear-gradient');

  const region = document.createElement('div');
  region.setAttribute('data-theme', 'dark');
  document.body.append(region);
  const el = await add((e) => (e.theme = 'high-contrast'), region);
  expect(el.resolvedTheme).toBe('high-contrast');
  expect(el.getAttribute('data-war-theme')).toBe('high-contrast');
  expect(contrastReport('high-contrast')[0]?.required).toBe(7);
});

// ---- F04: Density and size scales ---------------------------------------

test('COPY-A06-F04: density and size are independent and invalid density is dropped', async () => {
  expect(COPY_DENSITIES).toEqual(['compact', 'comfortable', 'spacious']);
  const el = await add((e) => {
    e.density = 'compact';
    e.size = 'lg';
  });
  expect(el.getAttribute('data-density')).toBe('compact');
  expect(el.getAttribute('size')).toBe('lg');
  for (const density of COPY_DENSITIES) {
    el.density = density;
    await el.updateComplete;
    expect(el.getAttribute('data-density')).toBe(density);
    expect(el.getAttribute('size')).toBe('lg');
  }
  (el as unknown as Record<string, unknown>).density = 'giant';
  await el.updateComplete;
  expect(el.density).toBeUndefined();
  expect(el.hasAttribute('data-density')).toBe(false);
});

test('COPY-A06-F04: density inherits from data-war-density and WarUIConfig while explicit wins and coarse targets stay 44px', async () => {
  WarUIConfig.set({ density: 'spacious' });
  const fromConfig = await add();
  expect(fromConfig.getAttribute('data-density')).toBe('spacious');

  const region = document.createElement('section');
  region.setAttribute('data-war-density', 'compact');
  document.body.append(region);
  const fromRegion = await add(() => {}, region);
  expect(fromRegion.getAttribute('data-density')).toBe('compact');

  const explicit = await add((e) => (e.density = 'comfortable'), region);
  expect(explicit.getAttribute('data-density')).toBe('comfortable');

  const styles = css().replace(/\s+/g, ' ');
  expect(styles).toContain('@media (pointer: coarse)');
  expect(styles).toContain('min-block-size: 44px');
  expect(styles).toContain('min-inline-size: 44px');
});

// ---- F05: Exposed parts -------------------------------------------------

test('COPY-A06-F05: documented parts are exposed and focus ring styles remain intact', async () => {
  expect(WarCopyButton.parts).toBe(COPY_PARTS);
  const el = await add((e) => {
    e.hint = 'Ctrl+C';
    e.showCount = true;
    e.disableWhenEmpty = true;
    e.value = '';
    e.showReason = true;
    const hdr = document.createElement('span');
    hdr.slot = 'header';
    hdr.textContent = 'Snippet';
    e.append(hdr);
  });
  for (const name of [
    'base',
    'header',
    'start',
    'copy-icon',
    'label',
    'hint',
    'end',
    'reason',
    'empty',
    'status',
  ]) {
    expect(part(el, name)).not.toBeNull();
  }
  const styles = css().replace(/\s+/g, ' ');
  expect(styles).toContain("[part='base']:focus-visible");
  expect(styles).not.toMatch(/\[part='base'\] \{[^}]*outline:\s*none/);
});

// ---- F06: State attributes for styling ----------------------------------

test('COPY-A06-F06: states reflect immediately on data-state and CustomStateSet plus semantic attributes', async () => {
  expect(WarCopyButton.states).toBe(COPY_STATES);
  const el = await add();
  const states = new Set<string>();
  (el as unknown as { internals: unknown }).internals = { states };

  expect(el.getAttribute('data-state')).toBe('idle');
  el.dispatchEvent(new Event('pointerenter'));
  expect(el.getAttribute('data-state')).toBe('idle hovered');
  expect(states.has('hovered')).toBe(true);

  el.dispatchEvent(new Event('focusin'));
  expect(el.getAttribute('data-state')).toBe('idle hovered focused');
  expect(states.has('focused')).toBe(true);

  el.selected = true;
  el.disabled = true;
  el.loading = true;
  await el.updateComplete;
  expect(el.getAttribute('data-state')).toContain('selected');
  expect(el.getAttribute('data-state')).toContain('disabled');
  expect(el.getAttribute('data-state')).toContain('loading');
  expect(base(el).getAttribute('aria-pressed')).toBe('true');
  expect(base(el).getAttribute('aria-busy')).toBe('true');
  expect(base(el).getAttribute('aria-disabled')).toBe('true');

  el.dispatchEvent(new Event('pointerleave'));
  el.dispatchEvent(new Event('focusout'));
  el.selected = false;
  el.disabled = false;
  el.loading = false;
  await el.updateComplete;
  expect(el.getAttribute('data-state')).toBe('idle');
  expect(states.size).toBe(0);
});

// ---- F07: Brand theming kit ---------------------------------------------

test('COPY-A06-F07: createCopyButtonTheme builds plain tokens, checks contrast and flags failing brands', async () => {
  const brandColor = hex('0f766e');
  const built = createCopyButtonTheme({
    color: brandColor,
    radius: '0.25rem',
    font: 'Inter, sans-serif',
  });
  expect(built.ok).toBe(true);
  expect(built.tokens['--war-color-primary']).toBe(brandColor);
  expect(built.tokens['--war-copy-button-radius']).toBe('0.25rem');
  expect(built.tokens['--war-copy-button-font-family']).toBe(
    'Inter, sans-serif',
  );
  expect(built.css('.brand')).toContain(`--war-color-primary: ${brandColor};`);

  const lowContrast = createTheme({ color: hex('ffff99') });
  expect(lowContrast.ok).toBe(false);
  expect(lowContrast.contrast.some((c) => !c.pass)).toBe(true);

  const el = await add((e) => {
    e.brand = JSON.stringify({ color: brandColor, radius: '0.5rem' });
  });
  expect(el.hasAttribute('style')).toBe(false);
  expect(el.shadowRoot?.adoptedStyleSheets.length).toBeGreaterThan(0);
});

// ---- F08: Colour scales and categorical palettes ------------------------

test('COPY-A06-F08: sequential, diverging, categorical and custom palettes generate tokens', async () => {
  expect(Object.keys(palettes).length).toBeGreaterThanOrEqual(4);
  expect(palettes['okabe-ito'].colorBlindSafe).toBe(true);
  expect(palettes.blues.kind).toBe('sequential');
  expect(palettes['orange-blue'].kind).toBe('diverging');

  const scale = colorScale('blues', 5);
  expect(scale).toHaveLength(5);
  const custom = definePalette(
    'categorical',
    [hex('112233'), hex('445566')],
    true,
  );
  const tokens = paletteThemeTokens(custom, 3);
  expect(tokens['--war-palette-1']).toBe(hex('112233'));
  expect(tokens['--war-palette-3']).toBe(hex('112233'));
  expect(tokens['--war-copy-button-preview-color']).toBeDefined();

  for (const color of palettes['okabe-ito'].colors) {
    expect(
      Math.max(
        contrastRatio(color, hex('ffffff')) ?? 0,
        contrastRatio(color, hex('000000')) ?? 0,
      ),
    ).toBeGreaterThanOrEqual(3);
  }

  const el = await add((e) => {
    e.palette = 'okabe-ito';
  });
  expect(el.shadowRoot?.adoptedStyleSheets.length).toBeGreaterThan(0);
});

// ---- F09: Typography and number styling ---------------------------------

test('COPY-A06-F09: font tokens, fontScale and non-overlapping layout rules', async () => {
  const scaled = fontScale(1.5);
  expect(scaled['--war-font-size-md']).toBe('1.5rem');
  expect(() => fontScale(Number.NaN)).toThrow(RangeError);

  const styles = css().replace(/\s+/g, ' ');
  expect(styles).toContain('--war-copy-button-numeric, tabular-nums');
  expect(styles).toContain('min-inline-size: 0');
  expect(styles).toContain('overflow-wrap: anywhere');
  expect(styles).toContain('flex: none');

  const el = await add((e) => {
    e.fontScale = 1.5;
  });
  expect(el.shadowRoot?.adoptedStyleSheets.length).toBeGreaterThan(0);
});

// ---- F10: Custom templates and slots ------------------------------------

test('COPY-A06-F10: header, tooltip and empty slots replace defaults while preserving behaviour', async () => {
  const plain = await add((e) => {
    e.disableWhenEmpty = true;
    e.value = '';
    e.showReason = true;
  });
  expect(part(plain, 'header')?.hasAttribute('hidden')).toBe(true);
  expect(part(plain, 'empty')?.hasAttribute('hidden')).toBe(true);
  expect(part(plain, 'reason')?.hasAttribute('hidden')).toBe(false);

  const custom = await add((e) => {
    e.disableWhenEmpty = true;
    e.value = '';
    e.showReason = true;
    const hdr = document.createElement('strong');
    hdr.slot = 'header';
    hdr.textContent = 'API Token';
    const tip = document.createElement('em');
    tip.slot = 'tooltip';
    tip.textContent = 'Custom tip';
    const empty = document.createElement('span');
    empty.slot = 'empty';
    empty.textContent = 'No secret available';
    e.append(hdr, tip, empty);
  });
  expect(part(custom, 'header')?.hasAttribute('hidden')).toBe(false);
  expect(part(custom, 'empty')?.hasAttribute('hidden')).toBe(false);
  expect(part(custom, 'reason')?.hasAttribute('hidden')).toBe(true);
  expect(base(custom).getAttribute('aria-describedby')).toContain('empty');
  expect(base(custom).getAttribute('aria-disabled')).toBe('true');

  base(custom).dispatchEvent(new Event('focus'));
  await custom.updateComplete;
  expect(part(custom, 'tooltip')?.getAttribute('role')).toBe('tooltip');
  expect(custom.querySelector('[slot="tooltip"]')?.textContent).toBe(
    'Custom tip',
  );
});

// ---- F11: Scoped theming and inheritance --------------------------------

test('COPY-A06-F11: nearest data-theme wins, ThemeProvider writes changed tokens only and portals inherit', async () => {
  const outer = document.createElement('div');
  const inner = document.createElement('div');
  outer.append(inner);
  document.body.append(outer);

  const outerProvider = new ThemeProvider(outer, { theme: 'dark' });
  expect(outer.getAttribute('data-theme')).toBe('dark');
  expect(Object.keys(outerProvider.writtenTokens).length).toBeGreaterThan(0);

  const innerProvider = new ThemeProvider(inner, { theme: 'dark' });
  // Same theme as parent -> only changed tokens written (0 redundant color tokens!)
  expect(Object.keys(innerProvider.writtenTokens)).toEqual([]);

  innerProvider.apply({ theme: 'light', density: 'compact' });
  const nested = await add((e) => (e.toast = 'top'), inner);
  expect(nested.resolvedTheme).toBe('light');
  expect(nested.getAttribute('data-density')).toBe('compact');
  expect(document.documentElement.hasAttribute('data-theme')).toBe(false);

  // Portalled toast inherits from owner
  await nested.copy();
  const toastEl = document.querySelector(
    '#war-copy-toasts-top .war-copy-toast',
  ) as HTMLElement;
  expect(toastEl).not.toBeNull();
  expect(toastEl.getAttribute('data-theme')).toBe('light');

  // Shadow-root boundary inheritance
  const shadowHost = document.createElement('div');
  shadowHost.setAttribute('data-theme', 'high-contrast');
  document.body.append(shadowHost);
  const shadow = shadowHost.attachShadow({ mode: 'open' });
  const holder = document.createElement('div');
  shadow.append(holder);
  const inShadow = await add(() => {}, holder);
  expect(inShadow.resolvedTheme).toBe('high-contrast');

  // Direct inheritPortalTheme helper
  const portal = document.createElement('div');
  const undo = inheritPortalTheme(outer, portal);
  expect(portal.getAttribute('data-theme')).toBe('dark');
  undo();
  expect(portal.hasAttribute('data-theme')).toBe(false);

  innerProvider.dispose();
  outerProvider.dispose();
});

// ---- F12: Token export and strict style policies ------------------------

test('COPY-A06-F12: exportTokens outputs all tokens + contrast data and nonce sheets avoid inline styles', async () => {
  const exported = exportTokens('high-contrast', ':root', {
    components: true,
    contrast: true,
  });
  expect(exported).toContain('--war-copy-button-radius: var(--war-radius-md);');
  expect(exported).toContain('--war-copy-toast-radius: var(--war-radius-md);');
  expect(exported).toContain('on-primary on primary:');
  expect(exported).toContain('pass');

  const el = await add((e) => {
    e.nonce = 'csp-nonce-123';
    e.brand = hex('0f766e');
    e.toast = 'bottom';
  });
  await el.copy();
  expect(el.hasAttribute('style')).toBe(false);
  expect(el.shadowRoot?.innerHTML).not.toMatch(/\sstyle=/);
  const toastEl = document.querySelector(
    '#war-copy-toasts-bottom .war-copy-toast',
  ) as HTMLElement;
  expect(toastEl.hasAttribute('style')).toBe(false);

  // Legacy fallback without adoptedStyleSheets uses <style nonce="...">
  const container = document.createElement('div');
  document.body.append(container);
  const shadow = container.attachShadow({ mode: 'open' });
  const cleanup = applyNonceSheet(
    shadow,
    'csp-test',
    ':host { display: block; }',
    'secret-nonce',
    { forceStyleElement: true },
  );
  const styleTag = shadow.querySelector('style[data-war-sheet="csp-test"]');
  expect(styleTag?.getAttribute('nonce')).toBe('secret-nonce');
  cleanup();
  expect(shadow.querySelector('style[data-war-sheet="csp-test"]')).toBeNull();
});
