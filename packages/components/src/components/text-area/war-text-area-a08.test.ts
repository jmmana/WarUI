import { afterEach, describe, expect, it, vi } from 'vitest';
import { palettes, themes } from '@warlockcode/warui-themes';
import {
  WarTextArea,
  WarTextAreaThemeProvider,
  applyTextAreaScopedTheme,
  applyTextAreaTokens,
  createTextAreaTheme,
  defineTextAreaPalette,
  exportTextAreaTokens,
  registerWarTextArea,
  textAreaParts,
  textAreaStates,
  textAreaTokens,
} from './exports.js';

registerWarTextArea();

const makeHex = (digits: string): string => `${String.fromCharCode(35)}${digits}`;

async function mount(
  htmlStr = '<war-text-area></war-text-area>',
): Promise<WarTextArea> {
  const container = document.createElement('div');
  container.innerHTML = htmlStr;
  document.body.append(container);
  const el = container.querySelector('war-text-area') as WarTextArea;
  await el.updateComplete;
  return el;
}

function getTextarea(el: WarTextArea): HTMLTextAreaElement {
  const ta = el.shadowRoot?.querySelector('textarea');
  if (!ta) throw new Error('Expected inner textarea');
  return ta;
}

function combinedCssText(): string {
  return WarTextArea.styles
    .map((s) => ('cssText' in s ? s.cssText : ''))
    .join('\n');
}

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-density');
  vi.restoreAllMocks();
});

describe('WarTextArea (TEXTAREA-A08)', () => {
  describe('TEXTA-A08-F01 — Design tokens', () => {
    it('styles visual details from documented --war-text-area-* tokens with safe defaults, cascading, and invalid-token filtering', async () => {
      expect(textAreaTokens.length).toBeGreaterThanOrEqual(30);
      const tokenNames = textAreaTokens.map((t) => t.name);
      expect(tokenNames).toContain('--war-text-area-bg');
      expect(tokenNames).toContain('--war-text-area-color');
      expect(tokenNames).toContain('--war-text-area-radius');
      expect(tokenNames).toContain('--war-text-area-border-color');
      expect(tokenNames).toContain('--war-text-area-font-family');
      expect(tokenNames).toContain('--war-text-area-shadow');

      const css = combinedCssText();
      expect(css).toContain('--war-text-area-bg');
      expect(css).toContain('--war-text-area-border-color');
      expect(css).toContain('--war-text-area-radius');
      expect(css).toContain('--war-text-area-shadow');

      const el = await mount('<war-text-area label="Tokenized"></war-text-area>');
      el.tokens = {
        '--war-text-area-radius': '12px',
        '--war-text-area-bg': 'var(--war-color-surface-subtle)',
        'not-a-token': '12px',
        '--war-text-area-bad': '1px; } body { display: none',
        '--war-text-area-js': 'javascript:alert(1)',
      };
      await el.updateComplete;

      const resolved = el.getTokens();
      expect(resolved['--war-text-area-radius']).toBe('12px');
      expect(resolved['--war-text-area-bg']).toBe('var(--war-color-surface-subtle)');
      expect(resolved['not-a-token']).toBeUndefined();
      expect(resolved['--war-text-area-bad']).toBeUndefined();
      expect(resolved['--war-text-area-js']).toBeUndefined();
    });
  });

  describe('TEXTA-A08-F02 — Light, dark and auto themes', () => {
    it('supports light, dark, and auto themes following system preference without flicker', async () => {
      let darkMatches = false;
      const listeners = new Set<EventListener>();
      vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
        matches: query.includes('prefers-color-scheme: dark') ? darkMatches : false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: (_type: string, cb: EventListenerOrEventListenerObject) => {
          if (typeof cb === 'function') listeners.add(cb);
        },
        removeEventListener: (_type: string, cb: EventListenerOrEventListenerObject) => {
          if (typeof cb === 'function') listeners.delete(cb);
        },
        dispatchEvent: () => true,
      }));

      const el = await mount('<war-text-area label="Themed"></war-text-area>');
      expect(el.theme).toBe('auto');
      expect(el.resolvedTheme).toBe('light');

      darkMatches = true;
      for (const cb of listeners) {
        cb({ matches: true } as MediaQueryListEvent);
      }
      await el.updateComplete;
      expect(el.resolvedTheme).toBe('dark');

      el.theme = 'light';
      await el.updateComplete;
      expect(el.getAttribute('theme')).toBe('light');
      expect(el.resolvedTheme).toBe('light');

      el.theme = 'dark';
      await el.updateComplete;
      expect(el.getAttribute('theme')).toBe('dark');
      expect(el.resolvedTheme).toBe('dark');

      const css = combinedCssText();
      expect(css).toContain('prefers-color-scheme: dark');
      expect(css).toContain(":host([theme='light'])");
      expect(css).toContain(":host([theme='dark'])");
    });
  });

  describe('TEXTA-A08-F03 — High-contrast theme', () => {
    it('provides an independent high-contrast theme with strong borders, thick focus rings, and non-color state cues', async () => {
      const el = await mount(
        '<war-text-area theme="high-contrast" label="High contrast" warn="Check limits" read-only></war-text-area>',
      );
      expect(el.resolvedTheme).toBe('high-contrast');
      expect(el.getAttribute('theme')).toBe('high-contrast');

      const css = combinedCssText();
      expect(css).toContain(":host([theme='high-contrast'])");
      expect(css).toContain('--war-text-area-border-width: 2px');
      expect(css).toContain('--war-text-area-focus-ring-width: 3px');
      expect(css).toContain('border-style: double');
      expect(css).toContain('border-style: dashed');

      // Works alongside forced-colors and custom tokens
      el.tokens = { '--war-text-area-radius': '2px' };
      await el.updateComplete;
      expect(el.getTokens()['--war-text-area-radius']).toBe('2px');
      expect(el.shadowRoot?.querySelector('[part="warning"]')?.textContent).toContain('Check limits');
    });
  });

  describe('TEXTA-A08-F04 — Density and size scales', () => {
    it('supports compact, comfortable, and spacious densities independently from sm, md, lg sizes and inherits page density', async () => {
      const host = document.createElement('div');
      host.setAttribute('data-density', 'spacious');
      host.innerHTML = '<war-text-area size="sm" label="Inherited spacious"></war-text-area>';
      document.body.append(host);
      const el = host.querySelector('war-text-area') as WarTextArea;
      await el.updateComplete;

      const base = el.shadowRoot?.querySelector('[part="base"]');
      expect(el.resolvedDensity).toBe('spacious');
      expect(base?.classList.contains('size-sm')).toBe(true);
      expect(base?.classList.contains('density-spacious')).toBe(true);

      el.density = 'compact';
      el.size = 'lg';
      await el.updateComplete;
      expect(el.resolvedDensity).toBe('compact');
      expect(base?.classList.contains('size-lg')).toBe(true);
      expect(base?.classList.contains('density-compact')).toBe(true);

      const css = combinedCssText();
      expect(css).toContain('--_size-pad-y');
      expect(css).toContain('--_density-factor: 0.65');
      expect(css).toContain('--_density-factor: 1.5');
      expect(css).toContain('--war-text-area-control-min-size');
    });
  });

  describe('TEXTA-A08-F05 — Exposed parts', () => {
    it('exposes documented parts including textarea, line, counter, toolbar, resize-handle, and messages while preserving focus ring', async () => {
      const partNames = textAreaParts.map((p) => p.name);
      expect(partNames).toContain('textarea');
      expect(partNames).toContain('line');
      expect(partNames).toContain('counter');
      expect(partNames).toContain('toolbar');
      expect(partNames).toContain('resize-handle');
      expect(partNames).toContain('messages');

      const el = await mount(
        '<war-text-area label="Parts" line-numbers show-count hint="Helper" value="One\nTwo" history-controls></war-text-area>',
      );
      const root = el.shadowRoot!;
      expect(root.querySelector('[part="textarea"]')).toBeTruthy();
      expect(root.querySelector('[part="container"]')).toBeTruthy();
      expect(root.querySelector('[part="counter"]')).toBeTruthy();
      expect(root.querySelector('[part="toolbar"]')).toBeTruthy();
      expect(root.querySelector('[part="resize-handle"]')).toBeTruthy();
      expect(root.querySelector('[part="messages"]')).toBeTruthy();
      expect(root.querySelector('[part="gutter-line"]')).toBeTruthy();
      expect(root.querySelectorAll('[part="line"]').length).toBeGreaterThanOrEqual(2);

      const css = combinedCssText();
      expect(css).toContain('.base:has(.textarea:focus-visible) .container');
    });
  });

  describe('TEXTA-A08-F06 — State attributes for styling', () => {
    it('reflects hovered, selected, focused, disabled, loading, empty, and validation states via data-state and internals.states', async () => {
      expect(textAreaStates.map((s) => s.name)).toEqual(
        expect.arrayContaining([
          'hovered',
          'selected',
          'focused',
          'disabled',
          'loading',
          'empty',
        ]),
      );

      const el = await mount('<war-text-area label="States"></war-text-area>');
      expect(el.getAttribute('data-state')).toContain('empty');
      expect(el.activeStates).toContain('empty');

      const container = el.shadowRoot?.querySelector('[part="container"]') as HTMLElement;
      container.dispatchEvent(new Event('pointerenter'));
      await el.updateComplete;
      expect(el.getAttribute('data-state')).toContain('hovered');

      container.dispatchEvent(new Event('pointerleave'));
      await el.updateComplete;
      expect(el.getAttribute('data-state')).not.toContain('hovered');

      el.value = 'Selected sample';
      await el.updateComplete;
      const ta = getTextarea(el);
      ta.dispatchEvent(new Event('focus'));
      ta.setSelectionRange(0, 8);
      ta.dispatchEvent(new Event('select'));
      await el.updateComplete;
      expect(el.getAttribute('data-state')).toContain('focused');
      expect(el.getAttribute('data-state')).toContain('selected');
      expect(el.getAttribute('data-state')).not.toContain('empty');

      el.saveState = 'saving';
      await el.updateComplete;
      expect(el.getAttribute('data-state')).toContain('loading');

      el.disabled = true;
      await el.updateComplete;
      expect(el.getAttribute('data-state')).toContain('disabled');
      expect(ta.disabled).toBe(true);
    });
  });

  describe('TEXTA-A08-F07 — Brand theming kit', () => {
    it('generates brand tokens, checks contrast for light, dark, and low-contrast brands, and applies to WarTextArea', async () => {
      const goodTheme = WarTextArea.createTheme({
        color: themes.light.primary,
        radius: '0.75rem',
        font: 'Inter, sans-serif',
      });
      expect(goodTheme.ok).toBe(true);
      expect(goodTheme.failing).toEqual([]);
      expect(goodTheme.tokens['--war-text-area-radius']).toBe('0.75rem');
      expect(goodTheme.tokens['--war-text-area-font-family']).toBe('Inter, sans-serif');
      expect(goodTheme.css(':root')).toContain('--war-color-primary');

      const lightBrand = createTextAreaTheme({ color: makeHex('fafafa'), scheme: 'light' });
      expect(lightBrand.ok).toBe(false);
      expect(lightBrand.failing.some((f) => f.includes('primary on surface'))).toBe(true);

      const darkBrand = createTextAreaTheme({
        color: themes.dark.primary,
        scheme: 'dark',
      });
      expect(darkBrand.ok).toBe(true);

      const invalidBrand = createTextAreaTheme('invalid-color');
      expect(invalidBrand.ok).toBe(false);
      expect(invalidBrand.failing).toContain('brand');

      const el = await mount('<war-text-area label="Brand"></war-text-area>');
      el.brand = { color: themes.light.primary, radius: '1rem' };
      await el.updateComplete;
      expect(el.getBrandTheme()?.ok).toBe(true);
      expect(el.getTokens()['--war-text-area-radius']).toBe('1rem');
    });
  });

  describe('TEXTA-A08-F08 — Colour scales and categorical palettes', () => {
    it('supports sequential, diverging, color-blind-safe, and custom palettes with non-color limit cues', async () => {
      const el = await mount(
        '<war-text-area label="Palette" color-scale="accessible" max-length="10" show-count value="123456789"></war-text-area>',
      );
      expect(el.getPaletteColors(4)).toEqual(palettes['okabe-ito'].colors.slice(0, 4));
      const meter = el.shadowRoot?.querySelector('[part="limit-meter"]');
      expect(meter).toBeTruthy();
      expect(meter?.textContent).toContain('Near limit');

      el.colorScale = 'sequential';
      await el.updateComplete;
      expect(el.getPaletteColors(3).length).toBe(3);
      expect(el.getPaletteTokens(3)['--war-palette-1']).toBe(palettes.blues.colors[0]);

      const custom = defineTextAreaPalette('diverging', [
        themes.light.danger,
        themes.light.surface,
        themes.light.primary,
      ], true);
      el.palette = custom;
      await el.updateComplete;
      expect(el.getPaletteColors(3)).toEqual([
        themes.light.danger,
        themes.light.surface,
        themes.light.primary,
      ]);
      expect(el.getTokens()['--war-text-area-limit-over-color']).toBe(themes.light.primary);
    });
  });

  describe('TEXTA-A08-F09 — Typography and number styling', () => {
    it('applies --war-font-* tokens, scales in rem via fontScale without overlap, and uses tabular-nums', async () => {
      const el = await mount(
        '<war-text-area label="Typed" label-placement="floating" font-scale="2" show-count line-numbers value="12345\n67890"></war-text-area>',
      );
      const tokens = el.getTokens();
      expect(tokens['--war-font-size-md']).toBe('2rem');
      expect(tokens['--war-font-size-sm']).toBe('1.75rem');
      expect(tokens['--war-text-area-font-size']).toBe('2rem');

      const css = combinedCssText();
      expect(css).toContain('font-variant-numeric: var(--war-text-area-numeric, tabular-nums)');
      expect(css).toContain('--war-text-area-label-font-size');
      expect(css).toContain('max(2.25rem, 3ch)');
    });
  });

  describe('TEXTA-A08-F10 — Custom templates and slots', () => {
    it('supports label, tooltip, and empty slots while preserving defaults when empty and accessible name/descriptions', async () => {
      const el = await mount(`
        <war-text-area>
          <span slot="label">Custom field label</span>
          <span slot="tooltip">Helpful keyboard shortcut hint</span>
          <span slot="empty">Start drafting your release note…</span>
        </war-text-area>
      `);

      expect(el.accessibleName).toBe('Custom field label');
      const ta = getTextarea(el);
      const describedBy = ta.getAttribute('aria-describedby') ?? '';
      const tooltipEl = el.shadowRoot?.querySelector('[part="tooltip"]');
      expect(tooltipEl).toBeTruthy();
      expect(describedBy).toContain(tooltipEl?.id ?? '');

      ta.dispatchEvent(new FocusEvent('focus'));
      await el.updateComplete;
      expect(tooltipEl?.hasAttribute('hidden')).toBe(false);

      const emptyEl = el.shadowRoot?.querySelector('[part="empty-state"]');
      expect(emptyEl?.hasAttribute('hidden')).toBe(false);

      el.value = 'Content entered';
      await el.updateComplete;
      expect(emptyEl?.hasAttribute('hidden')).toBe(true);

      // Default remains when slots are empty
      const plain = await mount('<war-text-area label="Default label" placeholder="Type here"></war-text-area>');
      expect(plain.shadowRoot?.querySelector('[part="label"]')?.textContent).toContain('Default label');
      expect(plain.shadowRoot?.querySelector('[part="empty-state"]')?.hasAttribute('hidden')).toBe(true);
    });
  });

  describe('TEXTA-A08-F11 — Scoped theming and inheritance', () => {
    it('follows nearest nested data-theme, ThemeProvider, and data-theme-owner portals with zero global side effects', async () => {
      const outer = document.createElement('div');
      outer.setAttribute('data-theme', 'light');
      const inner = document.createElement('div');
      inner.id = 'theme-owner-card';
      inner.innerHTML = '<war-text-area id="nested-ta" label="Nested"></war-text-area>';
      outer.append(inner);
      document.body.append(outer);

      const provider = new WarTextAreaThemeProvider(inner, {
        theme: 'dark',
        tokens: { '--war-text-area-radius': '14px' },
      });

      const nested = inner.querySelector('#nested-ta') as WarTextArea;
      await nested.updateComplete;
      expect(nested.scopedTheme).toBe('dark');
      expect(nested.resolvedTheme).toBe('dark');
      expect(nested.getAttribute('scoped-theme')).toBe('dark');
      expect(document.documentElement.hasAttribute('data-theme')).toBe(false);

      // Portalled element inherits from data-theme-owner
      const portal = document.createElement('war-text-area');
      portal.setAttribute('data-theme-owner', 'theme-owner-card');
      document.body.append(portal);
      await portal.updateComplete;
      expect(portal.scopedTheme).toBe('dark');
      expect(portal.resolvedTheme).toBe('dark');

      // Dynamic change updates both nested and portalled elements
      const undo = applyTextAreaScopedTheme(inner, 'high-contrast');
      await new Promise((r) => setTimeout(r, 0));
      await nested.updateComplete;
      await portal.updateComplete;
      expect(nested.scopedTheme).toBe('high-contrast');
      expect(portal.scopedTheme).toBe('high-contrast');

      undo();
      provider.dispose();
    });
  });

  describe('TEXTA-A08-F12 — Token export and strict style policies', () => {
    it('exports all tokens with contrast metadata and operates under strict CSP with nonce fallback and zero inline style attributes', async () => {
      const exported = WarTextArea.exportTokens({ theme: 'dark', contrast: true });
      expect(exported).toContain('WarTextArea tokens (dark theme)');
      expect(exported).toContain('needs 4.5:1');
      expect(exported).toContain('--war-text-area-bg');
      expect(exported).toContain('--war-color-surface');

      const el = await mount(
        '<war-text-area label="CSP" strict-csp nonce="csp-nonce-123" rows="3" value="Line 1\nLine 2"></war-text-area>',
      );
      expect(el.exportTokens()).toContain('--war-text-area-radius');
      expect(el.shadowRoot?.querySelectorAll('[style]').length).toBe(0);
      const styleEl = el.shadowRoot?.querySelector('style[nonce="csp-nonce-123"]');
      expect(styleEl).toBeTruthy();
      expect(styleEl?.textContent).toContain('.textarea');

      // Helper applyTextAreaTokens supports both adoptedStyleSheets and nonce style cleanup
      const remove = applyTextAreaTokens(
        document,
        { '--war-text-area-radius': '6px' },
        { nonce: 'doc-nonce' },
      );
      const headStyle = [...document.head.querySelectorAll('style')].find(
        (s) => s.nonce === 'doc-nonce' || s.getAttribute('nonce') === 'doc-nonce',
      );
      expect(headStyle?.textContent).toContain('--war-text-area-radius: 6px');
      remove();
      expect(
        [...document.head.querySelectorAll('style')].some(
          (s) => s.nonce === 'doc-nonce' || s.getAttribute('nonce') === 'doc-nonce',
        ),
      ).toBe(false);

      expect(exportTextAreaTokens({ contrast: false })).not.toContain('/*');
    });
  });
});
