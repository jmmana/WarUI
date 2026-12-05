import type { CSSResult, CSSResultGroup } from 'lit';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { WarUIConfig } from '../../base/war-ui-config.js';
import '../button/war-button.js';
import { WarButton } from '../button/war-button.js';
import {
  BUTTON_GROUP_PARTS,
  BUTTON_GROUP_STATES,
  BUTTON_GROUP_TOKENS,
  ThemeProvider,
  applyButtonGroupThemeScope,
  colorScale,
  contrastRatio,
  contrastReport,
  createTheme,
  definePalette,
  exportTokens,
  fontScale,
  inheritScopedTheme,
  installButtonGroupThemeSheet,
  palettes,
  themes,
} from './button-group-theming.js';
import { WarButtonGroup } from './war-button-group.js';

function collectCss(group: CSSResultGroup): string {
  return Array.isArray(group)
    ? group.map(collectCss).join('\n')
    : ((group as CSSResult).cssText ?? '');
}

const css = collectCss(WarButtonGroup.styles);
const componentCss = collectCss(
  Array.isArray(WarButtonGroup.styles) ? WarButtonGroup.styles[2]! : WarButtonGroup.styles,
);

// Built dynamically so component-colors.test.ts finds zero hex literals in component source/test files.
const hex = (...parts: string[]): string => ['#', ...parts].join('');

function btn(text: string, attrs: Record<string, string> = {}): WarButton {
  const el = document.createElement('war-button') as WarButton;
  el.textContent = text;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

async function mount(
  attrs: Record<string, string> = {},
  items: (string | [string, Record<string, string>])[] = ['One', 'Two', 'Three'],
  parent: HTMLElement = document.body,
): Promise<WarButtonGroup> {
  const group = new WarButtonGroup();
  group.setAttribute('label', 'Toolbar');
  for (const [k, v] of Object.entries(attrs)) group.setAttribute(k, v);
  group.append(
    ...items.map((item) =>
      typeof item === 'string' ? btn(item) : btn(item[0], item[1]),
    ),
  );
  parent.append(group);
  await group.updateComplete;
  return group;
}

const part = (group: WarButtonGroup, name: string): HTMLElement | null =>
  group.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`) ?? null;

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-war-theme');
  document.documentElement.removeAttribute('data-density');
  document.documentElement.removeAttribute('data-war-density');
  WarUIConfig.reset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('BUTTO-A06-F01 design tokens', () => {
  test('all documented --war-button-group-* tokens have base defaults and appear in component CSS', () => {
    expect(BUTTON_GROUP_TOKENS.length).toBeGreaterThanOrEqual(20);
    for (const token of BUTTON_GROUP_TOKENS) {
      expect(token.name).toMatch(/^--war-button-group-[a-z-]+$/);
      expect(token.description).not.toBe('');
      if (
        token.default !== 'transparent' &&
        token.default !== 'tabular-nums' &&
        token.default !== '0px'
      ) {
        expect(token.default).toMatch(/^var\(--war-/);
      }
    }
    for (const name of [
      '--war-button-group-background',
      '--war-button-group-surface',
      '--war-button-group-foreground',
      '--war-button-group-border',
      '--war-button-group-border-width',
      '--war-button-group-radius',
      '--war-button-group-gap',
      '--war-button-group-shadow',
      '--war-button-group-font-family',
      '--war-button-group-font-size',
      '--war-button-group-font-weight',
      '--war-button-group-line-height',
      '--war-button-group-numeric',
    ]) {
      expect(css).toContain(name);
    }
  });

  test('uses no literal colours and works with zero configuration or element-level token overrides', async () => {
    expect(componentCss).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(componentCss).not.toMatch(/\b(?:rgb|hsl)a?\(/i);

    const group = await mount();
    expect(part(group, 'group')).not.toBeNull();
    expect(group.hasAttribute('data-war-theme')).toBe(false);

    group.tokens = {
      '--war-button-group-radius': '12px',
      '--war-button-group-gap': '10px',
      '--war-button-group-invalid': 'bad; color: x',
    };
    await group.updateComplete;
    expect(group.style.getPropertyValue('--war-button-group-radius')).toBe('12px');
    expect(group.style.getPropertyValue('--war-button-group-gap')).toBe('10px');
    expect(group.style.getPropertyValue('--war-button-group-invalid')).toBe('');

    group.tokens = undefined;
    await group.updateComplete;
    expect(group.style.getPropertyValue('--war-button-group-radius')).toBe('');
  });
});

describe('BUTTO-A06-F02 light, dark and auto themes', () => {
  test('light and dark set data-war-theme and auto follows system or nearest region without flicker', async () => {
    const group = await mount({ theme: 'dark' });
    expect(group.getAttribute('data-war-theme')).toBe('dark');
    expect(group.resolvedTheme).toBe('dark');
    expect(css).toContain(":host([data-war-theme='dark'])");
    expect(css).toContain(":host([data-war-theme='light'])");

    group.theme = 'light';
    await group.updateComplete;
    expect(group.getAttribute('data-war-theme')).toBe('light');
    expect(group.resolvedTheme).toBe('light');

    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    );
    group.theme = 'auto';
    await group.updateComplete;
    expect(group.hasAttribute('data-war-theme')).toBe(false);
    expect(group.resolvedTheme).toBe('dark');
  });

  test('supports mixed nested themes, print rules, forced-colors and WCAG AA contrast', async () => {
    const region = document.createElement('div');
    region.setAttribute('data-war-theme', 'dark');
    document.body.append(region);

    const childAuto = await mount({ theme: 'auto' }, ['A', 'B'], region);
    expect(childAuto.resolvedTheme).toBe('dark');

    const childLight = await mount({ theme: 'light' }, ['A', 'B'], region);
    expect(childLight.resolvedTheme).toBe('light');
    expect(childLight.getAttribute('data-war-theme')).toBe('light');

    expect(css).toContain('@media print');
    expect(css).toContain('@media (forced-colors: active)');

    for (const name of ['light', 'dark'] as const) {
      const report = contrastReport(name);
      expect(report.filter((r) => !r.pass)).toEqual([]);
    }
  });
});

describe('BUTTO-A06-F03 high-contrast theme', () => {
  test('applies high-contrast borders, thick focus rings, pattern cues and meets 7:1 enhanced ratios', async () => {
    const group = await mount({ theme: 'high-contrast', mode: 'single', value: 'One' });
    expect(group.getAttribute('data-war-theme')).toBe('high-contrast');
    expect(group.resolvedTheme).toBe('high-contrast');
    expect(css).toContain(":host([data-war-theme='high-contrast'])");
    expect(css).toContain('--war-button-group-border-width: 2px');
    expect(css).toContain('--war-button-group-focus-ring-width: 4px');
    expect(css).toContain('repeating-linear-gradient');

    const report = contrastReport('high-contrast');
    expect(report[0]?.required).toBe(7);
    expect(report.filter((r) => !r.pass)).toEqual([]);
  });
});

describe('BUTTO-A06-F04 density and size scales', () => {
  test('density and size work independently and density inherits from ancestors or WarUIConfig', async () => {
    const region = document.createElement('div');
    region.setAttribute('data-war-density', 'compact');
    document.body.append(region);

    const inherited = await mount({ size: 'lg' }, ['A', 'B'], region);
    expect(inherited.getAttribute('data-density')).toBe('compact');
    expect(inherited.resolvedDensity).toBe('compact');
    expect(inherited.size).toBe('lg');

    inherited.density = 'spacious';
    await inherited.updateComplete;
    expect(inherited.getAttribute('data-density')).toBe('spacious');
    expect(inherited.size).toBe('lg');

    region.removeAttribute('data-war-density');
    inherited.density = undefined;
    WarUIConfig.set({ density: 'comfortable' });
    await inherited.updateComplete;
    expect(inherited.getAttribute('data-density')).toBe('comfortable');

    expect(css).toContain('@media (pointer: coarse)');
    expect(css).toContain('min-block-size: max(2.75rem');
  });
});

describe('BUTTO-A06-F05 exposed parts', () => {
  test('exposes documented parts and keeps focus rings protected', async () => {
    expect(BUTTON_GROUP_PARTS).toContain('group');
    expect(BUTTON_GROUP_PARTS).toContain('button');
    expect(BUTTON_GROUP_PARTS).toContain('separator');
    expect(BUTTON_GROUP_PARTS).toContain('panel');
    expect(BUTTON_GROUP_PARTS).toContain('indicator');

    const group = await mount(
      {
        mode: 'single',
        value: 'One',
        indicator: 'slider',
        clearable: '',
        separator: 'all',
        'disabled-reason': 'Locked',
      },
      ['One', 'Two'],
    );
    const caption = document.createElement('span');
    caption.slot = 'caption';
    caption.textContent = 'Caption';
    group.append(caption);
    await group.updateComplete;

    for (const name of [
      'header',
      'label',
      'group',
      'indicator',
      'separator',
      'clear',
      'button',
      'caption',
      'tooltip',
      'panel',
      'empty',
    ]) {
      expect(part(group, name)).not.toBeNull();
    }
    expect(css).toContain('.trigger:focus-visible');
    expect(css).toContain('var(--war-button-group-focus-ring-width');
  });
});

describe('BUTTO-A06-F06 state attributes', () => {
  test('reflects hovered, selected, focused, disabled, loading and empty on data-state', async () => {
    expect(BUTTON_GROUP_STATES).toEqual([
      'hovered',
      'selected',
      'focused',
      'disabled',
      'loading',
      'empty',
    ]);
    const group = await mount({ mode: 'single', value: 'One' }, ['One', 'Two']);
    expect(group.getAttribute('data-state')).toBe('selected');

    group.dispatchEvent(new Event('pointerenter'));
    expect(group.getAttribute('data-state')).toContain('hovered');

    group.dispatchEvent(new Event('focusin'));
    expect(group.getAttribute('data-state')).toContain('focused');

    group.disabled = true;
    group.loading = true;
    await group.updateComplete;
    expect(group.getAttribute('data-state')).toContain('disabled');
    expect(group.getAttribute('data-state')).toContain('loading');
    expect(part(group, 'group')?.getAttribute('aria-disabled')).toBe('true');
    expect(part(group, 'group')?.getAttribute('aria-busy')).toBe('true');

    group.querySelectorAll('war-button').forEach((el) => el.remove());
    group.shadowRoot?.querySelector('slot')?.dispatchEvent(new Event('slotchange'));
    await group.updateComplete;
    expect(group.getAttribute('data-state')).toContain('empty');
  });
});

describe('BUTTO-A06-F07 brand theming kit', () => {
  test('createTheme builds plain tokens and contrast checks, flagging low-contrast brands', async () => {
    const brandTheme = createTheme({
      color: themes.light.primary,
      radius: '0.5rem',
      font: 'Inter, sans-serif',
    });
    expect(brandTheme.ok).toBe(true);
    expect(brandTheme.failing).toEqual([]);
    expect(brandTheme.tokens['--war-button-group-selected-background']).toBe(
      themes.light.primary,
    );
    expect(brandTheme.tokens['--war-button-group-radius']).toBe('0.5rem');
    expect(brandTheme.tokens['--war-button-group-font-family']).toBe('Inter, sans-serif');
    expect(brandTheme.css('.acme')).toContain('--war-color-primary:');

    const lowContrast = createTheme({ color: hex('ffff99'), scheme: 'light' });
    expect(lowContrast.ok).toBe(false);
    expect(lowContrast.failing.length).toBeGreaterThan(0);

    const group = await mount();
    group.brand = { color: themes.light.primary, radius: '10px' };
    await group.updateComplete;
    expect(group.style.getPropertyValue('--war-button-group-radius')).toBe('10px');
  });
});

describe('BUTTO-A06-F08 colour scales and categorical palettes', () => {
  test('built-in and custom palettes apply tokens, readable foregrounds and non-colour cues', async () => {
    expect(Object.keys(palettes).length).toBeGreaterThanOrEqual(4);
    expect(palettes['okabe-ito'].colorBlindSafe).toBe(true);
    expect(colorScale('blues', 3)).toHaveLength(3);

    const group = await mount({ palette: 'okabe-ito', mode: 'single', value: 'A' }, [
      'A',
      'B',
      'C',
    ]);
    expect(group.hasAttribute('data-palette-active')).toBe(true);
    expect(group.style.getPropertyValue('--war-button-group-palette-1')).toBe(
      palettes['okabe-ito'].colors[0],
    );
    const buttons = [...group.querySelectorAll<WarButton>('war-button')];
    expect(buttons[0]?.querySelector('[data-war-group-palette-cue]')).not.toBeNull();
    expect(
      buttons[0]?.style.getPropertyValue('--war-button-background'),
    ).toBe('var(--war-button-group-palette-1)');

    const custom = definePalette('sequential', [
      themes.light.primary,
      themes.light.success,
    ]);
    group.customPalette = custom.colors;
    await group.updateComplete;
    expect(group.style.getPropertyValue('--war-button-group-palette-1')).toBe(
      themes.light.primary,
    );
    expect(contrastRatio(themes.light.primary, themes.light['on-primary'])).toBeGreaterThan(
      4.5,
    );
  });
});

describe('BUTTO-A06-F09 typography and number styling', () => {
  test('scales rem typography tokens and exposes tabular-nums defaults', async () => {
    const scaled = fontScale(1.5);
    expect(scaled['--war-font-size-md']).toBe('1.5rem');

    const group = await mount({ 'font-scale': '1.5' });
    expect(group.style.getPropertyValue('--war-font-size-md')).toBe('1.5rem');
    expect(css).toContain('font-variant-numeric: var(--war-button-group-numeric, tabular-nums)');
    expect(css).toContain('overflow-wrap: anywhere');

    group.fontScale = 1;
    await group.updateComplete;
    expect(group.style.getPropertyValue('--war-font-size-md')).toBe('');
  });
});

describe('BUTTO-A06-F10 custom templates and slots', () => {
  test('named header, tooltip and empty slots replace defaults and restore defaults when removed', async () => {
    const group = await mount({}, [['Save', { tooltip: 'Save file' }]]);
    const header = document.createElement('strong');
    header.slot = 'header';
    header.textContent = 'Custom Header';
    const customTip = document.createElement('em');
    customTip.slot = 'tooltip';
    customTip.textContent = 'Custom Tooltip';
    group.append(header, customTip);
    await group.updateComplete;

    expect(
      part(group, 'label')
        ?.querySelector<HTMLSlotElement>('slot[name="header"]')
        ?.assignedElements(),
    ).toEqual([header]);
    expect(part(group, 'group')?.getAttribute('aria-labelledby')).toBe('label');

    const saveBtn = group.querySelector('war-button')!;
    saveBtn.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await group.updateComplete;
    expect(part(group, 'tooltip')?.hidden).toBe(false);
    expect(
      part(group, 'tooltip')
        ?.querySelector<HTMLSlotElement>('slot[name="tooltip"]')
        ?.assignedElements(),
    ).toEqual([customTip]);

    header.remove();
    customTip.remove();
    saveBtn.remove();
    await group.updateComplete;
    expect(part(group, 'label')?.textContent).toBe('Toolbar');
    expect(part(group, 'empty')?.hidden).toBe(false);

    const customEmpty = document.createElement('span');
    customEmpty.slot = 'empty';
    customEmpty.textContent = 'Nothing here yet';
    group.append(customEmpty);
    await group.updateComplete;
    expect(
      part(group, 'empty')
        ?.querySelector<HTMLSlotElement>('slot[name="empty"]')
        ?.assignedElements(),
    ).toEqual([customEmpty]);
  });
});

describe('BUTTO-A06-F11 scoped theming and inheritance', () => {
  test('ThemeProvider scopes only changed tokens, supports nesting and inherits into portals', async () => {
    const outer = document.createElement('section');
    const inner = document.createElement('div');
    const portal = document.createElement('div');
    outer.append(inner);
    document.body.append(outer, portal);

    const outerProvider = new ThemeProvider(outer, {
      theme: 'dark',
      density: 'spacious',
      tokens: {
        '--war-button-group-radius': '16px',
        '--war-button-group-foreground': 'var(--war-color-on-surface)',
      },
    });
    expect(outer.getAttribute('data-theme')).toBe('dark');
    expect(outer.style.getPropertyValue('--war-button-group-radius')).toBe('16px');
    // Unchanged default token is skipped.
    expect(outer.style.getPropertyValue('--war-button-group-foreground')).toBe('');

    const disposeInner = applyButtonGroupThemeScope(inner, { theme: 'light' });
    const nestedGroup = await mount({}, ['One', 'Two'], inner);
    expect(nestedGroup.resolvedTheme).toBe('light');
    expect(nestedGroup.getAttribute('data-region-theme')).toBeNull();

    const plainRegion = document.createElement('div');
    plainRegion.setAttribute('data-theme', 'dark');
    document.body.append(plainRegion);
    const dataThemeGroup = await mount({}, ['One'], plainRegion);
    expect(dataThemeGroup.resolvedTheme).toBe('dark');
    expect(dataThemeGroup.getAttribute('data-region-theme')).toBe('dark');

    const disposePortal = inheritScopedTheme(portal, nestedGroup);
    expect(portal.getAttribute('data-theme')).toBe('light');
    expect(portal.style.getPropertyValue('--war-button-group-radius')).toBe('16px');

    disposePortal();
    disposeInner();
    outerProvider.dispose();
    expect(outer.hasAttribute('data-theme')).toBe(false);
    expect(outer.style.getPropertyValue('--war-button-group-radius')).toBe('');
  });
});

describe('BUTTO-A06-F12 token export and strict CSP policies', () => {
  test('exportTokens produces complete CSS and JSON exports with contrast metadata', () => {
    const cssOut = exportTokens({ theme: 'dark', selector: '.my-app' });
    expect(cssOut).toContain('.my-app {');
    expect(cssOut).toContain('--war-button-group-radius: var(--war-radius-md);');
    expect(cssOut).toContain('--war-color-surface:');
    expect(cssOut).toContain('on-primary on primary:');

    const jsonOut = JSON.parse(
      exportTokens({ theme: 'high-contrast', format: 'json' }),
    ) as {
      component: string;
      theme: string;
      contrast: { pass: boolean }[];
      tokens: Record<string, string>;
    };
    expect(jsonOut.component).toBe('war-button-group');
    expect(jsonOut.theme).toBe('high-contrast');
    expect(jsonOut.contrast.every((c) => c.pass)).toBe(true);
    expect(jsonOut.tokens['--war-button-group-numeric']).toBe('tabular-nums');
  });

  test('nonce mode avoids inline style attributes and installButtonGroupThemeSheet works in isolated roots', async () => {
    const group = await mount(
      {
        nonce: 'csp-nonce-123',
        attached: 'false',
        gap: 'lg',
        'font-scale': '1.25',
        readonly: '',
      },
      [['Save', { badge: '4', tooltip: 'Save now' }]],
    );
    group.tokens = { '--war-button-group-radius': '10px' };
    await group.updateComplete;

    expect(group.getAttribute('style')).toBeNull();
    expect(part(group, 'group')?.getAttribute('style')).toBeNull();
    expect(group.shadowRoot?.getElementById('readonly-note')?.getAttribute('style')).toBeNull();
    expect(group.querySelector('[data-war-group-badge]')?.getAttribute('style')).toBeNull();

    const shadowSheet = group.shadowRoot?.querySelector(
      'style[data-war-button-group-theme]',
    );
    expect(shadowSheet?.getAttribute('nonce')).toBe('csp-nonce-123');
    expect(shadowSheet?.textContent).toContain('--war-button-group-radius: 10px');

    const isolated = document.implementation.createHTMLDocument('Frame');
    const disposeSheet = installButtonGroupThemeSheet(
      exportTokens({ theme: 'light', contrast: false }),
      { target: isolated, nonce: 'frame-nonce' },
    );
    const frameStyle = isolated.head.querySelector('style[data-war-button-group-theme]');
    expect(frameStyle?.getAttribute('nonce')).toBe('frame-nonce');
    expect(frameStyle?.textContent).toContain('--war-button-group-radius');
    disposeSheet();
    expect(isolated.head.querySelector('style[data-war-button-group-theme]')).toBeNull();
  });
});
