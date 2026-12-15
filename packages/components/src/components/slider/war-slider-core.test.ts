import { describe, expect, it } from 'vitest';
import './war-slider.js';
import type { WarSlider } from './war-slider.js';

describe('war-slider core (no features loaded)', () => {
  it('renders the core slider without loading optional features', async () => {
    const el = document.createElement('war-slider') as WarSlider;
    el.value = 40;
    document.body.appendChild(el);
    await el.updateComplete;

    const feat = (name: string) =>
      (el as unknown as { feature(n: string): unknown }).feature(name);
    for (const name of [
      'speed',
      'rating',
      'zoom',
      'presets',
      'keyboardAlternatives',
    ])
      expect(feat(name)).toBeUndefined();

    const thumb = el.shadowRoot?.querySelector('[role="slider"]');
    expect(thumb).not.toBeNull();
    expect(thumb?.getAttribute('aria-valuenow')).toBe('40');
    expect(el.shadowRoot?.querySelector('[part~="presets"]')).toBeNull();

    el.remove();
  });
});
