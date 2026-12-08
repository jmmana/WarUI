import { afterEach, describe, expect, it } from 'vitest';
import './war-range-slider.js';
import {
  binData,
  moveThumb,
  normalizePoints,
  parseRangeValue,
  renderWarRangeSliderSsr,
  type WarRangeSliderRules,
} from './range-slider-model.js';
import type { WarRangeSlider } from './war-range-slider.js';

const rules: WarRangeSliderRules = {
  min: 0,
  max: 100,
  step: 1,
  precision: 0,
  minGap: 10,
  maxSpan: null,
  gapMode: 'block',
  crossing: 'stop',
  pullAlong: false,
  blocked: [],
};

async function mount(
  attributes: Record<string, string> = {},
): Promise<WarRangeSlider> {
  const element = document.createElement('war-range-slider') as WarRangeSlider;
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const thumbs = (element: WarRangeSlider) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>('[role=slider]'),
];

const press = async (
  element: WarRangeSlider,
  index: number,
  key: string,
  init: KeyboardEventInit = {},
) => {
  thumbs(element)[index]!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, ...init }),
  );
  await element.updateComplete;
};

afterEach(() => document.body.replaceChildren());

describe('range slider model', () => {
  it('parses, orders and enforces the gap', () => {
    expect(parseRangeValue('[1,null]')).toEqual([1, null]);
    expect(parseRangeValue('1,')).toEqual(['1', null]);
    expect(normalizePoints([60, 58], rules)).toEqual([58, 68]);
  });

  it('blocks, pushes and swaps at the other thumb', () => {
    expect(moveThumb([20, 40], 0, 80, rules).points).toEqual([30, 40]);
    expect(
      moveThumb([20, 40], 0, 80, { ...rules, crossing: 'push' }).points,
    ).toEqual([80, 90]);
    const swapped = moveThumb([20, 40], 0, 80, {
      ...rules,
      crossing: 'swap',
    });
    expect(swapped.points).toEqual([40, 80]);
    expect(swapped.index).toBe(1);
  });

  it('caps the span, with or without pulling', () => {
    const capped = { ...rules, maxSpan: 30 };
    expect(moveThumb([20, 40], 1, 90, capped).points).toEqual([20, 50]);
    expect(
      moveThumb([20, 40], 1, 90, { ...capped, pullAlong: true }).points,
    ).toEqual([60, 90]);
  });

  it('counts bins and escapes server markup', () => {
    expect(binData([1, 2, 9], 2, 0, 10).counts).toEqual([2, 1]);
    expect(
      renderWarRangeSliderSsr({ label: '<x>', value: [1, 2] }),
    ).not.toContain('<x>');
  });
});

describe('<war-range-slider>', () => {
  it('names both thumbs and moves them with the keyboard', async () => {
    const element = await mount({ label: 'Price', value: '20,80' });
    const values: unknown[] = [];
    element.addEventListener('war-change', (event) =>
      values.push((event as CustomEvent<{ value: unknown }>).detail.value),
    );
    expect(thumbs(element).map((t) => t.getAttribute('aria-label'))).toEqual([
      'Price from',
      'Price to',
    ]);
    await press(element, 0, 'ArrowRight');
    await press(element, 1, 'PageDown');
    expect(values).toEqual([
      [21, 80],
      [21, 70],
    ]);
  });

  it('reports open ends as null and keeps the other modes shaped', async () => {
    const element = await mount({ value: '0,100', 'open-end': '' });
    expect(element.getState().value).toEqual([0, null]);
    element.mode = 'at-least';
    await element.updateComplete;
    expect(element.getState().value[1]).toBeNull();
    expect(thumbs(element)).toHaveLength(1);
  });

  it('undoes, resets and cancels changes', async () => {
    const element = await mount({ value: '20,80', 'default-value': '10,90' });
    element.setRange(30, 40);
    expect(element.getState().raw).toEqual([30, 40]);
    expect(element.undo()).toBe(true);
    expect(element.getState().raw).toEqual([20, 80]);
    element.reset();
    expect(element.getState().raw).toEqual([10, 90]);
    element.addEventListener('war-before-change', (e) => e.preventDefault());
    element.setRange(1, 2);
    expect(element.getState().raw).toEqual([10, 90]);
  });

  it('handles dates, stops and validation', async () => {
    const element = await mount({
      type: 'date',
      min: '2026-01-01',
      max: '2026-12-31',
      value: '2026-02-01,2026-03-01',
    });
    expect(element.getState().value).toEqual(['2026-02-01', '2026-03-01']);
    const stops = await mount();
    stops.stops = ['S', 'M', 'L'];
    stops.value = ['M', 'L'];
    stops.validators = [() => 'no'];
    await stops.updateComplete;
    expect(stops.getState().value).toEqual(['M', 'L']);
    expect(stops.checkValidity()).toBe(false);
  });

  it('refuses input while read only and shows an error state', async () => {
    const element = await mount({ value: '20,80', readonly: '' });
    await press(element, 0, 'ArrowRight');
    expect(element.getState().raw).toEqual([20, 80]);
    element.ticks = 25;
    element.tickFormat = () => {
      throw new Error('boom');
    };
    await element.updateComplete;
    await new Promise((done) => setTimeout(done, 5));
    expect(element.shadowRoot!.textContent).toContain('boom');
  });
});
