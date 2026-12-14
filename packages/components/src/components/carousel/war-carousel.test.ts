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

describe('createCarouselDriver', () => {
  it('navigates through arrows and dots and reads state', async () => {
    const { createCarouselDriver } = await import('./carousel-driver.js');
    const carousel = await mount();
    const driver = createCarouselDriver(carousel);
    expect(driver.getTotalSlides()).toBe(4);
    expect(await driver.next()).toBe(1);
    expect(await driver.goTo(3)).toBe(3);
    expect(await driver.prev()).toBe(2);
    carousel.pagination = 'bullets';
    await carousel.updateComplete;
    expect(await driver.clickDot(1)).toBe(0);
    expect(driver.describe()).toBe(
      'activeIndex=0 totalSlides=4 autoplayState=paused dir=ltr',
    );
  });

  it('swipes in both reading directions on a layered carousel', async () => {
    const { createCarouselDriver } = await import('./carousel-driver.js');
    const carousel = await mount();
    carousel.effect = 'fade';
    await carousel.updateComplete;
    const driver = createCarouselDriver(carousel);
    expect(await driver.swipeNext()).toBe(1);
    expect(await driver.swipePrev()).toBe(0);
    carousel.style.direction = 'rtl';
    await carousel.updateComplete;
    expect(await driver.swipeNext()).toBe(1);
    expect(driver.describe()).toContain('dir=rtl');
  });

  it('toggles autoplay and reports inert slides with a readable failure', async () => {
    const { createCarouselDriver } = await import('./carousel-driver.js');
    const carousel = await mount();
    carousel.autoplay = true;
    carousel.effect = 'fade';
    await carousel.updateComplete;
    carousel.goTo(0);
    await carousel.updateComplete;
    const driver = createCarouselDriver(carousel);
    expect(driver.isPlaying()).toBe(true);
    expect(await driver.togglePlay()).toBe(false);
    expect(driver.isSlideInert(0)).toBe(false);
    expect(driver.isSlideInert(3)).toBe(true);
    expect(driver.visibleSlides()).toContain(0);
    await expect(driver.clickDot(9)).rejects.toThrow(
      /activeIndex=0 totalSlides=4/,
    );
    carousel.remove();
  });
});
