import { describe, expect, it } from 'vitest';
import {
  gridAllInLayer,
  gridBuildLayeredStylesheet,
  gridLayerOrder,
} from './css-cascade-layers.js';

describe('cascade layers', () => {
  it('wraps in default layer', () => {
    const css = gridBuildLayeredStylesheet(['.a{}', '.b{}']);
    expect(css).toContain('@layer warui.grid {');
    expect(gridAllInLayer(css)).toBe(true);
  });
  it('renames layer', () => {
    const css = gridBuildLayeredStylesheet(['.a{}'], { layer: 'vendor.grid' });
    expect(gridAllInLayer(css, 'vendor.grid')).toBe(true);
    expect(gridAllInLayer(css)).toBe(false);
  });
  it('order', () =>
    expect(gridLayerOrder(['reset', 'warui.grid', 'app'])).toBe(
      '@layer reset, warui.grid, app;',
    ));
});
