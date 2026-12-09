/** Test driver for WarCarousel: acts through the public API and the shadow DOM, reads state by role and label. */
import type { WarCarousel } from './war-carousel.js';

export interface WarCarouselDriver {
  next(): Promise<number>;
  prev(): Promise<number>;
  goTo(index: number): Promise<number>;
  /** Click the pagination bullet for a 1-based page. */
  clickDot(page: number): Promise<number>;
  /** Drag the viewport against the reading direction (towards the next slide). */
  swipeNext(): Promise<number>;
  swipePrev(): Promise<number>;
  togglePlay(): Promise<boolean>;
  getActiveIndex(): number;
  getTotalSlides(): number;
  isPlaying(): boolean;
  /** True when slide `index` is hidden from focus and assistive technology. */
  isSlideInert(index: number): boolean;
  /** Indexes of the slides that are not inert. */
  visibleSlides(): number[];
  describe(): string;
}

export function createCarouselDriver(carousel: WarCarousel): WarCarouselDriver {
  const direction = (): 'ltr' | 'rtl' =>
    carousel.ownerDocument.defaultView?.getComputedStyle(carousel).direction ===
    'rtl'
      ? 'rtl'
      : 'ltr';
  const describe = () =>
    `activeIndex=${carousel.activeIndex} totalSlides=${carousel.slideTotal} autoplayState=${carousel.playing ? 'playing' : 'paused'} dir=${direction()}`;
  const settle = async () => {
    await carousel.updateComplete;
    return carousel.activeIndex;
  };
  const control = (selector: string, what: string): HTMLElement => {
    const found = carousel.shadowRoot?.querySelector<HTMLElement>(selector);
    if (!found) throw new Error(`No ${what} in the carousel (${describe()})`);
    return found;
  };
  const swipe = async (towardsNext: boolean) => {
    const root = control('[part~="root"]', 'root');
    const vertical = carousel.orientation === 'vertical';
    // The finger moves against the reading direction to reach the next slide.
    const forwardSign = vertical ? -1 : direction() === 'rtl' ? 1 : -1;
    const sign = towardsNext ? forwardSign : -forwardSign;
    const at = (x: number, t: number, type: string) => {
      const event = new PointerEvent(type, {
        bubbles: true,
        composed: true,
        pointerId: 1,
        pointerType: 'mouse',
        isPrimary: true,
        button: 0,
        buttons: type === 'pointerup' ? 0 : 1,
        clientX: vertical ? 10 : 10 + x,
        clientY: vertical ? 10 + x : 10,
      });
      Object.defineProperty(event, 'timeStamp', { value: t });
      return event;
    };
    root.dispatchEvent(at(0, 0, 'pointerdown'));
    for (const [x, t] of [
      [20, 20],
      [60, 40],
      [120, 60],
    ] as const)
      root.dispatchEvent(at(sign * x, t, 'pointermove'));
    root.dispatchEvent(at(sign * 120, 70, 'pointerup'));
    // Scroll snapping settles over a few frames.
    await new Promise((resolve) => setTimeout(resolve, 50));
    return settle();
  };
  return {
    async next() {
      carousel.next('button');
      return settle();
    },
    async prev() {
      carousel.prev('button');
      return settle();
    },
    async goTo(index) {
      carousel.goTo(index);
      return settle();
    },
    async clickDot(page) {
      const bullets = [
        ...(carousel.shadowRoot?.querySelectorAll<HTMLElement>(
          '[part~="bullet"]',
        ) ?? []),
      ];
      const bullet = bullets[page - 1];
      if (!bullet)
        throw new Error(
          `No pagination bullet ${page} of ${bullets.length} (${describe()})`,
        );
      bullet.click();
      return settle();
    },
    swipeNext: () => swipe(true),
    swipePrev: () => swipe(false),
    async togglePlay() {
      const button = control('[part~="play"]', 'play/pause button');
      button.click();
      await carousel.updateComplete;
      return carousel.playing;
    },
    getActiveIndex: () => carousel.activeIndex,
    getTotalSlides: () => carousel.slideTotal,
    isPlaying: () => carousel.playing,
    isSlideInert(index) {
      const slide = carousel.slides[index];
      if (!slide) throw new Error(`No slide ${index} (${describe()})`);
      return slide.hasAttribute('inert');
    },
    visibleSlides: () =>
      carousel.slides.flatMap((slide, index) =>
        slide.hasAttribute('inert') ? [] : [index],
      ),
    describe,
  };
}
