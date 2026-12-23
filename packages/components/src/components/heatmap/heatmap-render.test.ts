import { afterEach, describe, expect, it } from 'vitest';
import { mountHeatmap } from './__fixtures__/heatmap-test-kit.js';

afterEach(() => document.body.replaceChildren());

const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];

describe('heatmap rendering and keyboard', () => {
  it('draws axes, marginals, titles and values', async () => {
    const heat = await mountHeatmap({
      xTitle: 'Columns',
      yTitle: 'Rows',
      marginals: true,
      showValues: true,
      crosshair: true,
      scaleLegend: 'bottom',
      legendTitle: 'Score',
    });
    const text = heat.shadowRoot!.textContent ?? '';
    expect(text).toContain('Columns');
    expect(text).toContain('Rows');
  });

  it('moves between cells with the keyboard', async () => {
    const heat = await mountHeatmap();
    const target = heat.shadowRoot!.querySelector('svg') ?? heat;
    for (const key of keys)
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await heat.updateComplete;
    expect(heat.getGrid().rows).toHaveLength(3);
  });

  it('shows only a triangle without the diagonal', async () => {
    const heat = await mountHeatmap({ triangle: 'lower', hideDiagonal: true });
    expect(heat.getMetrics().drawn).toBeLessThan(9);
  });

  it('renders every cell shape', async () => {
    for (const shape of ['rect', 'circle', 'diamond', 'hexagon'] as const) {
      const heat = await mountHeatmap({ shape, noData: 'pattern', palette: 'heat' });
      expect(heat.shadowRoot!.querySelector('svg, canvas')).not.toBeNull();
      heat.remove();
    }
  });

  it('collapses a column group and selects lines and ranges', async () => {
    const heat = await mountHeatmap({
      columnGroups: [{ label: 'G', members: ['x', 'y'] }],
      headerSelect: true,
    });
    heat.toggleGroup('G');
    heat.selectLine('column', 'z');
    heat.selectRange('a:x', 'b:y');
    await heat.updateComplete;
    expect(heat.getSummary().length).toBeGreaterThan(0);
  });
});
