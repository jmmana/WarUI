import { describe, expect, it } from 'vitest';
import { resolveGridAssets } from './asset-setup.js';

describe('asset setup', () => {
  it('defaults to a sprite', () => {
    expect(resolveGridAssets()).toMatchObject({
      mode: 'svg-sprite',
      iconSource: '/assets/icons.svg',
    });
  });
  it('font mode adds the variable and preload', () => {
    const a = resolveGridAssets({ basePath: '/static/', iconMode: 'font' });
    expect(a.cssVariables).toEqual({
      '--wg-icon-font-family': 'wargrid-icons',
    });
    expect(a.preload).toEqual(['/static/fonts/wargrid-icons.woff2']);
  });
  it('inline svg needs no file', () => {
    expect(
      resolveGridAssets({ iconMode: 'inline-svg' }).iconSource,
    ).toBeUndefined();
  });
});
