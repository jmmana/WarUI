import { afterEach, describe, expect, it } from 'vitest';
import {
  makeCarousel,
  pointerAt,
  rootOf,
  settleCarousel,
} from './__fixtures__/carousel-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('war-carousel zoom', () => {
  it('zooms with a two finger pinch', async () => {
    const el = await makeCarousel({ zoomable: true });
    await settleCarousel(el);
    const root = rootOf(el);
    root.dispatchEvent(pointerAt('pointerdown', 100, 1, 'touch'));
    root.dispatchEvent(pointerAt('pointerdown', 200, 2, 'touch'));
    root.dispatchEvent(pointerAt('pointermove', 400, 2, 'touch'));
    root.dispatchEvent(pointerAt('pointerup', 400, 2, 'touch'));
    expect(el.slides[0]!.style.getPropertyValue('--war-zoom')).not.toBe('');
  });
});
