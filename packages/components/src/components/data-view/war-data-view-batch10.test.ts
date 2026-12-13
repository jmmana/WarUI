/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call */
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
    expect(contrastRatio('#ffffff', '#000000')).toBeGreaterThanOrEqual(7);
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
