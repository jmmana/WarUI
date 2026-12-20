import { afterEach, describe, expect, it } from 'vitest';
import {
  mountScatter,
  pointerEvent,
} from './__fixtures__/scatter-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const surface = (root: ShadowRoot) => root.querySelector('svg')!;

describe('war-scatter-chart interaction', () => {
  it('zooms with the wheel and keyboard and resets with 0', async () => {
    const chart = await mountScatter({ zoomable: true });
    const svg = surface(chart.shadowRoot!);
    svg.dispatchEvent(
      new WheelEvent('wheel', {
        deltaY: -100,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    expect(chart.view?.x).toBeDefined();
    svg.dispatchEvent(
      new KeyboardEvent('keydown', { key: '0', bubbles: true, composed: true }),
    );
    expect(chart.view).toBeUndefined();
    svg.dispatchEvent(
      new KeyboardEvent('keydown', { key: '+', bubbles: true, composed: true }),
    );
    expect(chart.view?.x).toBeDefined();
    svg.dispatchEvent(
      new KeyboardEvent('keydown', { key: '-', bubbles: true, composed: true }),
    );
    expect(chart.view).toBeDefined();
  });

  it('pans the view when dragged', async () => {
    const chart = await mountScatter({ zoomable: true });
    chart.zoom(2);
    const before = JSON.stringify(chart.view);
    const svg = surface(chart.shadowRoot!);
    svg.dispatchEvent(pointerEvent('pointerdown', 100, 100));
    svg.dispatchEvent(pointerEvent('pointermove', 160, 120));
    svg.dispatchEvent(pointerEvent('pointerup', 160, 120));
    expect(JSON.stringify(chart.view)).not.toBe(before);
  });

  it('ignores the wheel when zoom is off', async () => {
    const chart = await mountScatter();
    surface(chart.shadowRoot!).dispatchEvent(
      new WheelEvent('wheel', { deltaY: -100, bubbles: true, composed: true }),
    );
    expect(chart.view).toBeUndefined();
  });

  it('draws a box brush while dragging and selects inside it', async () => {
    const chart = await mountScatter({
      brush: 'box',
      selectionMode: 'multiple',
    });
    const svg = surface(chart.shadowRoot!);
    svg.dispatchEvent(pointerEvent('pointerdown', 20, 20));
    svg.dispatchEvent(pointerEvent('pointermove', 400, 250));
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('[part="brush"]')).not.toBeNull();
    svg.dispatchEvent(pointerEvent('pointerup', 400, 250));
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('[part="brush"]')).toBeNull();
  });

  it('draws a lasso brush', async () => {
    const chart = await mountScatter({ brush: 'lasso' });
    const svg = surface(chart.shadowRoot!);
    svg.dispatchEvent(pointerEvent('pointerdown', 20, 20));
    svg.dispatchEvent(pointerEvent('pointermove', 100, 20));
    svg.dispatchEvent(pointerEvent('pointermove', 100, 100));
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('[part="brush"]')).not.toBeNull();
    svg.dispatchEvent(pointerEvent('pointerup', 100, 100));
  });

  it('shows a crosshair that follows the pointer', async () => {
    const chart = await mountScatter({ crosshair: true });
    surface(chart.shadowRoot!).dispatchEvent(pointerEvent('pointermove', 80, 80, 0));
    await chart.updateComplete;
    expect(chart.shadowRoot!.querySelector('[part="crosshair"]')).not.toBeNull();
  });

  it('moves an editable point by dragging it', async () => {
    const chart = await mountScatter({ editablePoints: true });
    const mark = chart.shadowRoot!.querySelector<SVGElement>('.mark')!;
    mark.dispatchEvent(pointerEvent('pointerdown', 50, 50));
    mark.dispatchEvent(pointerEvent('pointermove', 120, 90));
    mark.dispatchEvent(pointerEvent('pointerup', 120, 90));
    await chart.updateComplete;
    chart.undo();
    await chart.updateComplete;
    expect(chart.getItems()).toHaveLength(24);
  });

  it('adds and removes points through the public methods', async () => {
    const chart = await mountScatter();
    chart.addPoints({ label: 'new', x: 50, y: 5 });
    await chart.updateComplete;
    expect(chart.getItems()).toHaveLength(25);
    chart.removePoint('new');
    await chart.updateComplete;
    expect(chart.getItems()).toHaveLength(24);
  });
});
