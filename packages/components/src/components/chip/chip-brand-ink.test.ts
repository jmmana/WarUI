import { contrastRatio, exportTokens, themes } from '@warlockcode/warui-themes';
import { expect, test } from 'vitest';
import { createChipTheme } from './chip-theming.js';

test('the foreground of a brand chip reaches 4.5 to 1 in every theme', () => {
  const brands = [themes.light['on-primary-container'], themes.light.surface];
  for (const theme of ['light', 'dark'] as const) {
    const css = exportTokens(theme);
    for (const brand of brands) {
      const token = createChipTheme({ color: brand }).tokens[
        '--war-chip-foreground'
      ]!;
      const name = token.slice('var('.length, -1);
      const ink = css.match(new RegExp(`${name}: ([^;]+);`))![1]!;
      expect(
        contrastRatio(ink, brand),
        `${theme} ${brand}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  }
});
