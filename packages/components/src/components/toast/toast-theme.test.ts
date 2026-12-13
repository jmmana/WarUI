import { describe, expect, it } from 'vitest';
import {
  toastContrastRatio,
  defineToastTheme,
  toastThemeFromJson,
  toastThemeToCss,
  toastThemeToJson,
  validateToastTheme,
} from './toast-theme.js';
import { createToaster } from './toast-store.js';
import './war-toaster.js';
import type { WarToaster } from './war-toaster.js';

const hex = (digits: string) => `#${digits}`;

describe('themes', () => {
  const tokens = {
    surface: hex('ffffff'),
    'on-surface': hex('111111'),
    '--war-space-md': '1rem',
  };

  it('exports css and w3c json and reads it back', () => {
    expect(toastThemeToCss('brand', tokens)).toContain(
      `--war-color-surface: ${hex('ffffff')};`,
    );
    expect(toastThemeToCss('brand', tokens)).toContain('--war-space-md: 1rem;');
    const { name, tokens: back } = toastThemeFromJson(
      toastThemeToJson('brand', tokens),
    );
    expect(name).toBe('brand');
    expect(back['--war-color-surface']).toBe(hex('ffffff'));
  });

  it('drops values that could break out of a declaration', () => {
    expect(
      toastThemeToCss('x', { surface: 'red; } body { display:none' }),
    ).not.toContain('body');
  });

  it('measures contrast and validates pairs', () => {
    expect(toastContrastRatio(hex('000000'), hex('ffffff'))).toBe(21);
    expect(toastContrastRatio(hex('777'), hex('fff'))).toBeLessThan(4.5);
    expect(validateToastTheme(tokens)[0]).toMatchObject({
      pair: 'on-surface on surface',
      passes: true,
    });
    expect(
      validateToastTheme(
        { surface: hex('ffffff'), 'on-surface': hex('999999') },
        'AAA',
      )[0]?.passes,
    ).toBe(false);
  });

  it('defines a theme without throwing in a plain document', () => {
    expect(defineToastTheme('brand', tokens).css).toContain(
      'data-war-theme="brand"',
    );
  });
});

describe('toaster theme', () => {
  const mount = async (id: string) => {
    createToaster({ id });
    const region = document.createElement('war-toaster') as WarToaster;
    region.toasterId = id;
    document.body.append(region);
    await region.updateComplete;
    return region;
  };

  it('pins a theme with data-war-theme, resolves auto and emits the change', async () => {
    const region = await mount('theme1');
    const seen: string[] = [];
    region.addEventListener('war-toast-theme-resolved', (e) =>
      seen.push((e as CustomEvent<{ theme: string }>).detail.theme),
    );
    expect(region.hasAttribute('data-war-theme')).toBe(false);
    region.setTheme('dark');
    await region.updateComplete;
    expect(region.getAttribute('data-war-theme')).toBe('dark');
    region.setTheme('high-contrast');
    await region.updateComplete;
    expect(region.resolvedTheme).toBe('high-contrast');
    region.setTheme('auto');
    await region.updateComplete;
    expect(region.hasAttribute('data-war-theme')).toBe(false);
    expect(seen).toEqual(['dark', 'high-contrast', 'light']);
    region.remove();
  });
});
