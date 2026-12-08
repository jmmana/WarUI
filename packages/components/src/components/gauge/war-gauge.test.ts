import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { WarUITestMode } from '../../base/dev-warn.js';
import { createGaugeController, sectorPath, toRatio } from './gauge-core.js';
import type { WarGauge } from './war-gauge.js';
import './war-gauge.js';

beforeAll(() => {
  WarUITestMode.instantTransitions = true;
});
afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarGauge> = {}) {
  const element = document.createElement('war-gauge');
  Object.assign(element, { value: 40 }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const base = (el: WarGauge) =>
  el.shadowRoot!.querySelector<HTMLElement>('[part~="base"]')!;
const press = (el: WarGauge, key: string) =>
  base(el).dispatchEvent(new KeyboardEvent('keydown', { key }));

describe('war-gauge', () => {
  test('scale and geometry math', () => {
    expect(toRatio(50, { min: 0, max: 200 })).toBe(0.25);
    expect(toRatio(10, { min: 1, max: 100, scale: 'log' })).toBeCloseTo(0.5);
    expect(sectorPath(0, 0, 40, 50, 0, 0)).toBe('');
    expect(sectorPath(0, 0, 40, 50, 0, 90, 4)).toContain('Q');
  });

  test('is a meter with value text and test hooks', async () => {
    const el = await mount({
      label: 'CPU',
      unit: '%',
      ranges: [{ start: 0, end: 100, label: 'ok' }],
    });
    expect(base(el).getAttribute('role')).toBe('meter');
    expect(base(el).getAttribute('aria-valuetext')).toBe('40 %, range ok');
    expect(el.getAttribute('data-war-percent')).toBe('40');
  });

  test('keyboard changes an interactive gauge and fires events', async () => {
    const el = await mount({ interactive: true, step: 5 });
    const seen: string[] = [];
    for (const name of ['war-input', 'war-change'])
      el.addEventListener(name, () => seen.push(name));
    press(el, 'ArrowUp');
    expect(el.value).toBe(45);
    press(el, 'End');
    expect(el.value).toBe(100);
    expect(seen).toContain('war-change');
    el.readOnly = true;
    press(el, 'Home');
    expect(el.value).toBe(100);
  });

  test('range, threshold and overflow events', async () => {
    const el = await mount({
      thresholds: [50],
      ranges: [
        { start: 0, end: 50, label: 'low' },
        { start: 50, end: 100, label: 'high' },
      ],
    });
    const seen: string[] = [];
    for (const name of [
      'war-range-change',
      'war-threshold-crossed',
      'war-out-of-range',
    ])
      el.addEventListener(name, () => seen.push(name));
    el.value = 70;
    await el.updateComplete;
    el.value = 170;
    await el.updateComplete;
    expect(seen).toContain('war-range-change');
    expect(seen).toContain('war-threshold-crossed');
    expect(seen).toContain('war-out-of-range');
  });

  test('methods, smoothing and deadband', async () => {
    const el = await mount({ smoothingFactor: 0.5, minRenderDelta: 2 });
    el.increment(3);
    expect(el.value).toBe(43);
    el.reset();
    expect(el.value).toBe(40);
    expect(el.pushValue(41)).toBe(false);
    expect(el.pushValue(60)).toBe(true);
    expect(el.value).toBe(50);
  });

  test('summary, SVG export and headless controller', async () => {
    const el = await mount({ label: 'Disk' });
    expect(el.getAccessibleSummary()).toBe('Disk. 40 on a scale from 0 to 100');
    expect(el.toSVGString()).toContain('<svg');
    const controller = createGaugeController({ min: 0, max: 270 });
    expect(controller.pointToValue(0, -10)).toBeCloseTo(135);
  });
});
