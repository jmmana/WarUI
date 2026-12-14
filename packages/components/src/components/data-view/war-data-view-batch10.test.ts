/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-call */
import { themes } from '@warlockcode/warui-themes';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

async function make(
  props: Record<string, unknown> = {},
  rows = 6,
): Promise<WarDataView> {
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  element.data = Array.from({ length: rows }, (_, id) => ({
    id,
    name: `Item ${id}`,
  }));
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A11 theming', () => {
  it('DATA-A11-F01 applies themeTokens, maps legacy aliases and falls back', async () => {
    const { TOKEN_CATALOG, tokenReference, tokenSnippet } =
      await import('./themetokens.js');
    const element = await make({
      theme: { tokens: { 'sticky-z': '5', 'header-bg': 'bad;x{' } },
    });
    expect(element.style.getPropertyValue('--war-dv-sticky-z')).toBe('5');
    expect(element.style.getPropertyValue('--war-data-view-sticky-z')).toBe(
      '5',
    );
    expect(element.style.getPropertyValue('--war-dv-header-bg')).toBe('');
    expect(element.getTokenValue('sticky-z')).toBe('5');
    expect(element.getTokenValue('--war-dv-radius')).toBe(
      'var(--war-radius-sm)',
    );
    element.theme = { tokens: {} };
    element.style.removeProperty('--war-dv-sticky-z');
    element.requestUpdate();
    await element.updateComplete;
    expect(element.style.getPropertyValue('--war-data-view-sticky-z')).toBe('');
    expect(tokenReference()).toHaveLength(TOKEN_CATALOG.length);
    expect(tokenSnippet({ 'header-bg': 'x' })).toContain(
      '--war-dv-header-bg: x;',
    );
  });
});

describe('WarDataView DATA-A11 themes', () => {
  it('DATA-A11-F02 resolves light, dark and auto and reflects data-war-theme', async () => {
    const element = await make({ theme: { mode: 'dark' } });
    expect(element.getAttribute('data-war-theme')).toBe('dark');
    expect(
      element.shadowRoot?.querySelector('style[data-war-theme-sheet]')
        ?.textContent,
    ).toContain('color-scheme:dark');
    element.theme = { mode: 'auto', osScheme: 'dark' };
    element.requestUpdate();
    await element.updateComplete;
    expect(element.getAttribute('data-war-theme')).toBe('dark');
    expect(element.getResolvedTheme()).toBe('dark');
    element.theme = { mode: 'light' };
    element.requestUpdate();
    await element.updateComplete;
    expect(element.getAttribute('data-war-theme')).toBe('light');
    element.theme = undefined;
    element.requestUpdate();
    await element.updateComplete;
    expect(element.hasAttribute('data-war-theme')).toBe(false);
  });
});

describe('WarDataView DATA-A11 high contrast', () => {
  it('DATA-A11-F03 injects non-colour cues and computes AAA contrast', async () => {
    const { contrastRatio } = await import('./themehc.js');
    expect(
      contrastRatio(themes.light.surface, themes['high-contrast'].surface),
    ).toBeGreaterThanOrEqual(7);
    const element = await make({ theme: { mode: 'high-contrast' } });
    const css =
      element.shadowRoot?.querySelector('style[data-war-hc]')?.textContent ??
      '';
    expect(css).toContain("aria-selected='true']::before");
    expect(css).toContain('border-style:dashed');
    element.theme = { mode: 'light', forcedColors: true };
    element.requestUpdate();
    await element.updateComplete;
    expect(element.getAttribute('data-war-forced')).toBe('emulated');
    element.theme = { mode: 'light' };
    element.requestUpdate();
    await element.updateComplete;
    expect(element.hasAttribute('data-war-forced')).toBe(false);
  });
});

describe('WarDataView DATA-A11 density', () => {
  it('DATA-A11-F04 writes density tokens, fires war-density-change once and honours rowHeight', async () => {
    const element = await make({ density: 'standard' });
    const events: any[] = [];
    element.addEventListener('war-density-change', (event) =>
      events.push((event as CustomEvent).detail),
    );
    expect(element.style.getPropertyValue('--war-dv-density-row-height')).toBe(
      '48px',
    );
    element.density = 'comfortable';
    await element.updateComplete;
    expect(events).toEqual([
      { from: 'standard', to: 'comfortable', rowHeight: 56 },
    ]);
    expect(element.style.getPropertyValue('--war-dv-density-min-target')).toBe(
      '44px',
    );
    element.theme = { rowHeight: 40 };
    element.requestUpdate();
    await element.updateComplete;
    expect(element.style.getPropertyValue('--war-dv-density-row-height')).toBe(
      '40px',
    );
    expect(events).toHaveLength(2);
    element.requestUpdate();
    await element.updateComplete;
    expect(events).toHaveLength(2);
  });
});

describe('WarDataView DATA-A11 states', () => {
  it('DATA-A11-F05 sets the hover mode attribute and gates hover on (hover: hover)', async () => {
    const element = await make({ theme: { hoverMode: 'row' } });
    expect(element.getAttribute('data-war-hover')).toBe('row');
    const css =
      element.shadowRoot?.querySelector('style[data-war-states]')
        ?.textContent ?? '';
    expect(css).toContain('@media (hover: hover)');
    element.theme = { hoverMode: 'none' };
    element.requestUpdate();
    await element.updateComplete;
    expect(element.getAttribute('data-war-hover')).toBe('none');
  });
  it('DATA-A11-F06 maps focus ring tokens and mode', async () => {
    const element = await make({
      theme: { focusRingMode: 'always', tokens: { 'focus-ring-width': '4px' } },
    });
    expect(element.getAttribute('data-war-focus-ring')).toBe('always');
    expect(element.style.getPropertyValue('--war-focus-ring-width')).toBe(
      '4px',
    );
  });
  it('DATA-A11-F07 mirrors aria-selected into data-selected and dims when inactive', async () => {
    const element = await make({
      selectedKeys: [1],
      theme: { hoverMode: 'row' },
    });
    const selected = element.shadowRoot!.querySelector(
      '[data-war-row][aria-selected="true"]',
    );
    expect(selected?.hasAttribute('data-selected')).toBe(true);
    element.dispatchEvent(new FocusEvent('focusout', { relatedTarget: null }));
    expect(element.hasAttribute('data-war-inactive')).toBe(true);
    element.dispatchEvent(new FocusEvent('focusin'));
    expect(element.hasAttribute('data-war-inactive')).toBe(false);
  });
  it('DATA-A11-F08 marks disabled rows and blocks their selection', async () => {
    const element = await make({
      selection: 'multiple',
      theme: {
        isRowDisabled: (_item: unknown, key: string | number) =>
          Number(key) === 2,
      },
    });
    const row = element.shadowRoot!.querySelector<HTMLElement>(
      '[data-war-row][data-key="2"]',
    )!;
    expect(row.getAttribute('aria-disabled')).toBe('true');
    expect(row.hasAttribute('data-disabled')).toBe(true);
    row.click();
    await element.updateComplete;
    expect(element.selectedKeys ?? []).not.toContain(2);
    const other = element.shadowRoot!.querySelector(
      '[data-war-row][data-key="1"]',
    )!;
    expect(other.hasAttribute('data-disabled')).toBe(false);
  });
});

describe('WarDataView DATA-A11 skeleton', () => {
  it('DATA-A11-F09 renders default skeleton rows mirroring columns', async () => {
    const element = await make({
      data: () => new Promise(() => {}),
      columns: [
        { field: 'a', width: '2fr' },
        { field: 'b', width: '1fr' },
      ],
      theme: { loadingAppearance: 'skeleton', skeletonShimmer: true },
    });
    await element.updateComplete;
    const bars = element.shadowRoot!.querySelectorAll('[part="skeleton-bar"]');
    expect(bars.length).toBeGreaterThan(0);
    expect(
      element
        .shadowRoot!.querySelector('[part="skeleton"]')
        ?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(element.hasAttribute('data-war-shimmer')).toBe(true);
    expect(
      element.shadowRoot!.querySelector('style[data-war-skeleton]')
        ?.textContent,
    ).toContain('prefers-reduced-motion');
  });
});

describe('WarDataView DATA-A11 motion', () => {
  it('DATA-A11-F10 resolves animations option, easing preset and relays animation events', async () => {
    const element = await make({ theme: { animations: false } });
    expect(element.getAttribute('data-war-motion')).toBe('off');
    element.theme = {
      animations: true,
      osReducedMotion: true,
      easing: 'linear',
    };
    element.requestUpdate();
    await element.updateComplete;
    expect(element.getAttribute('data-war-motion')).toBe('reduced');
    expect(element.style.getPropertyValue('--war-dv-easing-base')).toBe(
      'linear',
    );
    const events: string[] = [];
    element.addEventListener('war-animation-end', (event) =>
      events.push((event as CustomEvent).detail.part),
    );
    element
      .shadowRoot!.querySelector('[data-war-row]')!
      .dispatchEvent(new Event('transitionend', { bubbles: true }));
    expect(events).toHaveLength(1);
  });
});

describe('WarDataView DATA-A11 parts', () => {
  it('DATA-A11-F11 documents every rendered part and applies classes and styles per part', async () => {
    const { PART_NAMES, partReference } = await import('./themeparts.js');
    const element = await make({
      selectedKeys: [1],
      theme: {
        partClassNames: { row: 'a b a' },
        partStyles: { row: 'opacity: 0.9; } x {' },
      },
    });
    const root = element.shadowRoot!;
    for (const node of root.querySelectorAll('[part]'))
      for (const name of (node.getAttribute('part') ?? '').split(/\s+/))
        expect(PART_NAMES).toContain(name);
    const row = root.querySelector('[data-war-row]')!;
    expect(row.getAttribute('data-part')).toBe('row');
    expect([...row.classList]).toEqual(expect.arrayContaining(['a', 'b']));
    expect(
      root.querySelector('style[data-war-part-styles]')?.textContent,
    ).toContain("[part~='row']{opacity: 0.9;  x }");
    expect(partReference()).toHaveLength(PART_NAMES.length);
    element.theme = {};
    element.requestUpdate();
    await element.updateComplete;
    expect(row.classList.contains('a')).toBe(false);
    expect(root.querySelector('style[data-war-part-styles]')).toBeNull();
  });
});

describe('WarDataView DATA-A11 conditional styling', () => {
  it('DATA-A11-F12 applies classes and tokens, memoises and survives throwing callbacks', async () => {
    const rowStyle = vi.fn((item: Record<string, unknown>) =>
      Number(item.id) === 1
        ? { classes: 'neg', tokens: { 'row-marker': 'x', 'Bad Name': 'y' } }
        : undefined,
    );
    const element = await make({ theme: { rowStyle } });
    const row = element.shadowRoot!.querySelector<HTMLElement>(
      '[data-war-row][data-key="1"]',
    )!;
    expect(row.classList.contains('neg')).toBe(true);
    expect(row.style.getPropertyValue('--war-dv-row-marker')).toBe('x');
    const calls = rowStyle.mock.calls.length;
    element.requestUpdate();
    await element.updateComplete;
    expect(rowStyle.mock.calls.length).toBe(calls);
    element.refreshStyles();
    expect(rowStyle.mock.calls.length).toBe(calls * 2);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    element.theme = {
      rowStyle: () => {
        throw new Error('boom');
      },
    };
    element.refreshStyles();
    expect(row.classList.contains('neg')).toBe(false);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('WarDataView DATA-A11 layers', () => {
  it('DATA-A11-F13 wraps built-in CSS in documented layers with an unlayered fallback', async () => {
    const element = await make({
      theme: { mode: 'dark', hoverMode: 'row', animations: true },
    });
    const audit = element.auditLayers();
    expect(audit.styles).toBeGreaterThan(2);
    expect(audit.unlayered).toBe(0);
    const css = element.shadowRoot!.querySelector(
      'style[data-war-states]',
    )!.textContent;
    expect(css).toContain('@layer war.base,war.theme,war.states');
    expect(css).toContain('@layer war.states{');
    const plain = await make({ theme: { layers: false, hoverMode: 'row' } });
    expect(plain.auditLayers().unlayered).toBeGreaterThan(0);
    const named = await make({
      theme: { layerName: 'acme', hoverMode: 'row' },
    });
    expect(
      named.shadowRoot!.querySelector('style[data-war-states]')!.textContent,
    ).toContain('@layer acme.states{');
  });
});

describe('WarDataView DATA-A11 headless', () => {
  it('DATA-A11-F14 drops visual sheets in unstyled mode and merges prop handlers', async () => {
    const element = await make({ theme: { hoverMode: 'row' } });
    expect(
      element.shadowRoot!.querySelector('style[data-war-states]'),
    ).not.toBeNull();
    element.theme = { hoverMode: 'row', unstyled: true };
    element.requestUpdate();
    await element.updateComplete;
    expect(element.hasAttribute('data-war-unstyled')).toBe(true);
    expect(
      element.shadowRoot!.querySelector('style[data-war-states]'),
    ).toBeNull();
    const { structuralText } = await import('./themeheadless.js');
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('a{color:var(--x);display:grid;border:1px solid}');
    expect(structuralText(sheet)).toBe('a{display:grid}');
    const calls: string[] = [];
    const props = element.getRowProps(1, {
      onclick: () => calls.push('user'),
      class: 'x',
    }) as any;
    expect(props.role).toBe('row');
    expect(props['aria-selected']).toBe('false');
    expect(props.class).toBe('x');
    const { mergeProps } = await import('./themeheadless.js');
    const merged = mergeProps(
      { onclick: () => calls.push('own'), class: 'a' },
      { onclick: () => calls.push('user'), class: 'b' },
    ) as any;
    merged.onclick();
    expect(calls.slice(-2)).toEqual(['own', 'user']);
    expect(merged.class).toBe('a b');
  });
});

describe('WarDataView DATA-A11 utility css', () => {
  it('DATA-A11-F15 exposes state attributes, classMerge and an optional preset', async () => {
    const { tailwindPreset } = await import('./themetokens.js');
    expect(tailwindPreset.theme.extend.colors['war-selected']).toBe(
      'var(--war-dv-selected-bg)',
    );
    const merge = vi.fn((a: string, b: string) => `${a} ${b} merged`.trim());
    const element = await make({
      selectedKeys: [1],
      theme: { partClassNames: { row: 'p-2' }, classMerge: merge },
    });
    const row = element.shadowRoot!.querySelector(
      '[data-war-row][data-key="1"]',
    )!;
    expect(row.className).toContain('merged');
    expect(row.hasAttribute('data-selected')).toBe(true);
    row.dispatchEvent(new Event('pointerover', { bubbles: true }));
    expect(row.hasAttribute('data-hover')).toBe(true);
    row.dispatchEvent(new Event('pointerout', { bubbles: true }));
    expect(row.hasAttribute('data-hover')).toBe(false);
  });
});

describe('WarDataView DATA-A11 switching', () => {
  it('DATA-A11-F16 switches synchronously, emits once, persists and ships a pre-paint recipe', async () => {
    const { prePaintScript, loadTheme } = await import('./themeswitch.js');
    const element = await make({ theme: { mode: 'light' }, selectedKeys: [1] });
    const events: unknown[] = [];
    element.addEventListener('war-theme-change', (event) =>
      events.push((event as CustomEvent).detail),
    );
    element.setTheme('dark', { persist: true });
    expect(element.getAttribute('data-war-theme')).toBe('dark');
    element.setTheme('dark');
    expect(events).toEqual([{ from: 'light', to: 'dark' }]);
    expect(loadTheme()).toBe('dark');
    await element.updateComplete;
    expect(element.selectedKeys).toEqual([1]);
    element.setDensity('compact');
    expect(element.style.getPropertyValue('--war-dv-density-row-height')).toBe(
      '32px',
    );
    expect(prePaintScript()).toContain('data-war-theme');
    localStorage.clear();
  });
});

describe('WarDataView DATA-A11 custom themes', () => {
  it('DATA-A11-F17 derives tokens, scopes CSS, flags low contrast and rejects cycles', async () => {
    const {
      defineTheme,
      registerTheme,
      resolveThemeDefinition,
      themeToCss,
      themeToJson,
    } = await import('./themedefine.js');
    registerTheme({
      name: 'brand',
      semantic: {
        surface: themes.light.surface,
        text: themes.light['on-surface'],
        primary: themes.light.primary,
        neutral: themes.light['neutral-container'],
      },
    });
    registerTheme({
      name: 'child',
      extends: 'brand',
      tokens: { 'row-gap': '2rem', bogus: 'x' },
    });
    const resolved = resolveThemeDefinition('child')!;
    expect(resolved.tokens['selected-bg']).toContain('color-mix');
    expect(resolved.tokens['row-gap']).toBe('2rem');
    expect(resolved.warnings).toContain('unknown token "bogus"');
    expect(themeToCss('child')).toMatch(/^\[data-war-theme='child'\]\{/);
    expect(JSON.parse(themeToJson('brand')).bg).toBe(themes.light.surface);
    registerTheme({
      name: 'dim',
      semantic: { surface: themes.light.neutral, text: themes.light.secondary },
    });
    expect(resolveThemeDefinition('dim')!.warnings.join()).toContain(
      'below WCAG AA',
    );
    registerTheme({ name: 'a', extends: 'b' });
    expect(() => defineTheme({ name: 'b', extends: 'a' })).toThrow(/circular/);
    const element = await make({ theme: { mode: 'child' } });
    expect(element.getAttribute('data-war-theme')).toBe('child');
    expect(
      element.shadowRoot!.querySelector('style[data-war-theme-custom]')!
        .textContent,
    ).toContain('--war-dv-row-gap:2rem');
  });
});

describe('WarDataView DATA-A11 scopes', () => {
  it('DATA-A11-F18 keeps instances independent and carries the theme into portals', async () => {
    const dark = await make({ theme: { mode: 'dark', theme: undefined } });
    const light = await make({ theme: { mode: 'light' } });
    expect(dark.getAttribute('data-war-theme')).toBe('dark');
    expect(light.getAttribute('data-war-theme')).toBe('light');
    expect(document.documentElement.hasAttribute('data-war-theme')).toBe(false);
    expect(document.documentElement.style.length).toBe(0);
    dark.style.setProperty('--war-dv-radius', '9px');
    const overlay = dark.mountOverlay(document.createElement('div'));
    expect(overlay.getAttribute('data-war-theme')).toBe('dark');
    expect(overlay.style.getPropertyValue('--war-dv-radius')).toBe('9px');
    const wrapper = document.createElement('section');
    wrapper.setAttribute('data-war-theme', 'dark');
    document.body.append(wrapper);
    const inner = await make({ theme: { inheritTheme: true } });
    wrapper.append(inner);
    inner.requestUpdate();
    await inner.updateComplete;
    expect(inner.getAttribute('data-war-theme')).toBe('dark');
    const tokens = await make({
      theme: { regionTokens: { header: { 'header-bg': 'x' } } },
    });
    expect(tokens).toBeTruthy();
  });
});

describe('WarDataView DATA-A11 csp', () => {
  it('DATA-A11-F19 installs styles by strategy and adopts them elsewhere', async () => {
    const styled = await make({
      theme: { hoverMode: 'row', styleNonce: 'n1' },
    });
    expect(
      (
        styled.shadowRoot!.querySelector(
          'style[data-war-states]',
        ) as HTMLStyleElement
      ).nonce,
    ).toBe('n1');
    const constructable = await make({
      theme: { hoverMode: 'row', styleStrategy: 'constructable' },
    });
    expect(
      constructable.shadowRoot!.querySelector('style[data-war-states]'),
    ).toBeNull();
    expect(constructable.shadowRoot!.adoptedStyleSheets.length).toBeGreaterThan(
      0,
    );
    expect(constructable.auditLayers().unlayered).toBe(0);
    const none = await make({
      theme: { hoverMode: 'row', styleStrategy: 'none' },
    });
    expect(none.shadowRoot!.querySelector('style[data-war-states]')).toBeNull();
    const target = document.createElement('div').attachShadow({ mode: 'open' });
    expect(styled.adoptStyles(target)).toBeGreaterThan(0);
    const link = await make({
      theme: {
        hoverMode: 'row',
        styleStrategy: 'link',
        stylesheetHref: '/war.css',
      },
    });
    expect(
      link.shadowRoot!.querySelectorAll('link[data-war-link]'),
    ).toHaveLength(1);
  });
});

describe('WarDataView DATA-A11 print', () => {
  it('DATA-A11-F20 limits printed rows, shows a notice and fires print events', async () => {
    const element = await make({ theme: { printRowLimit: 2 } }, 5);
    const events: string[] = [];
    element.addEventListener('war-before-print', () => events.push('before'));
    element.addEventListener('war-after-print', () => events.push('after'));
    const print = vi.fn(() => {
      expect(
        element.shadowRoot!.querySelectorAll('[data-war-print-hidden]'),
      ).toHaveLength(3);
      expect(
        element.shadowRoot!.querySelector('[part="print-notice"]')!.textContent,
      ).toBe('Showing 2 of 5 rows');
    });
    (window as any).print = print;
    element.print();
    expect(print).toHaveBeenCalled();
    window.dispatchEvent(new Event('afterprint'));
    expect(events).toEqual(['before', 'after']);
    expect(
      element.shadowRoot!.querySelectorAll('[data-war-print-hidden]'),
    ).toHaveLength(0);
    expect(
      element.shadowRoot!.querySelector('style[data-war-print]')!.textContent,
    ).toContain('break-inside:avoid');
  });
});
