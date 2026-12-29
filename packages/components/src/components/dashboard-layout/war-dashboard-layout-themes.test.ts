import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';
import {
  getContrastFailures,
  createDashboardTheme,
  formatDashboardTheme,
  setDashboardTheme,
} from './dashboard-themes.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

async function make(setup: (el: WarDashboardLayout) => void = () => {}) {
  const el = document.createElement(
    'war-dashboard-layout',
  ) as WarDashboardLayout;
  el.containerWidth = 1200;
  el.items = [{ id: 'a', x: 0, y: 0, w: 4, h: 2, title: 'A' }];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

const sheetText = (el: WarDashboardLayout) =>
  el
    .shadowRoot!.adoptedStyleSheets.flatMap((s) => [...s.cssRules])
    .map((r) => r.cssText)
    .join('\n');

describe('war-dashboard-layout custom themes', () => {
  it('inherits tokens along extends, forces the base and gives it back', async () => {
    setDashboardTheme(
      createDashboardTheme('brand', {
        extends: 'dark',
        tokens: { '--war-dash-radius-tile': '2px' },
      }),
    );
    setDashboardTheme(
      createDashboardTheme('brand-two', {
        extends: 'brand',
        tokens: { '--war-dash-handle-size': '9px' },
      }),
    );
    const el = await make((d) => d.setAttribute('theme', 'brand-two'));
    expect(el.getAttribute('data-war-theme')).toBe('dark');
    expect(el.resolvedTheme).toBe('dark');
    expect(sheetText(el)).toContain('--war-dash-radius-tile: 2px');
    expect(sheetText(el)).toContain('--war-dash-handle-size: 9px');
    el.setTheme('auto');
    await el.updateComplete;
    await el.updateComplete;
    expect(el.hasAttribute('data-war-theme')).toBe(false);
    expect(sheetText(el)).not.toContain('--war-dash-radius-tile: 2px');
  });

  it('refuses circles, unknown bases and tokens that could load something', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(() =>
      setDashboardTheme(createDashboardTheme('x', { extends: 'no' })),
    ).toThrow();
    setDashboardTheme(createDashboardTheme('one'));
    setDashboardTheme(createDashboardTheme('two', { extends: 'one' }));
    expect(() =>
      setDashboardTheme(createDashboardTheme('one', { extends: 'two' })),
    ).toThrow(/itself/);
    expect(
      createDashboardTheme('safe', {
        tokens: { '--war-dash-tile-bg': 'url(x)', width: '1px' },
      }).tokens,
    ).toEqual({});
    expect(() => createDashboardTheme('dark')).toThrow();
  });

  it('exports only dashboard tokens, round trips as JSON and reports contrast', () => {
    setDashboardTheme(
      createDashboardTheme('pale', {
        tokens: { '--war-dash-title-color': themeSurface() },
      }),
    );
    const css = formatDashboardTheme('pale');
    for (const line of css.split('\n').slice(1, -1))
      expect(line.trim().startsWith('--war-dash-')).toBe(true);
    const json = JSON.parse(formatDashboardTheme('pale', 'json')) as {
      name: string;
      tokens: Record<string, string>;
    };
    expect(createDashboardTheme(json.name, json).tokens).toEqual(json.tokens);
    expect(getContrastFailures('pale').map((w) => w.pair)).toContain(
      '--war-dash-title-color',
    );
    for (const name of ['light', 'dark', 'high-contrast'])
      expect(getContrastFailures(name)).toEqual([]);
  });

  it('takes high contrast only with highContrastAuto, and reports system changes', async () => {
    const listeners = new Map<string, () => void>();
    const state: Record<string, boolean> = {};
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          get matches() {
            return Boolean(state[query]);
          },
          addEventListener: (_: string, f: () => void) =>
            listeners.set(query, f),
          removeEventListener: () => listeners.delete(query),
        }) as unknown as MediaQueryList,
    );
    state['(prefers-contrast: more)'] = true;
    const plain = await make();
    expect(plain.resolvedTheme).toBe('light');
    plain.remove();
    const el = await make((d) => (d.highContrastAuto = true));
    expect(el.resolvedTheme).toBe('high-contrast');
    el.highContrastAuto = false;
    await el.updateComplete;
    await el.updateComplete;
    const events: unknown[] = [];
    el.addEventListener('war-theme-change', (e) =>
      events.push((e as CustomEvent).detail),
    );
    state['(prefers-color-scheme: dark)'] = true;
    listeners.get('(prefers-color-scheme: dark)')!();
    expect(events).toEqual([
      { theme: 'dark', previous: 'light', source: 'system' },
    ]);
    el.remove();
    expect(listeners.size).toBe(0);
    vi.restoreAllMocks();
  });
});

function themeSurface(): string {
  return formatDashboardTheme('light').match(/tile-bg: ([^;]+)/)![1]!;
}
