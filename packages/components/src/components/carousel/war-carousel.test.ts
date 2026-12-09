import { afterEach, describe, expect, it } from 'vitest';
import './war-carousel.js';
import {
  createCarouselController,
  localized,
  resolveLayout,
  slideSize,
  snapIndexes,
} from './carousel-model.js';
import type { WarCarousel } from './war-carousel.js';

async function mount(): Promise<WarCarousel> {
  const element = document.createElement('war-carousel');
  element.label = 'Photos';
  for (let i = 0; i < 4; i++) {
    const slide = document.createElement('div');
    slide.textContent = `Slide ${i + 1}`;
    element.append(slide);
  }
  document.body.append(element);
  await element.updateComplete;
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('carousel model', () => {
  it('sizes slides and snap points', () => {
    expect(slideSize(100, 2, 10)).toBe(45);
    expect(snapIndexes(7, 3, 2, 'trimSnaps')).toEqual([0, 2, 4]);
    expect(snapIndexes(7, 3, 2, 'keepSnaps')).toEqual([0, 2, 4, 6]);
    expect(
      resolveLayout(
        { slidesPerView: 1, gap: 0, rows: 1, slidesPerGroup: 1 },
        { '500': { slidesPerView: 3 } },
        600,
      ).slidesPerView,
    ).toBe(3);
    expect(localized({ en: 'Hi', es: 'Hola' }, 'es-CO')).toBe('Hola');
  });

  it('wraps around only when looping', () => {
    const finite = createCarouselController({ count: 3 });
    expect(finite.prev()).toBe(false);
    const loop = createCarouselController({ count: 3, loop: true });
    loop.prev();
    expect(loop.state.index).toBe(2);
  });
});

describe('war-carousel', () => {
  it('labels slides, moves and reports the cause', async () => {
    const carousel = await mount();
    expect(carousel.slides[1]!.getAttribute('aria-label')).toBe('2 of 4');
    const causes: string[] = [];
    carousel.addEventListener('war-slide-change', (event) =>
      causes.push((event as CustomEvent<{ cause: string }>).detail.cause),
    );
    expect(carousel.next('button')).toBe(true);
    expect(carousel.activeIndex).toBe(1);
    carousel.activeIndex = 3;
    await carousel.updateComplete;
    expect(carousel.next()).toBe(false);
    expect(causes).toEqual(['button', 'api']);
  });

  it('reports accessibility problems and stops autoplay on pause', async () => {
    const carousel = await mount();
    carousel.label = '';
    carousel.autoplay = true;
    await carousel.updateComplete;
    expect(carousel.audit().map((issue) => issue.type)).toEqual([
      'missing-label',
      'fast-autoplay',
    ]);
    expect(carousel.playing).toBe(true);
    carousel.pause();
    expect(carousel.playing).toBe(false);
    carousel.remove();
    expect(carousel.pendingTimers).toBe(0);
  });
});
