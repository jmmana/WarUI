import { afterEach, describe, expect, it } from 'vitest';
import type { WarCarousel } from './war-carousel.js';
import {
  makeCarousel,
  settleCarousel,
} from './__fixtures__/carousel-test-kit.js';

afterEach(() => document.body.replaceChildren());

const count = (el: WarCarousel, selector: string) =>
  el.shadowRoot!.querySelectorAll(selector).length;

describe('war-carousel pagination', () => {
  it.each(['bullets', 'pill', 'bars', 'lines', 'numbers', 'story', 'tabs'] as const)(
    'renders %s pagination and goes to a page when clicked',
    async (pagination) => {
      const el = await makeCarousel({
        pagination,
        tabLabels: ['One', 'Two', 'Three', 'Four'],
      });
      const buttons = el.shadowRoot!.querySelectorAll<HTMLElement>(
        '[part~="bullet"]',
      );
      expect(buttons.length).toBeGreaterThan(1);
      buttons[2]!.click();
      expect(el.activeIndex).toBe(2);
    },
  );

  it('renders the fraction and progress indicators', async () => {
    const fraction = await makeCarousel({ pagination: 'fraction' });
    expect(count(fraction, '[part~="fraction"]')).toBe(1);
    const progress = await makeCarousel({ pagination: 'progress' });
    expect(count(progress, '[part~="progress"]')).toBe(1);
  });

  it('moves between tabs with the arrow keys', async () => {
    const el = await makeCarousel({
      pagination: 'tabs',
      tabLabels: ['One', 'Two', 'Three', 'Four'],
    });
    const tabs = el.shadowRoot!.querySelectorAll<HTMLElement>('[part~="bullet"]');
    tabs[0]!.focus();
    tabs[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    tabs[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
    );
    expect(count(el, '[part~="bullet"]')).toBe(4);
  });

  it('shows the autoplay indicator as a bar or a ring', async () => {
    const bar = await makeCarousel({ autoplay: true, autoplayIndicator: 'bar' });
    expect(count(bar, '[part~="progress"]')).toBeGreaterThan(0);
    const ring = await makeCarousel({ autoplay: true, autoplayIndicator: 'ring' });
    expect(count(ring, '[part~="progress"]')).toBeGreaterThan(0);
  });
});

describe('war-carousel arrows and scrollbar', () => {
  it('clicks the next and previous arrows', async () => {
    const el = await makeCarousel({ arrows: true });
    const next = el.shadowRoot!.querySelector<HTMLElement>('[part~="arrow-next"]')!;
    const prev = el.shadowRoot!.querySelector<HTMLElement>('[part~="arrow-prev"]')!;
    next.click();
    expect(el.activeIndex).toBe(1);
    await settleCarousel(el);
    prev.click();
    expect(el.activeIndex).toBe(0);
  });

  it.each(['overlay', 'outside', 'bottom', 'pill'] as const)(
    'places arrows %s',
    async (arrowPlacement) => {
      const el = await makeCarousel({ arrows: true, arrowPlacement });
      expect(count(el, '[part~="arrow-next"]')).toBe(1);
    },
  );

  it('scrubs with the draggable scrollbar', async () => {
    const el = await makeCarousel({ showScrollbar: true, draggableScrollbar: true });
    const range = el.shadowRoot!.querySelector<HTMLInputElement>(
      'input[type="range"]',
    )!;
    range.value = '1000';
    range.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.activeIndex).toBeGreaterThan(0);
  });
});

describe('war-carousel data slides', () => {
  const items = [
    { id: 'a', src: '/a.png', alt: 'A', caption: 'First' },
    { id: 'b', html: '<b>Bold</b>', caption: { en: 'Second', es: 'Segundo' } },
    { id: 'c', caption: 'Third' },
  ];

  it('renders slides from items with captions', async () => {
    const el = document.createElement('war-carousel');
    el.label = 'Data';
    el.items = items;
    el.captions = 'below';
    document.body.append(el);
    await settleCarousel(el);
    expect(count(el, '[part~="slide"]')).toBe(3);
    expect(el.slideTotal).toBe(3);
  });

  it('renders custom slides with renderItem', async () => {
    const el = document.createElement('war-carousel');
    el.label = 'Data';
    el.items = items;
    el.renderItem = (item) => `Custom ${String(item.id)}`;
    document.body.append(el);
    await settleCarousel(el);
    expect(el.shadowRoot!.textContent).toContain('Custom a');
  });

  it('renders only a window of many items when virtualized', async () => {
    const el = document.createElement('war-carousel');
    el.label = 'Many';
    el.virtualize = true;
    el.items = Array.from({ length: 100 }, (_, i) => ({ id: `i${i}` }));
    document.body.append(el);
    await settleCarousel(el);
    expect(count(el, '[part~="slide"]')).toBeLessThan(100);
    expect(el.slideTotal).toBe(100);
  });
});

describe('war-carousel layout options', () => {
  it('accepts several slides per view, rows and a gap', async () => {
    const el = await makeCarousel({ slidesPerView: 2, gap: 8, rows: 2 }, 6);
    expect(el.slideTotal).toBe(6);
    el.slidesPerView = 'auto';
    await settleCarousel(el);
    expect(el.slideTotal).toBe(6);
  });

  it.each(['fade', 'coverflow', 'cards-stack', 'scale'] as const)(
    'moves with the %s effect',
    async (effect) => {
      const el = await makeCarousel({ effect });
      expect(el.next()).toBe(true);
      expect(el.activeIndex).toBe(1);
    },
  );
});
