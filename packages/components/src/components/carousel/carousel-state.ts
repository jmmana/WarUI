import { cleanPerView, createCarouselController, localized, nearestSnap, resolveLayout, snapIndexes, type WarCarouselController, type WarCarouselLayout } from './carousel-model.js';
import { type WarCarouselState, type WarCarouselIssue, lightSheets, lightCss } from './carousel-types.js';
import type { CarouselHost } from './carousel-host.js';
import type { WarCarousel } from './war-carousel.js';

/** Computes track for WarCarousel. */
export function track(host: CarouselHost): HTMLElement | null {
  return host.renderRoot?.querySelector<HTMLElement>('.track') ?? null;
}

/** Computes vertical for WarCarousel. */
export function vertical(host: CarouselHost): boolean {
  return host.orientation === 'vertical';
}

/** Computes rtl for WarCarousel. */
export function rtl(host: CarouselHost): boolean {
  return host.direction === 'rtl';
}

/** Computes layered for WarCarousel. */
export function layered(host: CarouselHost): boolean {
  return host.effect === 'fade' || host.effect === 'cards-stack';
}

/** Computes layout for WarCarousel. */
export function layout(host: CarouselHost): WarCarouselLayout {
  return resolveLayout(
    {
      slidesPerView: cleanPerView(host.slidesPerView),
      gap: Math.max(0, host.gap),
      rows: Math.max(1, Math.floor(host.rows) || 1),
      slidesPerGroup: Math.max(1, Math.floor(host.slidesPerGroup) || 1),
    },
    host.breakpoints,
    host.hostWidth || host.clientWidth,
  );
}

/** Computes perView for WarCarousel. */
export function perView(host: CarouselHost): number {
  const view = host.layout.slidesPerView;
  return view === 'auto' ? 1 : view;
}

/** Computes slides for WarCarousel. */
export function slides(host: CarouselHost): HTMLElement[] {
  const own = host.items.length
    ? Array.from(
        host.renderRoot?.querySelectorAll<HTMLElement>('.slide') ?? [],
      )
    : Array.from(host.children).filter(
        (child): child is HTMLElement =>
          child instanceof HTMLElement && !child.hasAttribute('slot'),
      );
  return own;
}

/** Computes slideTotal for WarCarousel. */
export function slideTotal(host: CarouselHost): number {
  return host.items.length || host.slides.length;
}

/** Executes getSnaps for WarCarousel. */
export function getSnaps(host: CarouselHost): number[] {
  const layout = host.layout;
  const per = layout.slidesPerView === 'auto' ? 1 : layout.slidesPerView;
  return snapIndexes(
    host.slideTotal,
    host.centerMode ? 1 : per,
    layout.slidesPerGroup,
    host.centerMode ? 'keepSnaps' : host.containScroll,
  );
}

/** Computes playing for WarCarousel. */
export function playing(host: CarouselHost): boolean {
  if (!host.autoplay || host.slideTotal < 2 || host.userChoice === 'pause')
    return false;
  if (host.reducedMotion && host.userChoice !== 'play') return false;
  return !(
    host.hovering ||
    host.focusedInside ||
    host.offscreen ||
    host.hiddenTab
  );
}

/** Computes reducedMotion for WarCarousel. */
export function reducedMotion(host: CarouselHost): boolean {
  if (host.motion === 'reduce') return true;
  if (host.motion === 'full') return false;
  return Boolean(
    host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches,
  );
}

/** Executes getState for WarCarousel. */
export function getState(host: CarouselHost): WarCarouselState {
  const snaps = host.getSnaps();
  const page = nearestSnap(snaps, host.activeIndex);
  const loop = host.loop;
  return {
    index: host.activeIndex,
    count: host.slideTotal,
    page,
    pages: snaps.length,
    playing: host.playing,
    moving: host.moving,
    progress: snaps.length > 1 ? page / (snaps.length - 1) : 0,
    canPrev: loop ? host.slideTotal > 1 : page > 0,
    canNext: loop ? host.slideTotal > 1 : page < snaps.length - 1,
  };
}

/** Executes createController for WarCarousel. */
export function createController(host: CarouselHost): WarCarouselController {
  const layout = host.layout;
  return createCarouselController({
    count: host.slideTotal,
    slidesPerView: host.perView,
    slidesPerGroup: layout.slidesPerGroup,
    loop: host.loop,
    index: host.activeIndex,
    containScroll: host.containScroll,
  });
}

/** Executes asText for WarCarousel. */
export function asText(host: CarouselHost): string[] {
  return host.slides.map((slide, i) => {
    const item = host.items[i];
    const text =
      (item && (localized(item.caption, host.language) || item.alt)) ||
      slide.querySelector('img')?.getAttribute('alt') ||
      slide.textContent?.trim() ||
      '';
    return `${host.text('carouselAnnounce', { index: i + 1, count: host.slideTotal })}: ${text}`;
  });
}

/** Executes resolveText for WarCarousel. */
export function resolveText(host: CarouselHost, value: string | Record<string, string> | undefined): string {
  return localized(value, host.language);
}

/** Executes audit for WarCarousel. */
export function audit(host: CarouselHost): WarCarouselIssue[] {
  const issues: WarCarouselIssue[] = [];
  if (!host.slideTotal)
    issues.push({ type: 'empty', message: 'The carousel has no slides.' });
  if (!host.label && !host.labelledby)
    issues.push({
      type: 'missing-label',
      message: 'Set label or labelledby so the carousel has a name.',
    });
  host.slides.forEach((slide, index) => {
    for (const img of slide.querySelectorAll('img'))
      if (!img.hasAttribute('alt'))
        issues.push({
          type: 'missing-alt',
          index,
          message: `Slide ${index + 1} has a picture without alt text.`,
        });
  });
  if (host.autoplay && host.autoplayDelay < 5000)
    issues.push({
      type: 'fast-autoplay',
      message: 'Autoplay moves faster than every 5 seconds.',
    });
  return issues;
}

/** Executes now for WarCarousel. */
export function now(host: CarouselHost): number {
  return host.clock ? host.clock() : Date.now();
}

/** Executes shareLightStyles for WarCarousel. */
export function shareLightStyles(host: CarouselHost): void {
  const root = host.getRootNode();
  if (!('adoptedStyleSheets' in root) || lightSheets.has(root)) return;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(lightCss);
    const target = root as Document | ShadowRoot;
    target.adoptedStyleSheets = [...target.adoptedStyleSheets, sheet];
    lightSheets.set(root, sheet);
  } catch {
    // The slides just keep their own styling.
  }
}
