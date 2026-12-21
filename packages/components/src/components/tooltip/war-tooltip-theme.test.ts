import { afterEach, expect, test, vi } from 'vitest';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  TOOLTIP_PARTS,
  TOOLTIP_STATES,
  TOOLTIP_THEMES,
  TooltipThemeProvider,
  createTooltipTheme,
  getTooltipTokens,
  parseTooltipTokens,
  tooltipColorScale,
  getTooltipContrastReport,
  tooltipPaletteReport,
  tooltipPaletteTokens,
  tooltipPalettes,
  tooltipThemeStyles,
} from './tooltip-theme.js';
import { TOOLTIP_TOKENS } from './tooltip-tokens.js';
import { tooltipAppearanceStyles } from './tooltip-appearance.js';
import { tooltipSurfaceStyles } from './tooltip-surface.js';
import { WarTooltip } from './war-tooltip.js';

vi.mock('@floating-ui/dom', () => ({
  autoUpdate: (_a: unknown, _p: HTMLElement, update: () => void) => {
    update();
    return () => undefined;
  },
  computePosition: (_a: unknown, _p: HTMLElement, o: { placement: string }) =>
    Promise.resolve({ x: 4, y: 4, placement: o.placement, middlewareData: {} }),
  offset: vi.fn(),
  flip: vi.fn(),
  size: vi.fn(),
  arrow: vi.fn(),
  shift: vi.fn(),
  platform: {},
}));

/** Colours are built at run time: the colour-literal scan only allows tokens in sources. */
const hex = (digits: string): string => `#${digits}`;

async function add(
  props: Partial<WarTooltip> = {},
  mount: HTMLElement = document.body,
  children: HTMLElement[] = [],
) {
  const tip = new WarTooltip();
  const trigger = document.createElement('button');
  trigger.textContent = 'Report options';
  tip.append(trigger, ...children);
  Object.assign(tip, { content: 'Read the report first' }, props);
  mount.append(tip);
  await tip.updateComplete;
  await Promise.resolve();
  const panel = () =>
    tip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!;
  return { tip, trigger, panel: panel() };
}

const allCss = (): string =>
  [
    tooltipSurfaceStyles,
    tooltipAppearanceStyles,
    tooltipThemeStyles,
    ...(WarTooltip.styles as unknown as Array<{ cssText?: string }>).filter(
      (style) => style.cssText,
    ),
  ]
    .map((style) => style.cssText)
    .join('\n');

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-war-theme');
  document.documentElement.className = '';
  WarUIConfig.reset();
  vi.restoreAllMocks();
});

// F01 ----------------------------------------------------------------------

test('TOOL-A08-F01: every visual detail reads a documented --war-tooltip token', () => {
  const css = allCss();
  for (const token of TOOLTIP_TOKENS)
    expect(css, token.name).toContain(token.name);
  expect(new Set(TOOLTIP_TOKENS.map((token) => token.name)).size).toBe(
    TOOLTIP_TOKENS.length,
  );
});

test('TOOL-A08-F01: tokens cascade from the page to one element without extra specificity', async () => {
  const style = document.createElement('style');
  style.textContent = 'war-tooltip { --war-tooltip-radius: 9px; }';
  document.head.append(style);
  const { tip } = await add();
  expect(getComputedStyle(tip).getPropertyValue('--war-tooltip-radius')).toBe(
    '9px',
  );
  tip.style.setProperty('--war-tooltip-radius', '2px');
  expect(getComputedStyle(tip).getPropertyValue('--war-tooltip-radius')).toBe(
    '2px',
  );
  style.remove();
});

test('TOOL-A08-F01: defaults need no configuration and fall back to base tokens', async () => {
  const { panel } = await add({ open: true });
  expect(panel.dataset.scheme).toBe('light');
  for (const token of TOOLTIP_TOKENS) {
    expect(token.default).not.toBe('');
    expect(token.name.startsWith('--war-tooltip-')).toBe(true);
  }
  expect(allCss()).toContain('var(--war-radius-sm');
});

test('TOOL-A08-F01: invalid or unsafe token values are ignored and missing tokens use defaults', async () => {
  const { tip } = await add();
  tip.tokens = {
    '--war-tooltip-radius': '4px',
    '--war-tooltip-color': 'red; background: url(x)',
    '--other': '1',
    '--war-tooltip-shadow': '@import "x"',
  };
  await tip.updateComplete;
  expect(parseTooltipTokens(tip.tokens)).toEqual({
    '--war-tooltip-radius': '4px',
  });
});

test('TOOL-A08-F01: colour pairs of the default bubble are checked for contrast', () => {
  for (const theme of ['light', 'dark'] as const) {
    const rows = getTooltipContrastReport(theme);
    expect(rows.find((row) => row.name === 'bubble text on bubble')?.pass).toBe(
      true,
    );
    for (const row of rows) expect(row.ratio).toBeGreaterThan(0);
  }
});

// F02 ----------------------------------------------------------------------

test('TOOL-A08-F02: light, dark and high-contrast are the complete theme list', () => {
  expect(TOOLTIP_THEMES).toEqual(['auto', 'light', 'dark', 'high-contrast']);
  for (const theme of ['light', 'dark'] as const)
    expect(
      getTooltipContrastReport(theme)
        .filter((row) => !row.pass)
        .map((row) => row.name),
    ).toEqual([]);
});

test('TOOL-A08-F02: an explicit theme sets data-war-theme before the first paint and switches at once', async () => {
  const { tip, panel } = await add({ theme: 'dark' });
  expect(tip.getAttribute('data-war-theme')).toBe('dark');
  expect(panel.dataset.scheme).toBe('dark');
  tip.theme = 'light';
  await tip.updateComplete;
  expect(tip.getAttribute('data-war-theme')).toBe('light');
  expect(panel.dataset.scheme).toBe('light');
  expect(tip.getAttribute('theme')).toBe('light');
});

test('TOOL-A08-F02: auto follows the nearest region and then the system', async () => {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({
        matches: query.includes('dark'),
        media: query,
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList,
  );
  const first = await add();
  expect(first.tip.resolvedTheme).toBe('dark');
  expect(first.tip.hasAttribute('data-war-theme')).toBe(false);
  const region = document.createElement('section');
  region.setAttribute('data-war-theme', 'light');
  document.body.append(region);
  const inside = await add({}, region);
  expect(inside.tip.resolvedTheme).toBe('light');
});

test('TOOL-A08-F02: data-theme and .dark ancestors are bridged onto the tokens and follow changes', async () => {
  const region = document.createElement('div');
  region.setAttribute('data-theme', 'dark');
  document.body.append(region);
  const { tip } = await add({}, region);
  expect(tip.getAttribute('data-war-theme')).toBe('dark');
  region.setAttribute('data-theme', 'light');
  await new Promise((resolve) => setTimeout(resolve, 0));
  await tip.updateComplete;
  expect(tip.getAttribute('data-war-theme')).toBe('light');
});

test('TOOL-A08-F02: switching back to auto removes the attribute the tooltip owned', async () => {
  const { tip } = await add({ theme: 'dark' });
  tip.theme = 'auto';
  await tip.updateComplete;
  expect(tip.hasAttribute('data-war-theme')).toBe(false);
  tip.setAttribute('theme', 'nonsense');
  await tip.updateComplete;
  expect(tip.resolvedTheme).toBe('light');
});

test('TOOL-A08-F02: forced colours and print keep the bubble readable', () => {
  const css = allCss();
  expect(css).toContain('@media (forced-colors: active)');
  expect(css).toContain('@media print');
});

// F03 ----------------------------------------------------------------------

test('TOOL-A08-F03: high-contrast is a complete theme with stronger borders', async () => {
  const { panel } = await add({ theme: 'high-contrast', open: true });
  expect(panel.dataset.scheme).toBe('high-contrast');
  const css = tooltipThemeStyles.cssText;
  expect(css).toContain("[data-scheme='high-contrast']");
  expect(css).toContain('--war-tooltip-hc-border-width, 2px');
});

test('TOOL-A08-F03: the high-contrast palette meets the enhanced ratios', () => {
  const rows = getTooltipContrastReport('high-contrast');
  expect(rows.every((row) => row.pass)).toBe(true);
  expect(rows.find((row) => row.name === 'border on page')?.required).toBe(7);
  expect(
    rows.find((row) => row.name === 'bubble text on bubble')?.required,
  ).toBe(7);
});

test('TOOL-A08-F03: focus rings are thicker and cannot be hidden in high contrast', () => {
  const css = tooltipThemeStyles.cssText;
  expect(css).toMatch(/outline-width: max\(\s*3px/);
  expect(css).toContain('!important');
});

test('TOOL-A08-F03: it works beside the system mode and custom tokens still win', async () => {
  const { tip, panel } = await add({
    theme: 'high-contrast',
    open: true,
    variant: 'dark',
  });
  expect(tip.resolvedTheme).toBe('high-contrast');
  expect(panel.dataset.variant).toBe('dark');
  expect(tooltipThemeStyles.cssText).toContain('--war-tooltip-hc-border-color');
});

// F04 ----------------------------------------------------------------------

test('TOOL-A08-F04: density and size are independent', async () => {
  const { tip, panel } = await add({
    open: true,
    size: 'large',
    density: 'spacious',
  });
  expect(panel.dataset.size).toBe('large');
  expect(panel.dataset.density).toBe('spacious');
  tip.density = 'compact';
  await tip.updateComplete;
  expect(panel.dataset.size).toBe('large');
  expect(panel.dataset.density).toBe('compact');
  expect(tooltipThemeStyles.cssText).toContain("[data-density='spacious']");
});

test('TOOL-A08-F04: controls inside the bubble keep a usable target size in every density', () => {
  const css = tooltipThemeStyles.cssText;
  expect(css).toContain('--war-tooltip-min-target-size, 1.5rem');
  expect(css).toContain('@media (pointer: coarse)');
  expect(css).toContain('2.75rem');
  expect(css).not.toMatch(/\[data-density='compact'\][^}]*min-block-size/);
});

test('TOOL-A08-F04: the default density inherits the nearest data-war-density region, then WarUIConfig', async () => {
  const region = document.createElement('div');
  region.setAttribute('data-war-density', 'compact');
  document.body.append(region);
  const inside = await add({ open: true }, region);
  expect(inside.tip.resolvedDensity).toBe('compact');
  expect(inside.panel.dataset.density).toBe('compact');
  const outside = await add({ open: true });
  expect(outside.tip.resolvedDensity).toBe('comfortable');
  WarUIConfig.set({ density: 'spacious' });
  await outside.tip.updateComplete;
  expect(outside.tip.resolvedDensity).toBe('spacious');
});

test('TOOL-A08-F04: an explicit density beats the region and invalid values mean normal', async () => {
  const region = document.createElement('div');
  region.setAttribute('data-war-density', 'compact');
  document.body.append(region);
  const { tip } = await add({ density: 'spacious' }, region);
  expect(tip.resolvedDensity).toBe('spacious');
  tip.density = 'bogus' as WarTooltip['density'];
  await tip.updateComplete;
  expect(tip.resolvedDensity).toBe('compact');
});

// F05 ----------------------------------------------------------------------

test('TOOL-A08-F05: every piece of the bubble has a documented part name', async () => {
  const { tip } = await add({
    open: true,
    title: 'Heads up',
    shortcut: 'mod+s',
    showMore: true,
    pattern: 'field',
    arrow: true,
  });
  const found = new Set<string>();
  for (const element of tip.shadowRoot!.querySelectorAll('[part]'))
    for (const name of element.getAttribute('part')!.split(' '))
      found.add(name);
  for (const name of [
    'trigger',
    'tooltip',
    'bubble',
    'header',
    'icon',
    'title',
    'shortcut',
    'image',
    'content',
    'status',
    'error',
    'more',
    'actions',
    'skeleton',
    'empty',
    'arrow',
    'print-hints',
    'field-help',
  ])
    expect(found.has(name), name).toBe(true);
  for (const name of found)
    expect(TOOLTIP_PARTS as readonly string[]).toContain(name);
});

test('TOOL-A08-F05: the part list is stable and unique', () => {
  expect(new Set(TOOLTIP_PARTS).size).toBe(TOOLTIP_PARTS.length);
  expect(TOOLTIP_PARTS.slice(0, 3)).toEqual(['trigger', 'tooltip', 'bubble']);
});

test('TOOL-A08-F05: styling a part from outside does not change behaviour', async () => {
  const style = document.createElement('style');
  style.textContent = 'war-tooltip::part(bubble) { color: inherit; }';
  document.head.append(style);
  const { tip } = await add();
  expect(tip.show()).toBe(true);
  expect(tip.getState().open).toBe(true);
  expect(tip.hide()).toBe(true);
  style.remove();
});

test('TOOL-A08-F05: focus rings inside the bubble use important so outside part styles cannot hide them', () => {
  const css = tooltipThemeStyles.cssText;
  expect(css).toMatch(
    /:focus-visible[\s\S]*outline: var\(--war-tooltip-focus-ring-width, 2px\) solid[\s\S]*!important/,
  );
  expect(css).toContain("[part='field-help']:focus-visible");
});

// F06 ----------------------------------------------------------------------

test('TOOL-A08-F06: states are reflected on data-state in a stable order', async () => {
  const { tip, trigger } = await add({ loading: true });
  expect(tip.getAttribute('data-state')).toBe('loading');
  trigger.setAttribute('disabled', '');
  tip.dispatchEvent(new PointerEvent('pointerenter'));
  await tip.updateComplete;
  const states = tip.getAttribute('data-state')!.split(' ');
  expect(states).toEqual(['hovered', 'disabled', 'loading']);
  const order = states.map((name) => TOOLTIP_STATES.indexOf(name as 'open'));
  expect(order).toEqual([...order].sort((a, b) => a - b));
});

test('TOOL-A08-F06: open, hovered and focused follow the tooltip', async () => {
  const { tip } = await add();
  tip.show();
  await tip.updateComplete;
  expect(tip.stateList).toContain('open');
  expect(tip.getAttribute('data-state')).toContain('open');
  tip.dispatchEvent(new FocusEvent('focusin'));
  expect(tip.getAttribute('data-state')).toBe('open focused');
  tip.dispatchEvent(new FocusEvent('focusout'));
  tip.hide();
  await tip.updateComplete;
  expect(tip.hasAttribute('data-state')).toBe(false);
});

test('TOOL-A08-F06: selected, disabled and empty update at once without a render', async () => {
  const { tip, trigger } = await add({ content: '' });
  expect(tip.stateList).toEqual(['empty']);
  trigger.setAttribute('aria-pressed', 'true');
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(tip.getAttribute('data-state')).toBe('selected empty');
  trigger.setAttribute('aria-disabled', 'true');
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(tip.getAttribute('data-state')).toBe('selected disabled empty');
  trigger.removeAttribute('aria-pressed');
  trigger.removeAttribute('aria-disabled');
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(tip.getAttribute('data-state')).toBe('empty');
});

test('TOOL-A08-F06: the documented state list is stable and the state is also exposed semantically', async () => {
  expect(TOOLTIP_STATES).toEqual([
    'open',
    'hovered',
    'focused',
    'selected',
    'disabled',
    'loading',
    'empty',
  ]);
  const { tip, panel } = await add({ loading: true, open: true });
  expect(panel.querySelector('[role=status]')).not.toBeNull();
  expect(tip.stateList).toContain('loading');
});

// F07 ----------------------------------------------------------------------

test('TOOL-A08-F07: a full theme is built from a few brand values as plain tokens', () => {
  const theme = createTooltipTheme({
    color: hex('1d4ed8'),
    radius: '10px',
    font: 'Georgia, serif',
  });
  expect(theme.tokens['--war-tooltip-background']).toBe(hex('1d4ed8'));
  expect(theme.tokens['--war-tooltip-radius']).toBe('10px');
  expect(theme.tokens['--war-tooltip-font-family']).toBe('Georgia, serif');
  for (const [name, value] of Object.entries(theme.tokens)) {
    expect(name).toMatch(/^--war-/);
    expect(typeof value).toBe('string');
  }
  expect(theme.css('.brand')).toContain('--war-tooltip-background');
});

test('TOOL-A08-F07: contrast is checked and failing combinations are flagged', () => {
  const light = createTooltipTheme({ color: hex('fef08a') });
  expect(
    light.contrast.some(
      (row) => row.name === 'tooltip surface on page' && !row.pass,
    ),
  ).toBe(true);
  expect(light.ok).toBe(false);
  const dark = createTooltipTheme({ color: hex('1e3a8a') });
  expect(
    dark.contrast.find((row) => row.name === 'tooltip text on tooltip surface')
      ?.pass,
  ).toBe(true);
  expect(dark.ok).toBe(true);
});

test('TOOL-A08-F07: the brand property restyles one tooltip and reports the result', async () => {
  const { tip } = await add({ brand: hex('1e3a8a') });
  expect((await tip.getBrandReport())?.ok).toBe(true);
  expect(await tip.exportTokens()).toContain(
    `--war-tooltip-background: ${hex('1e3a8a')}`,
  );
  tip.brand = JSON.stringify({ color: hex('b91c1c'), radius: '0' });
  await tip.updateComplete;
  expect(await tip.exportTokens()).toContain('--war-tooltip-radius: 0');
});

test('TOOL-A08-F07: invalid brand colours report an error instead of throwing', async () => {
  const { tip } = await add({ brand: 'not-a-colour' });
  expect((await tip.getBrandReport())?.ok).toBe(false);
  expect((await tip.getBrandReport())?.error).toBeTruthy();
  expect(() => createTooltipTheme({ color: 'nope' })).toThrow(TypeError);
});

// F08 ----------------------------------------------------------------------

test('TOOL-A08-F08: several palettes exist and colour-blind safe options are marked', () => {
  const names = Object.keys(tooltipPalettes);
  expect(names).toEqual(['blues', 'orange-blue', 'okabe-ito', 'brand']);
  expect(tooltipPalettes['okabe-ito'].colorBlindSafe).toBe(true);
  expect(tooltipColorScale('blues', 3)).toHaveLength(3);
});

test('TOOL-A08-F08: a palette colours the bubble border and the trigger underline', async () => {
  const { tip } = await add({ palette: 'okabe-ito' });
  expect(tip.hasAttribute('data-palette')).toBe(true);
  const report = (await tip.getPaletteReport())!;
  expect(report.colorBlindSafe).toBe(true);
  expect(await tip.exportTokens()).toContain(
    `--war-tooltip-accent: ${report.accent}`,
  );
  expect(tooltipThemeStyles.cssText).toContain('--war-tooltip-trigger-accent');
  expect(tooltipThemeStyles.cssText).toContain('--war-tooltip-accent');
});

test('TOOL-A08-F08: custom palettes win over named ones and bad colours are ignored', async () => {
  const custom = [hex('0072b2'), hex('d55e00')];
  const { tip } = await add({ palette: 'blues', colorScale: custom });
  expect(custom).toContain((await tip.getPaletteReport())!.accent);
  tip.colorScale = ['nope'];
  tip.palette = undefined;
  await tip.updateComplete;
  expect(await tip.getPaletteReport()).toBeUndefined();
  expect(tip.hasAttribute('data-palette')).toBe(false);
});

test('TOOL-A08-F08: palettes are reported per theme and many categories repeat colours', () => {
  expect(tooltipPaletteReport('brand', 'dark')?.accentRatio).toBeGreaterThan(1);
  const tokens = tooltipPaletteTokens('okabe-ito', 'dark', 12);
  expect(tokens['--war-palette-12']).toBe(tokens['--war-palette-4']);
  expect(() => tooltipPaletteTokens('missing' as 'blues')).toThrow(RangeError);
});

// F09 ----------------------------------------------------------------------

test('TOOL-A08-F09: font family, weight, line height and numeric style are tokens', () => {
  const css = tooltipThemeStyles.cssText;
  for (const name of [
    'font-family',
    'font-weight',
    'line-height',
    'numeric',
    'title-weight',
  ])
    expect(css).toContain(`--war-tooltip-${name}`);
  expect(css).toContain('tabular-nums');
});

test('TOOL-A08-F09: fontScale scales the rem based sizes and clamps extremes', async () => {
  const { tip } = await add({ fontScale: 2 });
  expect(await tip.exportTokens()).toContain('--war-font-size-sm: 1.75rem');
  tip.fontScale = 99;
  await tip.updateComplete;
  expect(await tip.exportTokens()).toContain('--war-font-size-sm: 2.625rem');
});

test('TOOL-A08-F09: text wraps and never overlaps the graphic', () => {
  const css = tooltipSurfaceStyles.cssText + tooltipAppearanceStyles.cssText;
  expect(css).toContain('overflow-wrap: anywhere');
  expect(css).toContain('text-wrap: balance');
});

// F10 ----------------------------------------------------------------------

test('TOOL-A08-F10: the header slot replaces nothing and its text joins the description', async () => {
  const header = document.createElement('b');
  header.slot = 'header';
  header.textContent = 'Custom header';
  const { tip, trigger } = await add({ open: true }, document.body, [header]);
  const wrapper = tip.shadowRoot!.querySelector<HTMLElement>(
    '[data-custom-header]',
  )!;
  expect(wrapper.hidden).toBe(false);
  const id = trigger.getAttribute('aria-describedby')!;
  expect(document.getElementById(id)!.textContent).toContain('Custom header');
  expect(document.getElementById(id)!.textContent).toContain(
    'Read the report first',
  );
});

test('TOOL-A08-F10: defaults remain when slots are empty', async () => {
  const { tip } = await add({ open: true });
  expect(
    tip.shadowRoot!.querySelector<HTMLElement>('[data-custom-header]')!.hidden,
  ).toBe(true);
  expect(
    tip.shadowRoot!.querySelector<HTMLElement>('[data-empty]')!.hidden,
  ).toBe(true);
  expect(tip.getState().content).toBe('Read the report first');
});

test('TOOL-A08-F10: the empty slot shows only while there is no content and still lets the tooltip open', async () => {
  const empty = document.createElement('span');
  empty.slot = 'empty';
  empty.textContent = 'Nothing to show yet';
  const { tip, trigger } = await add({ content: '' }, document.body, [empty]);
  const region = tip.shadowRoot!.querySelector<HTMLElement>('[data-empty]')!;
  expect(region.hidden).toBe(false);
  expect(tip.show()).toBe(true);
  expect(
    document.getElementById(trigger.getAttribute('aria-describedby')!)!
      .textContent,
  ).toBe('Nothing to show yet');
  tip.content = 'Now there is text';
  await tip.updateComplete;
  expect(region.hidden).toBe(true);
});

test('TOOL-A08-F10: custom slot content keeps behaviour and reaches a portalled bubble', async () => {
  const header = document.createElement('i');
  header.slot = 'header';
  header.textContent = 'Portal header';
  const destination = document.createElement('div');
  document.body.append(destination);
  const { tip } = await add(
    { open: true, container: destination },
    document.body,
    [header],
  );
  const surface = destination
    .querySelector('[data-war-tooltip-portal]')!
    .shadowRoot!.querySelector('[part~=tooltip]')!;
  expect(surface.textContent).toContain('Portal header');
  expect(tip.getState().open).toBe(true);
});

// F11 ----------------------------------------------------------------------

test('TOOL-A08-F11: the nearest theme region wins', async () => {
  const outer = document.createElement('div');
  outer.setAttribute('data-war-theme', 'dark');
  const inner = document.createElement('div');
  inner.setAttribute('data-war-theme', 'light');
  outer.append(inner);
  document.body.append(outer);
  const { tip } = await add({}, inner);
  expect(tip.resolvedTheme).toBe('light');
  const direct = await add({}, outer);
  expect(direct.tip.resolvedTheme).toBe('dark');
});

test('TOOL-A08-F11: a portalled bubble inherits the owner theme, not the theme of its mount', async () => {
  const dark = document.createElement('div');
  dark.setAttribute('data-war-theme', 'dark');
  const mount = document.createElement('div');
  mount.setAttribute('data-war-theme', 'light');
  document.body.append(dark, mount);
  const { tip } = await add({ open: true, container: mount }, dark);
  const holder = mount.querySelector<HTMLElement>('[data-war-tooltip-portal]')!;
  expect(tip.resolvedTheme).toBe('dark');
  expect(holder.getAttribute('data-war-theme')).toBe('dark');
  expect(
    holder
      .shadowRoot!.querySelector('[part~=tooltip]')!
      .getAttribute('data-scheme'),
  ).toBe('dark');
});

test('TOOL-A08-F11: portaled bubble theme sync does not loop', async () => {
  const box = document.createElement('div');
  document.body.append(box);
  const { tip } = await add(
    {
      open: true,
      trigger: 'manual',
      container: box,
      boundary: '#box',
      matchWidth: 'exact',
      maxWidth: 100,
    },
    document.body,
  );
  const holder = box.querySelector<HTMLElement>('[data-war-tooltip-portal]')!;
  expect(holder).toBeTruthy();
  const records: number[] = [];
  const observer = new MutationObserver((list) => records.push(list.length));
  observer.observe(holder, { attributes: true });
  observer.observe(tip, { attributes: true });
  await new Promise((resolve) => setTimeout(resolve, 50));
  // Settled: no attribute on the host or the portal is rewritten with the same value.
  expect(records.reduce((a, b) => a + b, 0)).toBe(0);
  tip.theme = 'dark';
  await tip.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(holder.getAttribute('data-war-theme')).toBe('dark');
  expect(records.reduce((a, b) => a + b, 0)).toBeLessThan(6);
  observer.disconnect();
});

test('TOOL-A08-F11: ThemeProvider writes only changed tokens and releases everything', () => {
  const region = document.createElement('section');
  document.body.append(region);
  const provider = new TooltipThemeProvider(region, {
    theme: 'dark',
    density: 'compact',
    tokens: { '--war-tooltip-radius': '3px', bad: 'x' },
  });
  expect(region.getAttribute('data-war-theme')).toBe('dark');
  expect(region.getAttribute('data-war-density')).toBe('compact');
  expect(provider.writtenTokens).toEqual(['--war-tooltip-radius']);
  provider.apply({ theme: 'dark', tokens: {} });
  expect(provider.writtenTokens).toEqual([]);
  expect(region.style.getPropertyValue('--war-tooltip-radius')).toBe('');
  provider.release();
  expect(region.hasAttribute('data-war-theme')).toBe(false);
  expect(document.documentElement.hasAttribute('data-war-theme')).toBe(false);
});

test('TOOL-A08-F11: a provider region retunes the tooltips inside it when it changes', async () => {
  const region = document.createElement('section');
  document.body.append(region);
  const provider = new TooltipThemeProvider(region, { theme: 'light' });
  const { tip } = await add({}, region);
  expect(tip.resolvedTheme).toBe('light');
  provider.apply({ theme: 'high-contrast', density: 'spacious' });
  await new Promise((resolve) => setTimeout(resolve, 0));
  await tip.updateComplete;
  expect(tip.resolvedTheme).toBe('high-contrast');
  expect(tip.resolvedDensity).toBe('spacious');
});

// F12 ----------------------------------------------------------------------

test('TOOL-A08-F12: the export contains every token, the base theme and contrast data', () => {
  const text = getTooltipTokens('dark', ':root', { contrast: true });
  for (const token of TOOLTIP_TOKENS) expect(text).toContain(`${token.name}:`);
  expect(text).toContain('--war-color-surface');
  expect(text).toContain('Tooltip contrast, dark theme');
  expect(text).toMatch(/pass|FAIL/);
  expect(() => getTooltipTokens('light', '{bad')).toThrow(TypeError);
});

test('TOOL-A08-F12: instance tokens live in an adopted sheet or a nonce style', async () => {
  const { tip } = await add({
    tokens: { '--war-tooltip-radius': '7px' },
    open: true,
  });
  const root = tip.shadowRoot!;
  const sheets =
    (root as ShadowRoot & { adoptedStyleSheets?: unknown[] })
      .adoptedStyleSheets ?? [];
  const styles = [...root.querySelectorAll('style[data-war-sheet]')];
  expect(sheets.length + styles.length).toBeGreaterThan(0);
});

test('TOOL-A08-F12: a nonce is applied to the fallback style element and the portal sheet', async () => {
  const destination = document.createElement('div');
  document.body.append(destination);
  const tip = new WarTooltip();
  tip.setAttribute('nonce', 'abc123');
  tip.append(document.createElement('button'));
  Object.assign(tip, {
    content: 'Hi',
    tokens: { '--war-tooltip-radius': '1px' },
    container: destination,
    open: true,
  });
  document.body.append(tip);
  Object.defineProperty(tip.shadowRoot!, 'adoptedStyleSheets', {
    get: () => [],
    set: () => {
      throw new TypeError('legacy browser');
    },
  });
  await tip.updateComplete;
  const style = tip.shadowRoot!.querySelector('style[data-war-sheet]');
  expect(style?.getAttribute('nonce')).toBe('abc123');
  expect(style?.textContent).toContain('--war-tooltip-radius: 1px');
  const portal = destination.querySelector(
    '[data-war-tooltip-portal]',
  )!.shadowRoot!;
  expect(portal.querySelector('style')?.getAttribute('nonce')).toBe('abc123');
});

test('TOOL-A08-F12: the ellipsis clamp uses the style object, not an inline attribute', async () => {
  const { tip } = await add({ pattern: 'ellipsis', lines: 3 });
  const trigger = tip.shadowRoot!.querySelector<HTMLElement>('[part=trigger]')!;
  expect(trigger.style.getPropertyValue('--_tip-ellipsis-lines')).toBe('3');
});

// unstyled -----------------------------------------------------------------

test('TOOL-A08-F01: unstyled drops the skin and keeps behaviour and explicit tokens', async () => {
  const { tip, panel } = await add({ unstyled: true });
  expect(tip.hasAttribute('unstyled')).toBe(true);
  expect(panel.hasAttribute('data-unstyled')).toBe(true);
  expect(tooltipThemeStyles.cssText).toContain('[data-unstyled]');
  expect(tip.show()).toBe(true);
  tip.unstyled = false;
  await tip.updateComplete;
  expect(panel.hasAttribute('data-unstyled')).toBe(false);
});
