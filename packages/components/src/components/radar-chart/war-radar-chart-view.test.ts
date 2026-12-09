import { afterEach, describe, expect, it } from 'vitest';
import { clampView, placeLabels } from './radar-math.js';
import { WarRadarChart } from './war-radar-chart.js';

const many = Array.from({ length: 16 }, (_, i) => `Capability number ${i + 1}`);
async function mount(props: Partial<WarRadarChart> = {}) {
  const element = new WarRadarChart();
  Object.assign(
    element,
    {
      indicators: many.map((name) => ({ name })),
      data: [{ name: 'S', values: many.map((_, i) => 30 + i) }],
      noAnimation: true,
      height: 360,
    },
    props,
  );
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const part = (e: WarRadarChart, p: string) => [
  ...e.shadowRoot!.querySelectorAll(`[part~="${p}"]`),
];
afterEach(() => document.body.replaceChildren());

describe('label placement (RADA-A04-F10)', () => {
  const box = (id: string, y: number, priority = 0) => ({
    id,
    x: 0,
    y,
    width: 80,
    height: 14,
    priority,
  });
  it('keeps apart labels as they are and shifts colliding ones', () => {
    const out = placeLabels([box('a', 0), box('b', 40)]);
    expect(out.map((p) => p.y)).toEqual([0, 40]);
    const crowded = placeLabels([box('a', 0), box('b', 4)]);
    expect(crowded[0]!.y).toBe(0);
    expect(Math.abs(crowded[1]!.y - 4)).toBeGreaterThanOrEqual(14);
    expect(crowded.every((p) => !p.hidden)).toBe(true);
  });
  it('lets the higher priority keep its place and hides what cannot fit', () => {
    const out = placeLabels([box('low', 0, 0), box('high', 0, 9)], 0);
    expect(out.find((p) => p.id === 'high')!.hidden).toBe(false);
    expect(out.find((p) => p.id === 'low')!.hidden).toBe(true);
  });
  it('draws without overlap in the chart and keeps hidden names in a tooltip', async () => {
    const off = await mount();
    expect(part(off, 'axis-label-hidden')).toHaveLength(0);
    const on = await mount({
      avoidOverlap: true,
      axisPriority: { 'Capability number 3': 9 },
    });
    const hidden = part(on, 'axis-label-hidden');
    for (const node of hidden)
      expect(node.querySelector('title')!.textContent).toContain(
        'Capability number',
      );
    const texts = [
      ...on.shadowRoot!.querySelectorAll<SVGTextElement>(
        '[part="axis-label"] text',
      ),
    ];
    expect(texts.length + hidden.length).toBe(16);
    expect(
      texts.some((t) => t.textContent!.includes('Capability number 3')),
    ).toBe(true);
  });
});

describe('zoom and pan (RADA-A05-F06)', () => {
  it('clamps the view', () => {
    expect(clampView(20, [0, 0], 400, 300).zoom).toBe(8);
    expect(clampView(2, [999, -999], 400, 300).pan).toEqual([200, -150]);
    expect(clampView(1, [50, 50], 400, 300).pan).toEqual([0, 0]);
  });
  it('zooms, pans and resets with events', async () => {
    const chart = await mount({ zoomControls: true });
    const seen: unknown[] = [];
    chart.addEventListener('war-zoom-change', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    expect(part(chart, 'view')).toHaveLength(0);
    chart.zoomTo(2);
    chart.panBy(30, 0);
    await chart.updateComplete;
    expect(part(chart, 'view')[0]!.getAttribute('transform')).toMatch(
      /scale\(2\)/,
    );
    expect(chart.pan[0]).toBe(30);
    chart.resetView();
    await chart.updateComplete;
    expect(part(chart, 'view')).toHaveLength(0);
    expect(seen).toHaveLength(3);
  });
  it('has buttons with a mini overview, and keys that do the same', async () => {
    const chart = await mount({ zoomControls: true });
    const click = (action: string) =>
      chart
        .shadowRoot!.querySelector<HTMLButtonElement>(
          `[data-action="${action}"]`,
        )!
        .click();
    click('zoom-in');
    await chart.updateComplete;
    expect(chart.zoom).toBeCloseTo(1.5);
    expect(part(chart, 'overview-window')).toHaveLength(1);
    const surface = chart.shadowRoot!.querySelector('svg')!;
    const key = (init: KeyboardEventInit) =>
      surface.dispatchEvent(
        new KeyboardEvent('keydown', {
          bubbles: true,
          cancelable: true,
          composed: true,
          ...init,
        }),
      );
    key({ key: '+' });
    expect(chart.zoom).toBeCloseTo(2.25);
    key({ key: 'ArrowLeft', shiftKey: true });
    expect(chart.pan[0]).toBe(40);
    key({ key: '-' });
    expect(chart.zoom).toBeCloseTo(1.5);
    key({ key: '0' });
    expect(chart.zoom).toBe(1);
    expect(
      chart.shadowRoot!.querySelector('[role="img"][part="overview"]'),
    ).not.toBeNull();
  });
});
