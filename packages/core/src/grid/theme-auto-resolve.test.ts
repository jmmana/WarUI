import { describe, expect, it } from 'vitest';
import { GridThemeController, gridResolveTheme } from './theme-auto-resolve.js';

describe('auto theme', () => {
  it('resolves with contrast precedence', () => {
    expect(gridResolveTheme('auto', { dark: true, contrastMore: false })).toBe(
      'dark',
    );
    expect(gridResolveTheme('auto', { dark: true, contrastMore: true })).toBe(
      'high-contrast',
    );
    expect(gridResolveTheme('light', { dark: true, contrastMore: true })).toBe(
      'light',
    );
  });
  it('fires system change and cleans up', () => {
    const c = new GridThemeController('auto', {
      dark: false,
      contrastMore: false,
    });
    const seen: string[] = [];
    c.onThemeChange((t, r) => seen.push(`${t}:${r}`));
    c.setPrefs({ dark: true, contrastMore: false });
    expect(seen).toEqual(['dark:system']);
    expect(c.resolvedTheme).toBe('dark');
    c.destroy();
    expect(c.listenerCount).toBe(0);
  });
});
