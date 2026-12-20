import { afterEach, describe, expect, it } from 'vitest';
import { countPart, makeGauge } from './__fixtures__/gauge-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-gauge parts', () => {
  it('draws a linear gauge with a track and fill', async () => {
    const el = await makeGauge({ type: 'linear', label: 'Disk' });
    expect(countPart(el, 'track')).toBeGreaterThan(0);
    expect(countPart(el, 'fill')).toBeGreaterThan(0);
    const vertical = await makeGauge({
      type: 'linear',
      orientation: 'vertical',
      segments: 5,
    });
    expect(countPart(vertical, 'track')).toBeGreaterThan(0);
  });

  it.each(['arc', 'ring', 'radial'] as const)(
    'draws a %s gauge',
    async (type) => {
      const el = await makeGauge({ type: type as never, showNeedle: true });
      expect(el.shadowRoot!.querySelector('svg')).not.toBeNull();
    },
  );

  it('draws ticks, tick labels, markers and min/max labels', async () => {
    const el = await makeGauge({
      majorTickInterval: 20,
      minorTicksPerInterval: 1,
      showTickLabels: true,
      showMinMaxLabels: true,
      markers: [{ value: 70, label: 'Target' }],
    });
    expect(countPart(el, 'tick-label')).toBeGreaterThan(0);
    expect(countPart(el, 'marker')).toBe(1);
    expect(countPart(el, 'minmax')).toBeGreaterThan(0);
  });

  it('draws the needle, thumb, peak and sub value', async () => {
    const el = await makeGauge({
      showNeedle: true,
      showThumb: true,
      showPeak: true,
      subValue: 60,
      subValueType: 'marker',
      sublabel: 'Sub',
    });
    expect(countPart(el, 'needle')).toBeGreaterThan(0);
    expect(countPart(el, 'thumb')).toBeGreaterThan(0);
    expect(countPart(el, 'sublabel')).toBe(1);
  });

  it('shows a delta badge and a range badge', async () => {
    const el = await makeGauge({
      delta: 5,
      showRangeBadge: true,
      ranges: [{ start: 0, end: 100, label: 'ok' }],
      unit: '%',
      unitPosition: 'below',
    });
    expect(countPart(el, 'delta')).toBe(1);
    expect(countPart(el, 'unit')).toBe(1);
  });

  it('draws a legend for ranges', async () => {
    const el = await makeGauge({
      showLegend: true,
      ranges: [
        { start: 0, end: 50, label: 'low' },
        { start: 50, end: 100, label: 'high' },
      ],
    });
    expect(countPart(el, 'legend')).toBe(1);
    expect(countPart(el, 'swatch')).toBe(2);
  });

  it('switches to a table view with the toggle', async () => {
    const el = await makeGauge({ tableToggle: true });
    el.shadowRoot!.querySelector<HTMLElement>('[part~="toggle"]')!.click();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('table')).not.toBeNull();
  });

  it('shows loading, error and empty states', async () => {
    const empty = await makeGauge({ value: null, emptyText: 'No data' });
    expect(empty.shadowRoot!.textContent).toContain('No data');
    const failed = await makeGauge({ error: 'Broken' });
    expect(failed.shadowRoot!.textContent).toContain('Broken');
    const loading = await makeGauge({ loading: true });
    expect(loading.shadowRoot!.querySelector('[part~="base"]')).not.toBeNull();
  });

  it('draws several rings and a gradient', async () => {
    const el = await makeGauge({
      rings: [
        { value: 30, label: 'a' },
        { value: 60, label: 'b' },
      ] as never,
      gradientStops: [
        { offset: 0, color: 'var(--war-color-danger)' },
        { offset: 1, color: 'var(--war-color-success)' },
      ] as never,
    });
    expect(el.shadowRoot!.querySelector('svg')).not.toBeNull();
  });

  it('shows a tooltip on hover when enabled', async () => {
    const el = await makeGauge({ showTooltip: true });
    el.shadowRoot!.querySelector('[part~="base"]')!.dispatchEvent(
      new PointerEvent('pointerenter'),
    );
    await el.updateComplete;
    expect(countPart(el, 'tooltip')).toBe(1);
  });

  it('renders a clickable gauge as a button', async () => {
    const el = await makeGauge({ clickable: true });
    expect(
      el.shadowRoot!.querySelector('[part~="base"]')!.getAttribute('role'),
    ).toBe('button');
  });
});
