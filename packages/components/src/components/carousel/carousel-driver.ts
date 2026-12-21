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

/** Reads the computed writing direction of the carousel. */
function getDirection(carousel: WarCarousel): 'ltr' | 'rtl' {
  return carousel.ownerDocument.defaultView?.getComputedStyle(carousel).direction === 'rtl'
    ? 'rtl'
    : 'ltr';
}

/** Describes the carousel state for assertion messages. */
function getCarouselDescription(carousel: WarCarousel): string {
  return `activeIndex=${carousel.activeIndex} totalSlides=${carousel.slideTotal} autoplayState=${carousel.playing ? 'playing' : 'paused'} dir=${getDirection(carousel)}`;
}

/** Waits for the render to finish and returns the active index. */
async function resolveSettledIndex(carousel: WarCarousel): Promise<number> {
  await carousel.updateComplete;
  return carousel.activeIndex;
}

/** Finds a control in the shadow root or throws with the carousel state. */
function getControl(carousel: WarCarousel, selector: string, what: string): HTMLElement {
  const found = carousel.shadowRoot?.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`No ${what} in the carousel (${getCarouselDescription(carousel)})`);
  return found;
}

/** Builds one synthetic pointer event at offset `x` along the swipe axis. */
function createSwipeEvent(vertical: boolean, x: number, time: number, type: string): PointerEvent {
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
  Object.defineProperty(event, 'timeStamp', { value: time });
  return event;
}

/** Drags the viewport towards the next or previous slide and waits for scroll snapping to settle. */
async function handleSwipe(carousel: WarCarousel, towardsNext: boolean): Promise<number> {
  const root = getControl(carousel, '[part~="root"]', 'root');
  const vertical = carousel.orientation === 'vertical';
  // The finger moves against the reading direction to reach the next slide.
  const forwardSign = vertical ? -1 : getDirection(carousel) === 'rtl' ? 1 : -1;
  const sign = towardsNext ? forwardSign : -forwardSign;
  root.dispatchEvent(createSwipeEvent(vertical, 0, 0, 'pointerdown'));
  for (const [x, t] of [
    [20, 20],
    [60, 40],
    [120, 60],
  ] as const)
    root.dispatchEvent(createSwipeEvent(vertical, sign * x, t, 'pointermove'));
  root.dispatchEvent(createSwipeEvent(vertical, sign * 120, 70, 'pointerup'));
  // Scroll snapping settles over a few frames.
  await new Promise((resolve) => setTimeout(resolve, 50));
  return resolveSettledIndex(carousel);
}

/** Clicks the pagination bullet for a 1-based page. */
async function handleBulletClick(carousel: WarCarousel, page: number): Promise<number> {
  const bullets = [
    ...(carousel.shadowRoot?.querySelectorAll<HTMLElement>('[part~="bullet"]') ?? []),
  ];
  const bullet = bullets[page - 1];
  if (!bullet)
    throw new Error(
      `No pagination bullet ${page} of ${bullets.length} (${getCarouselDescription(carousel)})`,
    );
  bullet.click();
  return resolveSettledIndex(carousel);
}

/** Creates the test driver that acts on a carousel through its public API and shadow DOM. */
export function createCarouselDriver(carousel: WarCarousel): WarCarouselDriver {
  const describe = () => getCarouselDescription(carousel);
  const settle = () => resolveSettledIndex(carousel);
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
    clickDot: (page) => handleBulletClick(carousel, page),
    swipeNext: () => handleSwipe(carousel, true),
    swipePrev: () => handleSwipe(carousel, false),
    async togglePlay() {
      getControl(carousel, '[part~="play"]', 'play/pause button').click();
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
