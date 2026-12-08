import { afterEach, describe, expect, test, vi } from 'vitest';
import { downsample, readPoints, sparklineToSVG } from './sparkline-core.js';
import './war-sparkline.js';
import type { WarSparkline } from './war-sparkline.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarSparkline> = {}) {
  const element = document.createElement('war-sparkline');
  Object.assign(element, props);
  document.body.append(element);
  await element.whenIdle();
  return element;
}

const all = (element: WarSparkline, selector: string) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];
const one = (element: WarSparkline, selector: string) =>
  all(element, selector)[0]!;

describe('war-sparkline', () => {
  test('reads numbers, strings, pairs and objects', () => {
    expect(readPoints('1, 2 3').map((p) => p.y)).toEqual([1, 2, 3]);
    expect(readPoints([[5, 1]])[0]).toMatchObject({ x: 5, y: 1 });
    expect(
      readPoints([{ day: 'Mon', total: 4 }], {
        xField: 'day',
        yField: 'total',
      })[0],
    ).toMatchObject({ x: 0, y: 4, label: 'Mon' });
  });

  test('downsampling keeps the peaks and the ends', () => {
    const data = readPoints(
      Array.from({ length: 1000 }, (_, i) => (i === 500 ? 99 : i % 3)),
    );
    for (const method of ['lttb', 'minmax'] as const) {
      const out = downsample(data, 50, method);
      expect(out.length).toBeLessThanOrEqual(50);
      expect(out.some((p) => p.y === 99)).toBe(true);
      expect(out.at(-1)!.index).toBe(999);
    }
  });

  test('gap, interpolate and zero treat missing values differently', async () => {
    const element = await mount({ data: [1, null, 3, 4] });
    expect(all(element, '[part="line"]')).toHaveLength(2);
    element.nullHandling = 'interpolate';
    await element.whenIdle();
    expect(all(element, '[part="line"]')).toHaveLength(1);
    element.nullHandling = 'zero';
    await element.whenIdle();
    expect(element.shownPoints[1]!.y).toBe(0);
  });

  test('keyboard moves the active point and announces it', async () => {
    const element = await mount({ data: [1, 2, 3], announceDelay: 0 });
    const seen = vi.fn();
    element.addEventListener('war-active-change', seen);
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await element.whenIdle();
    expect(element.activeIndex).toBe(1);
    expect(one(element, '[part="announcer"]').textContent).toBe('2');
    expect(seen).toHaveBeenCalledTimes(2);
  });

  test('summary follows locale and parts', async () => {
    const element = await mount({ data: [1, 5], locale: 'es', summary: true });
    expect(element.getSummary()).toContain('Tendencia al alza');
    element.summaryParts = 'count';
    expect(element.getSummary()).toBe('2 puntos.');
  });

  test('append respects the streaming window and pause', async () => {
    const element = await mount({
      data: [1, 2],
      streaming: true,
      windowSize: 3,
    });
    element.append(3, 4);
    await element.whenIdle();
    expect(element.shownPoints.map((p) => p.y)).toEqual([2, 3, 4]);
    element.paused = true;
    element.append(5);
    await element.whenIdle();
    expect(element.shownPoints.at(-1)!.y).toBe(4);
    element.paused = false;
    await element.whenIdle();
    expect(element.shownPoints.at(-1)!.y).toBe(5);
  });

  test('groups share the active index', async () => {
    const a = await mount({ data: [1, 2, 3], group: 'g' });
    const b = await mount({ data: [3, 2, 1], group: 'g' });
    a.setActive(2);
    expect(b.activeIndex).toBe(2);
  });

  test('empty data reports its cause', async () => {
    const seen = vi.fn();
    document.addEventListener('war-data-error', seen, { once: true });
    const element = await mount({ data: [] });
    expect(one(element, '[part="empty"]').dataset['cause']).toBe('empty');
    expect(seen).toHaveBeenCalled();
  });

  test('themes export and import with validation', async () => {
    const element = await mount({ data: [1] });
    element.style.setProperty('--war-sparkline-stroke-width', '3px');
    const file = element.exportTheme();
    const other = await mount({ data: [1] });
    other.importTheme(JSON.stringify(file));
    expect(other.exportTheme()).toEqual(file);
    expect(() => other.importTheme('{"version":2,"tokens":{}}')).toThrow(
      /version/,
    );
  });

  test('checksum is stable and decorative hides the chart', async () => {
    const a = await mount({ data: [1, 3, 2], testMode: true });
    const b = await mount({ data: [1, 3, 2], testMode: true });
    expect(a.checksum()).toBe(b.checksum());
    a.decorative = true;
    await a.whenIdle();
    expect(one(a, '[part="plot"]').getAttribute('aria-hidden')).toBe('true');
    expect(a.hasAttribute('tabindex')).toBe(false);
  });

  test('static SVG escapes the label', () => {
    expect(sparklineToSVG([1, 2], { label: '<x>' })).not.toContain('"<x>"');
  });
});
