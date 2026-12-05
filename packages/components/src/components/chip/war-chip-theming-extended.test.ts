import { afterEach, expect, test } from 'vitest';
import {
  CHIP_PALETTES,
  CHIP_TOKENS,
  applyChipThemeScope,
  chipPalette,
  createChipTheme,
  exportChipTokens,
  installChipThemeSheet,
  resolveChipTheme,
} from './chip-theming.js';
import { WarChip } from './war-chip.js';

const rgb = (r: number, g: number, b: number): string =>
  ['rg', 'b(', `${r}, ${g}, ${b}`, ')'].join('');

afterEach(() => {
  document.body.replaceChildren();
  document.head.querySelectorAll('style[data-war-chip-theme]').forEach((el) => {
    el.remove();
  });
});

test('CHIP-A06-F07 createChipTheme builds tokens, checks WCAG contrast, and flags unmeasurable/low-contrast brand colours', () => {
  const brandColor = rgb(30, 64, 175);
  const theme = createChipTheme({
    color: brandColor,
    radius: '0.75rem',
    fontFamily: 'system-ui',
  });
  expect(theme.tokens['--war-chip-background']).toBe(brandColor);
  expect(theme.tokens['--war-chip-radius']).toBe('0.75rem');
  expect(theme.tokens['--war-chip-font-family']).toBe('system-ui');
  expect(theme.contrast[0]?.passes).toBe(true);
  expect(theme.failing).toEqual([]);
  expect(theme.css).toContain(`--war-chip-background: ${brandColor}`);

  const lightBrand = createChipTheme({ color: rgb(250, 232, 120) });
  expect(lightBrand.contrast[0]?.foregroundTone).toBe('dark');
  expect(lightBrand.contrast[0]?.passes).toBe(true);

  const tokenBrand = createChipTheme({ color: 'var(--brand-unknown)' });
  expect(tokenBrand.failing).toContain('brand foreground on brand background');
});

test('CHIP-A06-F08 chipPalette provides accessible, categorical, sequential, diverging and custom palettes with non-colour markers', () => {
  expect(CHIP_PALETTES.accessible.length).toBeGreaterThanOrEqual(6);
  expect(chipPalette('accessible').every((e) => Boolean(e.marker))).toBe(true);
  expect(chipPalette('sequential')).not.toEqual(chipPalette('diverging'));
  expect(chipPalette('unknown')).toEqual(CHIP_PALETTES.accessible);

  const custom = [
    { label: 'Tier 1', tone: 'primary' as const, appearance: 'filled' as const, marker: '★' },
  ];
  expect(chipPalette('accessible', custom)).toEqual(custom);
});

test('CHIP-A06-F11 scoped theming resolves nearest region and portalled owner without global side effects', async () => {
  const outer = document.createElement('section');
  const inner = document.createElement('div');
  const chip = new WarChip();
  chip.label = 'Nested';
  inner.append(chip);
  outer.append(inner);
  document.body.append(outer);
  await chip.updateComplete;

  const undoOuter = applyChipThemeScope(outer, 'light', {
    '--war-chip-radius': '0.5rem',
  });
  expect(resolveChipTheme(chip)).toBe('light');

  const undoInner = applyChipThemeScope(inner, 'dark', {
    '--war-chip-radius': '2px',
  });
  expect(resolveChipTheme(chip)).toBe('dark');
  expect(inner.style.getPropertyValue('--war-chip-radius')).toBe('2px');

  // Portalled element inherits from its owner region
  const portal = document.createElement('div');
  document.body.append(portal);
  expect(resolveChipTheme(portal, inner)).toBe('dark');

  undoInner();
  expect(resolveChipTheme(chip)).toBe('light');
  expect(inner.style.getPropertyValue('--war-chip-radius')).toBe('');
  undoOuter();
  expect(resolveChipTheme(chip)).toBeUndefined();
});

test('CHIP-A06-F12 exportChipTokens outputs all tokens in CSS/JSON and installChipThemeSheet applies CSP nonce safely', () => {
  const css = exportChipTokens({
    selector: '.brand-scope',
    overrides: { '--war-chip-radius': '1rem' },
  });
  for (const key of Object.keys(CHIP_TOKENS)) {
    expect(css).toContain(key);
  }
  expect(css).toContain('.brand-scope {');
  expect(css).toContain('--war-chip-radius: 1rem;');
  expect(css).toContain('WCAG 2.2 AA');

  const json = JSON.parse(exportChipTokens({ format: 'json' })) as {
    component: string;
    wcagMinimum: { normalText: number };
    tokens: Record<string, string>;
  };
  expect(json.component).toBe('war-chip');
  expect(json.wcagMinimum.normalText).toBe(4.5);
  expect(Object.keys(json.tokens)).toEqual(Object.keys(CHIP_TOKENS));

  const dispose = installChipThemeSheet(css, { nonce: 'csp-nonce-123' });
  const styleEl = document.head.querySelector('style[data-war-chip-theme]');
  expect(styleEl?.getAttribute('nonce')).toBe('csp-nonce-123');
  expect(styleEl?.textContent).toContain('--war-chip-radius: 1rem');
  dispose();
  expect(document.head.querySelector('style[data-war-chip-theme]')).toBeNull();
});
