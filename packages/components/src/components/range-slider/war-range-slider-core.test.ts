import { describe, expect, it } from 'vitest';
import './war-range-slider.js';
import type { WarRangeSlider } from './war-range-slider.js';

describe('war-range-slider core (no features loaded)', () => {
  it('renders the core range slider without loading optional features', async () => {
    const el = document.createElement('war-range-slider') as WarRangeSlider;
    el.value = [20, 80];
    document.body.appendChild(el);
    await el.updateComplete;

    const feat = (name: string) =>
      (el as unknown as { feature(n: string): unknown }).feature(name);
    expect(feat('histogram')).toBeUndefined();
    expect(feat('ticks')).toBeUndefined();
    expect(feat('tools')).toBeUndefined();

    const thumbs = el.shadowRoot?.querySelectorAll('[part~="thumb"]');
    expect(thumbs?.length).toBe(2);

    el.remove();
  });
});
