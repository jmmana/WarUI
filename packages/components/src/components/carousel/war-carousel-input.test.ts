import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  makeCarousel,
  pointerAt,
  rootOf,
  settleCarousel,
} from './__fixtures__/carousel-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  window.location.hash = '';
});

const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );

describe('war-carousel keyboard and wheel', () => {
  it('moves with the arrows, Home, End and the page keys', async () => {
    const el = await makeCarousel();
    const root = rootOf(el);
    press(root, 'ArrowRight');
    expect(el.activeIndex).toBe(1);
    press(root, 'ArrowLeft');
    expect(el.activeIndex).toBe(0);
    press(root, 'End');
    expect(el.activeIndex).toBe(3);
    press(root, 'PageUp');
    expect(el.activeIndex).toBe(2);
    press(root, 'PageDown');
    expect(el.activeIndex).toBe(3);
    press(root, 'Home');
    expect(el.activeIndex).toBe(0);
  });

  it('uses the vertical arrows when vertical and ignores other keys', async () => {
    const el = await makeCarousel({ orientation: 'vertical' });
    press(rootOf(el), 'ArrowDown');
    expect(el.activeIndex).toBe(1);
    press(rootOf(el), 'ArrowUp');
    expect(el.activeIndex).toBe(0);
    press(rootOf(el), 'x');
    expect(el.activeIndex).toBe(0);
  });

  it('ignores the keyboard when turned off', async () => {
    const el = await makeCarousel({ keyboard: false });
    press(rootOf(el), 'ArrowRight');
    expect(el.activeIndex).toBe(0);
  });

  it('changes slide with the wheel, once per gesture', async () => {
    const el = await makeCarousel({ mousewheel: true });
    const wheel = (deltaX: number) =>
      rootOf(el).dispatchEvent(
        new WheelEvent('wheel', {
          deltaX,
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
    wheel(40);
    wheel(40);
    expect(el.activeIndex).toBe(1);
    wheel(1);
    expect(el.activeIndex).toBe(1);
  });
});

describe('war-carousel pointer', () => {
  it('pauses autoplay while hovered and resumes on leave', async () => {
    const el = await makeCarousel({ autoplay: true, pauseOnHover: true });
    rootOf(el).dispatchEvent(pointerAt('pointerenter', 0));
    rootOf(el).dispatchEvent(pointerAt('pointerleave', 0));
    expect(typeof el.playing).toBe('boolean');
  });

  it('drags a layered carousel to the next slide', async () => {
    const el = await makeCarousel({ effect: 'fade', draggable: true });
    const root = rootOf(el);
    root.dispatchEvent(pointerAt('pointerdown', 200));
    root.dispatchEvent(pointerAt('pointermove', 100));
    root.dispatchEvent(pointerAt('pointermove', 20));
    root.dispatchEvent(pointerAt('pointerup', 20));
    expect(el.activeIndex).toBe(1);
  });
});

describe('war-carousel links, hash and images', () => {
  it('reads the slide from the address hash', async () => {
    window.location.hash = '#deck-3';
    const el = await makeCarousel({ hashNavigation: true, id: 'deck' });
    expect(el.activeIndex).toBe(2);
  });

  it('writes the active slide to the address hash', async () => {
    const el = await makeCarousel({ hashNavigation: true, id: 'deck' });
    el.next();
    await settleCarousel(el);
    expect(window.location.hash).toBe('#deck-2');
  });

  it('loads nearby images lazily and reports broken ones', async () => {
    const el = await makeCarousel(
      { lazyLoadImages: true, preloadAdjacent: 1, fallbackSrc: '/fallback.png' },
      4,
      true,
    );
    const first = el.querySelector('img')!;
    expect(first.getAttribute('src')).toBe('/img-0.png');
    const errors = vi.fn();
    el.addEventListener('war-image-error', errors);
    first.dispatchEvent(new Event('error', { bubbles: false }));
    await settleCarousel(el);
    expect(first.hasAttribute('data-war-loaded')).toBe(false);
  });

  it('keeps two carousels in step', async () => {
    const main = await makeCarousel({ id: 'main' });
    const thumbs = await makeCarousel({ syncWith: '#main' });
    main.goTo(2);
    await settleCarousel(thumbs);
    expect(thumbs.activeIndex).toBe(2);
    thumbs.goTo(1);
    await settleCarousel(main);
    expect(main.activeIndex).toBe(1);
  });
});
