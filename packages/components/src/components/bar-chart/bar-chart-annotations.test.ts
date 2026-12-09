import { afterEach, describe, expect, it, vi } from 'vitest';
import { all, fire, mount, num, texts, two } from './bar-chart-test-kit.js';
import { percentile } from './bar-chart-stats.js';
import { avoidCollisions, minorValues } from './bar-chart-annotations.js';

afterEach(() => document.body.replaceChildren());
const events = (target: Element, name: string) => {
  const seen = vi.fn<(detail: unknown) => void>();
  target.addEventListener(name, (e) =>
    seen((e as CustomEvent<unknown>).detail),
  );
  return seen;
};
const line = { id: 't', value: 50, label: { text: 'Goal' } };

describe('grid lines and reference lines', () => {
  it('F02 draws N+1 between or N centred category lines', async () => {
    const chart = await mount({ gridLines: { category: { visible: true } } });
    expect(all(chart, '.category-grid')).toHaveLength(4);
    chart.gridLines = { category: { visible: true, position: 'center' } };
    await chart.updateComplete;
    expect(all(chart, '.category-grid')).toHaveLength(3);
  });
  it('F03 draws count-1 minor lines and drops crowded ones', async () => {
    expect(minorValues([0, 10], 5, (v) => v * 10)).toEqual([2, 4, 6, 8]);
    expect(minorValues([0, 10], 5, (v) => v / 10)).toEqual([]);
    const chart = await mount({
      gridLines: { value: { minor: { visible: true } } },
    });
    expect(all(chart, '.minor-grid').length).toBeGreaterThan(3);
  });
  it('F04 emphasises zero and can layer the grid above', async () => {
    const chart = await mount({
      gridLines: { zeroLine: { visible: true }, layer: 'above' },
    });
    const layer = all(chart, '.grid-layer')[0]!;
    const bar = all(chart, '.bar')[0]!;
    expect(bar.compareDocumentPosition(layer) & 4).toBeTruthy();
    expect(all(chart, '.zero-line')).toHaveLength(1);
  });
  it('F05/F06 labels lines and orders them by severity and zIndex', async () => {
    const chart = await mount({
      referenceLines: [
        { ...line, severity: 'critical', zIndex: 2 },
        { id: 'a', value: 20, severity: 'info' },
      ],
    });
    expect(texts(chart, '.reference text')).toEqual(['Goal']);
    expect(
      all(chart, '.reference').map((n) => n.getAttribute('data-severity')),
    ).toEqual(['info', 'critical']);
  });
  it('F07 recolors bars past a threshold', async () => {
    const chart = await mount({
      referenceLines: [{ ...line, colorBars: 'currentColor' }],
    });
    expect(all(chart, '.bar')[1]!.getAttribute('style')).toContain(
      'fill:currentColor',
    );
    expect(all(chart, '.bar')[0]!.getAttribute('style')).not.toContain(
      'currentColor',
    );
  });
  it('F08/F09 shades value and category ranges with stripes', async () => {
    const chart = await mount({
      bands: [
        { id: 'v', from: 20, to: 40 },
        { id: 'c', axis: 'category', fromCategory: 'Jan', toCategory: 'Feb' },
      ],
      gridLines: { category: { stripes: true } },
    });
    const [value, category] = all(chart, '.value-band');
    expect(num(value!, 'height')).toBeGreaterThan(0);
    expect(num(category!, 'width')).toBeGreaterThan(num(value!, 'width') / 2);
    expect(all(chart, '.stripe')).toHaveLength(2);
  });
  it('F10/F11 computes mean, median and percentiles', async () => {
    expect(percentile([1, 2, 3, 4], 50)).toBe(2.5);
    expect(percentile([1, 2, 3, 4], 50, 'lower')).toBe(2);
    const chart = await mount({
      statLines: [{ type: 'mean' }, { type: 'percentile', p: 100 }],
    });
    expect(texts(chart, '.stat text')).toEqual(['mean: 60', 'P100: 80']);
    chart.data = [{ month: 'Jan', sales: 10 }];
    await chart.updateComplete;
    expect(texts(chart, '.stat text')[0]).toBe('mean: 10');
  });
  it('F12 draws a deviation band and outlines outliers', async () => {
    const chart = await mount({
      statBands: [{ type: 'stddev', highlightOutside: true }],
    });
    expect(all(chart, '.value-band')).toHaveLength(1);
    expect(all(chart, '.bar.outlier')).toHaveLength(2);
  });
  it('F13 computes per series and on stack totals', async () => {
    const chart = await mount({
      series: two,
      statLines: [{ type: 'mean', scope: 'series' }],
    });
    expect(all(chart, '.stat')).toHaveLength(2);
    chart.stacked = true;
    chart.statLines = [{ type: 'median', scope: 'stack' }];
    await chart.updateComplete;
    expect(texts(chart, '.stat text')).toEqual(['median: 110']);
  });
  it('F14 binds a line to a secondary axis, also horizontally', async () => {
    const chart = await mount({
      orientation: 'horizontal',
      valueAxes: [{ id: 'pct', min: 0, max: 100 }],
      referenceLines: [{ id: 'half', value: 50, axisId: 'pct' }],
    });
    const node = all(chart, '.reference-line')[0]!;
    expect(num(node, 'x1')).toBe(num(node, 'x2'));
    expect(all(chart, '.second-axis')).toHaveLength(2);
  });
  it('F15 shows an arrow for lines out of view', async () => {
    const chart = await mount({
      valueAxis: { max: 40, min: 0 },
      referenceLines: [{ ...line, value: 90 }],
    });
    expect(texts(chart, '.offscreen')).toEqual(['▲ Goal 90']);
  });
  it('F16-F18 anchors text, shapes and relative notes', async () => {
    const chart = await mount({
      annotations: [
        { id: 'a', type: 'text', text: 'Launch', anchor: { category: 'Feb' } },
        {
          id: 'b',
          type: 'arrow',
          start: { category: 'Jan' },
          end: { category: 'Feb' },
        },
        {
          id: 'c',
          type: 'text',
          text: 'Draft',
          anchor: { mode: 'relative', x: 0.5, y: 0.5 },
        },
      ],
    });
    expect(texts(chart, '.annotation text')).toEqual(['Launch', 'Draft']);
    expect(all(chart, '.arrow-head')).toHaveLength(1);
  });
  it('F19 separates overlapping callouts and draws leaders', async () => {
    const box = { x: 0, y: 100, width: 50, height: 18 };
    const [a, b] = avoidCollisions([box, box], []);
    expect(a!.y - b!.y).toBeGreaterThanOrEqual(18);
    const chart = await mount({
      annotations: ['a', 'b'].map((id) => ({
        id,
        type: 'callout',
        text: id,
        anchor: { category: 'Jan' },
      })),
    });
    const [one, other] = all(chart, '.callout-box');
    expect(num(one!, 'y')).not.toBe(num(other!, 'y'));
    expect(all(chart, '.leader')).toHaveLength(2);
  });
  it('F20 emits events for lines, bands and notes', async () => {
    const chart = await mount({
      referenceLines: [{ ...line, tooltip: 'Q1 goal' }],
      annotations: [{ id: 'n', type: 'text', anchor: { category: 'Jan' } }],
    });
    const note = events(chart, 'war-annotation-click');
    const ref = events(chart, 'war-reference-line-click');
    await fire(chart, all(chart, '.annotation')[0]!, new MouseEvent('click'));
    await fire(chart, all(chart, '.reference')[0]!, new MouseEvent('click'));
    expect(note).toHaveBeenCalledWith({ id: 'n' });
    expect(ref).toHaveBeenCalledWith({ id: 't' });
    expect(texts(chart, '.reference title')).toEqual(['Q1 goal']);
  });
  it('F21 drags a target line with snap and bounds', async () => {
    const chart = await mount({
      referenceLines: [{ ...line, draggable: true, snap: 5, max: 60 }],
    });
    const end = events(chart, 'war-reference-line-drag-end');
    expect(chart.setReferenceLine('t', 73)).toBe(60);
    expect(chart.setReferenceLine('t', 43)).toBe(45);
    await chart.updateComplete;
    await fire(
      chart,
      all(chart, '.reference')[0]!,
      new MouseEvent('pointerdown', { bubbles: true }),
    );
    window.dispatchEvent(new MouseEvent('pointermove', { clientY: -999 }));
    window.dispatchEvent(new MouseEvent('pointerup'));
    expect(end).toHaveBeenCalledWith({ id: 't', value: 60 });
  });
  it('F22 re-anchors a dragged note to the nearest category', async () => {
    const chart = await mount({
      annotations: [
        {
          id: 'n',
          type: 'text',
          draggable: true,
          anchor: { category: 'Jan', value: 40 },
        },
      ],
    });
    await fire(
      chart,
      all(chart, '.annotation')[0]!,
      new MouseEvent('pointerdown', { bubbles: true }),
    );
    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 400 }));
    window.dispatchEvent(new MouseEvent('pointerup'));
    expect(chart.annotations![0]!.anchor!.category).toBe('Mar');
  });
  it('F23 creates on bar click, edits inline and deletes', async () => {
    const chart = await mount({
      annotationMode: { enabled: true, allowDelete: true },
    });
    await fire(chart, all(chart, '.bar')[0]!, new MouseEvent('click'));
    const input = chart.shadowRoot!.querySelector('input')!;
    input.value = 'Hello';
    await fire(chart, input, new Event('change'));
    expect(chart.annotations![0]!.text).toBe('Hello');
    expect(chart.removeAnnotation(chart.annotations![0]!.id)).toBe(true);
    expect(chart.annotations).toEqual([]);
  });
  it('F24 round-trips state and can leave it out of the export', async () => {
    const chart = await mount({ referenceLines: [line] });
    const saved = JSON.stringify(chart.getAnnotationState());
    chart.setAnnotationState({ referenceLines: [] });
    await chart.updateComplete;
    chart.setAnnotationState(JSON.parse(saved) as Record<string, never>);
    await chart.updateComplete;
    expect(chart.toSVG()).toContain('Goal');
    chart.exportOptions = { includeAnnotations: false };
    expect(chart.toSVG()).not.toContain('>Goal<');
  });
  it('F25 summarises and cycles reference elements', async () => {
    const chart = await mount({
      referenceLines: [line],
      annotationOptions: { a11y: { includeInDataTable: true } },
    });
    expect(texts(chart, '.annotation-summary')[0]).toContain('Goal: 50');
    expect(texts(chart, '.annotation-list li')).toEqual(['Goal: 50']);
    const key = new KeyboardEvent('keydown', { key: 'n', cancelable: true });
    await fire(chart, chart.shadowRoot!.querySelector('svg')!, key);
    expect(chart.shadowRoot!.activeElement?.getAttribute('data-ref')).toBe('t');
  });
});
