import { describe, expect, test } from 'vitest';
import {
  badgeTokens,
  colorScale,
  contrastRatio,
  contrastReport,
  createTheme,
  definePalette,
  exportTokens,
  fontScale,
  paletteTokens,
  palettes,
  themes,
} from './index.js';

describe('BADG-A06-F01/F09 badge tokens', () => {
  test('every badge token is documented with a --war-badge- name and a token-based default', () => {
    expect(badgeTokens.length).toBeGreaterThan(8);
    for (const token of badgeTokens) {
      expect(token.name).toMatch(/^--war-badge-[a-z-]+$/);
      expect(token.description).not.toBe('');
      if (token.default && token.default !== 'none' && token.default !== 'tabular-nums')
        expect(token.default).toMatch(/^var\(--war-/);
    }
  });

  test('fontScale scales rem sizes and clamps extreme or invalid factors', () => {
    expect(fontScale(2)['--war-font-size-md']).toBe('2rem');
    expect(fontScale(100)['--war-font-size-md']).toBe('3rem');
    expect(fontScale(0)['--war-font-size-md']).toBe('0.5rem');
    expect(() => fontScale(Number.NaN)).toThrow(RangeError);
  });
});

describe('BADG-A06-F02/F03 theme contrast', () => {
  test.each(Object.keys(themes) as (keyof typeof themes)[])(
    '%s theme meets its text ratio for every on-colour pair',
    (name) => {
      const report = contrastReport(name);
      expect(report.length).toBeGreaterThan(10);
      expect(report.filter((row) => !row.pass)).toEqual([]);
      expect(report[0]?.required).toBe(name === 'high-contrast' ? 7 : 4.5);
    },
  );
});

describe('BADG-A06-F07 createTheme', () => {
  test('builds a full theme of plain tokens from a brand colour, radius and font', () => {
    const theme = createTheme({ color: '#0f766e', radius: '0.25rem', font: 'Inter, sans-serif' });
    expect(theme.tokens['--war-color-primary']).toBe('#0f766e');
    expect(theme.tokens['--war-radius-md']).toBe('0.25rem');
    expect(theme.tokens['--war-font-family']).toBe('Inter, sans-serif');
    expect(theme.contrast.length).toBe(4);
    expect(theme.ok).toBe(true);
    expect(theme.css('.brand')).toContain('--war-color-primary: #0f766e;');
  });

  test('flags very light brands that fail contrast on the light surface, and dark brands on the dark one', () => {
    const light = createTheme({ color: '#ffff99' });
    expect(light.ok).toBe(false);
    expect(light.contrast.find((c) => !c.pass)?.name).toContain('primary on surface');
    const dark = createTheme({ color: '#0a0a3c', scheme: 'dark' });
    expect(dark.ok).toBe(false);
  });

  test('text on the brand colour always passes, even for mid tones', () => {
    for (const color of ['#777777', '#ff0000', '#00ff00', '#ffffff', '#000000']) {
      const check = createTheme({ color }).contrast[0];
      expect(check?.pass).toBe(true);
    }
  });

  test('rejects invalid colours, radii, fonts and selectors', () => {
    expect(() => createTheme({ color: 'red' })).toThrow(TypeError);
    expect(() => createTheme({ color: '#123456', radius: '1; x' })).toThrow(TypeError);
    expect(() => createTheme({ color: '#123456', font: 'a;}' })).toThrow(TypeError);
    expect(() => createTheme({ color: '#123456' }).css('a{}')).toThrow(TypeError);
  });
});

describe('BADG-A06-F08 palettes', () => {
  test('several palettes exist and colour-blind-safe ones are marked', () => {
    expect(Object.keys(palettes).length).toBeGreaterThanOrEqual(4);
    expect(new Set(Object.values(palettes).map((p) => p.kind))).toEqual(
      new Set(['sequential', 'diverging', 'categorical']),
    );
    expect(palettes['okabe-ito'].colorBlindSafe).toBe(true);
  });

  test('sequential scales interpolate and categorical scales cycle', () => {
    const blues = colorScale('blues', 9);
    expect(blues).toHaveLength(9);
    expect(blues[0]).toBe(palettes.blues.colors[0]);
    expect(blues[8]).toBe('#1e3a8a');
    expect(colorScale('okabe-ito', 10)[8]).toBe(palettes['okabe-ito'].colors[0]);
    expect(colorScale('blues', 0)).toEqual([]);
  });

  test('custom palettes validate their colours and feed tokens', () => {
    const custom = definePalette('categorical', ['#112233', '#445566']);
    expect(paletteTokens(custom, 3)).toEqual({
      '--war-palette-1': '#112233',
      '--war-palette-2': '#445566',
      '--war-palette-3': '#112233',
    });
    expect(() => definePalette('sequential', ['nope'])).toThrow(TypeError);
    expect(() => definePalette('sequential', [])).toThrow(RangeError);
  });

  test('okabe-ito colours keep 3:1 against at least one of white and black', () => {
    for (const color of palettes['okabe-ito'].colors)
      expect(
        Math.max(contrastRatio(color, '#ffffff') ?? 0, contrastRatio(color, '#000000') ?? 0),
      ).toBeGreaterThanOrEqual(3);
  });
});

describe('BADG-A06-F12 exportTokens', () => {
  test('exports badge defaults and contrast data on request, and stays unchanged by default', () => {
    const plain = exportTokens('light');
    expect(plain).not.toContain('--war-badge-');
    const full = exportTokens('high-contrast', ':root', { components: true, contrast: true });
    expect(full).toContain('--war-badge-radius: var(--war-radius-md);');
    expect(full).toContain('on-primary on primary:');
    expect(full).toContain('pass');
    expect(full).toContain('--war-color-surface: #000000;');
  });
});
