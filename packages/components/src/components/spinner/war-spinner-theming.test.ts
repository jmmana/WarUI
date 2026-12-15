import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  SPINNER_BRAND_PALETTES,
  SPINNER_TOKENS,
  WarSpinner,
  adoptSpinnerTheme,
  applySpinnerTheme,
  createBrandSpinnerKit,
  createSpinnerStyleSheet,
  createSpinnerThemeCss,
  registerSpinnerTokens,
  toSpinnerTokenEntries,
} from './exports.js';

import './full.js';
async function add(
  attributes: Record<string, string> = {},
  children: Element[] = [],
): Promise<WarSpinner> {
  const spinner = new WarSpinner();
  for (const [name, value] of Object.entries(attributes))
    spinner.setAttribute(name, value);
  for (const child of children) spinner.append(child);
  document.body.append(spinner);
  await spinner.updateComplete;
  return spinner;
}

function one(spinner: WarSpinner, selector: string): HTMLElement {
  const found = spinner.shadowRoot?.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`missing ${selector}`);
  return found;
}

function styleText(): string {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  return collect(WarSpinner.styles);
}

function stubMatchMedia(queries: Record<string, boolean>) {
  const listeners = new Map<string, Set<(event: { matches: boolean }) => void>>();
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: queries[query] ?? false,
      media: query,
      addEventListener: (_: string, listener: (event: { matches: boolean }) => void) => {
        const set = listeners.get(query) ?? new Set();
        set.add(listener);
        listeners.set(query, set);
      },
      removeEventListener: (_: string, listener: (event: { matches: boolean }) => void) => {
        listeners.get(query)?.delete(listener);
      },
    })),
  );
  return {
    set(query: string, matches: boolean) {
      queries[query] = matches;
      for (const listener of listeners.get(query) ?? []) listener({ matches });
    },
  };
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-war-theme');
  document.documentElement.classList.remove('dark', 'light');
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('SPIN-A06-F01 design tokens and theming utilities', () => {
  test('documents core --war-spinner-* tokens and registers typed syntaxes safely', () => {
    const names = SPINNER_TOKENS.map((token) => token.name);
    expect(names).toEqual(
      expect.arrayContaining([
        '--war-spinner-size',
        '--war-spinner-stroke-width',
        '--war-spinner-color',
        '--war-spinner-track-color',
        '--war-spinner-speed',
        '--war-spinner-label-color',
        '--war-spinner-gap',
        '--war-spinner-backdrop-bg',
        '--war-spinner-backdrop-blur',
        '--war-spinner-card-radius',
        '--war-spinner-card-padding',
      ]),
    );

    const registered: string[] = [];
    const result = registerSpinnerTokens({
      registerProperty(definition) {
        if (registered.includes(definition.name)) throw new Error('duplicate');
        registered.push(definition.name);
      },
    });
    expect(result).toEqual(['--war-spinner-stroke-width', '--war-spinner-speed']);
    expect(registerSpinnerTokens(undefined)).toEqual([]);
  });

  test('shadow styles bind to --war-spinner-* tokens with global WarUI fallbacks', () => {
    const css = styleText();
    expect(css).toMatch(
      /var\(\s*--war-spinner-color,\s*var\(--war-spinner-variant-color,\s*var\(--war-color-primary\)\)\s*\)/,
    );
    expect(css).toContain('--war-spinner-duration: var(--war-spinner-speed, 1s)');
    expect(css).toContain('var(--war-spinner-label-font, var(--war-font-sans, inherit))');
    expect(css).toContain('var(--war-spinner-label-color, var(--war-color-on-surface))');
    expect(css).toContain('var(--war-spinner-track-color');
  });

  test('theming helpers sanitize tokens, apply/restore scoped variables, and build brand kits', () => {
    const entries = toSpinnerTokenEntries({
      size: '48px',
      strokeWidth: 4,
      speed: '0.9s',
      color: SPINNER_BRAND_PALETTES.primary.color,
      trackColor: 'invalid; injection: 1',
      custom: {
        '--war-spinner-gap': '12px',
        '--not-spinner-token': '10px',
      },
    });
    expect(entries).toEqual([
      ['--war-spinner-size', '48px'],
      ['--war-spinner-stroke-width', '4'],
      ['--war-spinner-color', 'var(--war-color-primary)'],
      ['--war-spinner-speed', '0.9s'],
      ['--war-spinner-gap', '12px'],
    ]);

    const kit = createBrandSpinnerKit('brand', {
      size: '56px',
      strokeWidth: 6,
      speed: '0.8s',
      color: SPINNER_BRAND_PALETTES.success.color,
    }, '.brand-scope');
    expect(kit.css).toContain('.brand-scope {');
    expect(kit.css).toContain('--war-spinner-size: 56px;');
    expect(kit.css).toContain('--war-spinner-color: var(--war-color-success);');

    const container = document.createElement('div');
    container.style.setProperty('--war-spinner-size', '24px');
    const restore = kit.apply(container);
    expect(container.style.getPropertyValue('--war-spinner-size')).toBe('56px');
    expect(container.style.getPropertyValue('--war-spinner-speed')).toBe('0.8s');
    restore();
    expect(container.style.getPropertyValue('--war-spinner-size')).toBe('24px');
    expect(container.style.getPropertyValue('--war-spinner-speed')).toBe('');

    const restoreDirect = applySpinnerTheme(container, { gap: '10px' });
    expect(container.style.getPropertyValue('--war-spinner-gap')).toBe('10px');
    restoreDirect();
    expect(container.style.getPropertyValue('--war-spinner-gap')).toBe('');
    expect(createSpinnerThemeCss({})).toBe('');
  });
});

describe('SPIN-A06-F02 light and dark theme synchronization', () => {
  test('syncs with data-theme, .dark class MutationObserver, and explicit overrides', async () => {
    const media = stubMatchMedia({ '(prefers-color-scheme: dark)': false });
    const spinner = await add();
    expect(spinner.getAttribute('data-resolved-theme')).toBe('light');

    document.documentElement.classList.add('dark');
    await Promise.resolve();
    expect(spinner.getAttribute('data-resolved-theme')).toBe('dark');
    expect(spinner.getAttribute('data-war-theme')).toBe('dark');

    document.documentElement.classList.remove('dark');
    await Promise.resolve();
    expect(spinner.getAttribute('data-resolved-theme')).toBe('light');

    spinner.theme = 'dark';
    await spinner.updateComplete;
    expect(spinner.getAttribute('data-resolved-theme')).toBe('dark');
    expect(spinner.getAttribute('data-war-theme')).toBe('dark');

    spinner.theme = 'invalid-scheme';
    await spinner.updateComplete;
    expect(spinner.theme).toBe('auto');
    media.set('(prefers-color-scheme: dark)', true);
    expect(spinner.getAttribute('data-resolved-theme')).toBe('dark');
  });
});

describe('SPIN-A06-F03 granular CSS Shadow Parts', () => {
  test('exposes base, indicator, track, progress-arc, label, overlay, card, and cancel-button parts', async () => {
    const inline = await add({
      label: 'Uploading',
      'label-placement': 'bottom',
      cancelable: '',
    });
    expect(one(inline, '[part="base"]')).toBeTruthy();
    expect(one(inline, '[part~="indicator"]')).toBeTruthy();
    expect(one(inline, '[part="track"]')).toBeTruthy();
    expect(one(inline, '[part="progress-arc"]')).toBeTruthy();
    expect(one(inline, '[part="label"]')).toBeTruthy();
    expect(one(inline, '[part~="cancel-button"]')).toBeTruthy();
    expect(one(inline, '[part~="cancel"]')).toBeTruthy();
    expect(inline.getAttribute('role')).toBe('status');

    const overlay = await add({ overlay: '', loading: '', 'show-card': '' });
    expect(one(overlay, '[part="overlay"]')).toBeTruthy();
    expect(one(overlay, '[part~="card"]')).toBeTruthy();
  });
});

describe('SPIN-A06-F04 size presets and proportional stroke scaling', () => {
  test('supports xs..xl presets, invalid fallback to md, and clamps small strokes', async () => {
    const css = styleText();
    for (const preset of ['xs', 'sm', 'lg', 'xl']) {
      expect(css).toContain(`:host([size='${preset}'])`);
    }
    const spinner = await add({ size: 'xs', 'stroke-width': '50' });
    expect(spinner.getAttribute('size')).toBe('xs');
    expect(one(spinner, '.ring').getAttribute('style')).toMatch(
      /stroke-width:\s*40/,
    );

    spinner.size = 'huge';
    await spinner.updateComplete;
    expect(spinner.size).toBe('md');
    expect(spinner.getAttribute('size')).toBe('md');
  });
});

describe('SPIN-A06-F05 visual spinner variants', () => {
  test('renders ring, dots, bars, orbit, and pulse with shared status semantics and GPU animations', async () => {
    const css = styleText();
    expect(css).toMatch(/prefers-reduced-motion: reduce[\s\S]*animation: none !important/);

    for (const type of ['ring', 'dots', 'bars', 'orbit', 'pulse'] as const) {
      const spinner = await add({ type, size: 'xl' });
      const indicator = one(spinner, '[part~="indicator"]');
      expect(indicator.getAttribute('part')).toContain(type);
      expect(indicator.getAttribute('aria-hidden')).toBe('true');
      expect(spinner.getAttribute('role')).toBe('status');
    }
  });
});

describe('SPIN-A06-F06 semantic color tones', () => {
  test('supports primary, neutral, success, warning, danger, and currentColor inheritance', async () => {
    const css = styleText();
    for (const tone of ['primary', 'neutral', 'success', 'warning', 'danger', 'current']) {
      expect(css).toContain(`:host([color='${tone}'])`);
    }
    expect(css).toMatch(/:host\(\[color='current'\]\)[\s\S]*currentColor[\s\S]*color:\s*inherit/);

    const spinner = await add({ color: 'current' });
    expect(spinner.getAttribute('color')).toBe('current');

    spinner.color = 'unsupported';
    await spinner.updateComplete;
    expect(spinner.color).toBeUndefined();
  });
});

describe('SPIN-A06-F07 custom indicator slot and spinCustomSlot', () => {
  test('projects slot="indicator", applies spinCustomSlot rotate/pulse, and marks decorative SVG hidden', async () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('slot', 'indicator');
    svg.setAttribute('viewBox', '0 0 24 24');
    const spinner = await add({ 'spin-custom-slot': 'true', label: 'Brand loading' }, [svg]);

    expect(spinner.resolvedKind).toBe('artwork');
    expect(spinner.getAttribute('role')).toBe('status');
    const wrapper = one(spinner, '.artwork');
    expect(wrapper.hidden).toBe(false);
    expect(wrapper.classList.contains('rotate')).toBe(true);
    expect(wrapper.getAttribute('part')).toContain('indicator');
    expect(wrapper.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('aria-hidden')).toBe('true');

    spinner.spinCustomSlot = false;
    await spinner.updateComplete;
    expect(one(spinner, '.artwork').classList.contains('pulse')).toBe(true);

    const css = styleText();
    expect(css).toMatch(/\.artwork ::slotted\(svg\)\s*\{[^}]*inline-size:\s*100%/);
    expect(css).toMatch(/\.artwork ::slotted\(\*\)\s*\{[^}]*max-inline-size:\s*100%/);
  });
});

describe('SPIN-A06-F08 label placement modes and gap tokens', () => {
  test('applies bottom, end, top, and start placements and omits visible label when empty', async () => {
    const spinner = await add({
      label: 'Syncing',
      'label-placement': 'top',
      'label-gap': '12px',
    });
    expect(one(spinner, '.unit').classList.contains('top')).toBe(true);
    expect(spinner.style.getPropertyValue('--war-spinner-gap')).toBe('12px');
    expect(one(spinner, '.label').textContent).toBe('Syncing');

    for (const placement of ['bottom', 'end', 'start'] as const) {
      spinner.labelPlacement = placement;
      await spinner.updateComplete;
      expect(one(spinner, '.unit').classList.contains(placement)).toBe(true);
    }

    spinner.label = '';
    await spinner.updateComplete;
    expect(spinner.shadowRoot?.querySelector('.label')).toBeNull();
    expect(one(spinner, '.sr-only').textContent).toBe('');
  });
});

describe('SPIN-A06-F09 overlay backdrop blur and scrim styles', () => {
  test('switches scrim between dim, blur, and clear with reduced-transparency fallback', async () => {
    const spinner = await add({ overlay: '', loading: '', scrim: 'blur' });
    expect(one(spinner, '.layer').getAttribute('data-scrim')).toBe('blur');

    spinner.scrim = 'clear';
    await spinner.updateComplete;
    expect(one(spinner, '.layer').getAttribute('data-scrim')).toBe('clear');

    spinner.scrim = 'invalid';
    await spinner.updateComplete;
    expect(one(spinner, '.layer').getAttribute('data-scrim')).toBe('dim');

    const css = styleText();
    expect(css).toContain('prefers-reduced-transparency: reduce');
    expect(css).toContain('forced-colors: active');
    expect(css).toContain('var(--war-spinner-backdrop-blur, 8px)');
  });
});

describe('SPIN-A06-F10 Shadow DOM adoptedStyleSheets and CSP safety', () => {
  test('uses zero inline style tags in shadowRoot and supports Constructable Stylesheets in popouts', async () => {
    const spinner = await add();
    expect(spinner.shadowRoot?.querySelector('style')).toBeNull();

    const adopted: unknown[] = [];
    class FakeSheet {
      cssText = '';
      replaceSync(value: string) {
        this.cssText = value;
      }
    }
    const fakeDoc = {
      defaultView: { CSSStyleSheet: FakeSheet },
      adoptedStyleSheets: adopted,
    } as unknown as Document;

    const sheet = createSpinnerStyleSheet(
      { size: '40px', speed: '0.7s' },
      ':root',
      fakeDoc,
    ) as unknown as FakeSheet;
    expect(sheet.cssText).toContain('--war-spinner-size: 40px;');

    const detach = adoptSpinnerTheme(fakeDoc, { size: '40px' });
    expect((fakeDoc as unknown as { adoptedStyleSheets: unknown[] }).adoptedStyleSheets).toHaveLength(1);
    detach();
    expect((fakeDoc as unknown as { adoptedStyleSheets: unknown[] }).adoptedStyleSheets).toHaveLength(0);
  });
});

describe('SPIN-A06-F11 pill card wrapper for overlays', () => {
  test('renders elevated card surface when show-card is enabled', async () => {
    const spinner = await add({
      overlay: '',
      loading: '',
      'show-card': '',
      label: 'Updating live telemetry...',
    });
    const panel = one(spinner, '.panel');
    expect(panel.hasAttribute('data-card')).toBe(true);
    expect(panel.getAttribute('part')).toContain('card');

    const css = styleText();
    expect(css).toContain('var(--war-spinner-card-radius, var(--war-radius-lg))');
    expect(css).toContain('var(--war-spinner-card-padding, var(--war-space-md))');
  });
});

describe('SPIN-A06-F12 print media hiding', () => {
  test('hides spinners during print by default while allowing print-mode="as-is"', async () => {
    const css = styleText();
    expect(css).toMatch(
      /@media print[\s\S]*:host\(:not\(\[print-mode='as-is'\]\)\) \.unit[\s\S]*visibility:\s*hidden\s*!important/,
    );
    const spinner = await add({ 'print-mode': 'as-is' });
    expect(spinner.getAttribute('print-mode')).toBe('as-is');
    spinner.printMode = 'hide';
    await spinner.updateComplete;
    expect(spinner.getAttribute('print-mode')).toBe('hide');
  });
});
