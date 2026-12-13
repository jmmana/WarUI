import { describe, expect, it } from 'vitest';
import {
  gridLightningTheme,
  gridMaterialTheme,
  gridThemeIcon,
  gridUncoveredParts,
} from './design-system-themes.js';

describe('design-system themes', () => {
  it('cover every part', () => {
    expect(gridUncoveredParts(gridMaterialTheme)).toEqual([]);
    expect(gridUncoveredParts(gridLightningTheme)).toEqual([]);
  });
  it('icons replaceable', () => {
    expect(gridThemeIcon(gridMaterialTheme, 'filter')).toBe('filter_list');
    expect(gridThemeIcon(gridMaterialTheme, 'filter', { filter: 'mine' })).toBe(
      'mine',
    );
  });
  it('tokens follow framework variables', () =>
    expect(gridLightningTheme.tokens['--war-color-accent']).toContain('slds'));
});
