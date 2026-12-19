import type * as Zoom from './features/zoom.js';
import type * as Lightbox from './features/lightbox.js';
import { INTERACTIVE } from './carousel-types.js';
import type { CarouselHost } from './carousel-host.js';
import type { WarCarousel } from './war-carousel.js';

/** Handles onScroll callback for WarCarousel. */
export function onScroll(host: CarouselHost): void {
  if (host.frame && host.moving) {
    // keep animating; detection happens when it settles
  }
  cancelAnimationFrame(host.scrollFrame);
  host.scrollFrame = requestAnimationFrame(() => host.afterScroll());
  host.later('settle', () => host.settle(), 140);
}

/** Handles onKeydown callback for WarCarousel. */
export function onKeydown(host: CarouselHost, event: KeyboardEvent): void {
  if (!host.keyboard || !host.owns(event) || event.defaultPrevented) return;
  const target = event.target as Element | null;
  if (target?.matches?.(INTERACTIVE)) return;
  const rtl = host.rtl && !host.vertical;
  const forward = host.vertical
    ? 'ArrowDown'
    : rtl
      ? 'ArrowLeft'
      : 'ArrowRight';
  const backward = host.vertical
    ? 'ArrowUp'
    : rtl
      ? 'ArrowRight'
      : 'ArrowLeft';
  const page = Math.max(1, Math.floor(host.perView));
  let handled = true;
  switch (event.key) {
    case forward:
      host.next('keyboard');
      break;
    case backward:
      host.prev('keyboard');
      break;
    case 'Home':
      host.goTo(0, 'keyboard');
      break;
    case 'End':
      host.goTo(host.slideTotal - 1, 'keyboard');
      break;
    case 'PageDown':
      host.goTo(host.activeIndex + page, 'keyboard');
      break;
    case 'PageUp':
      host.goTo(host.activeIndex - page, 'keyboard');
      break;
    default:
      handled = false;
  }
  if (handled) event.preventDefault();
}

/** Handles onFocusIn callback for WarCarousel. */
export function onFocusIn(host: CarouselHost, event: FocusEvent): void {
  host.focusedInside = true;
  if (!host.owns(event)) return;
  const slide = host.slides.find((candidate) =>
    candidate.contains(event.target as Node),
  );
  if (!slide) return;
  const index =
    host.slides.indexOf(slide) + (host.virtualize ? host.virtualFrom : 0);
  if (index !== host.activeIndex) {
    host.goTo(index, 'focus');
  }
  host.syncPlay();
}

/** Handles onFocusOut callback for WarCarousel. */
export function onFocusOut(host: CarouselHost, event: FocusEvent): void {
  if (
    !host.contains(event.relatedTarget as Node) &&
    !host.renderRoot.contains(event.relatedTarget as Node)
  ) {
    host.focusedInside = false;
    host.syncPlay();
  }
}

/** Handles onEnter callback for WarCarousel. */
export function onEnter(host: CarouselHost): void {
  if (!host.pauseOnHover) return;
  host.hovering = true;
  host.syncPlay();
}

/** Handles onLeave callback for WarCarousel. */
export function onLeave(host: CarouselHost): void {
  host.hovering = false;
  host.syncPlay();
}

/** Handles onWheel callback for WarCarousel. */
export function onWheel(host: CarouselHost, event: WheelEvent): void {
  if (!host.mousewheel || !host.owns(event)) return;
  const delta = host.vertical
    ? event.deltaY
    : Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : event.shiftKey
        ? event.deltaY
        : 0;
  if (Math.abs(delta) < 4) return;
  const now = host.now();
  event.preventDefault();
  if (now - host.lastWheel < 350) return;
  host.lastWheel = now;
  const forward = host.rtl && !host.vertical ? delta < 0 : delta > 0;
  if (forward) host.next('wheel');
  else host.prev('wheel');
}

/** Handles onPointerDown callback for WarCarousel. */
export function onPointerDown(host: CarouselHost, event: PointerEvent): void {
  const track = host.track;
  if (!track || !host.owns(event)) return;
  host.suppressClick = false;
  host.aim = null;
  if (host.zoomable)
    host.feature<typeof Zoom>('zoom')?.trackPinch(host as unknown as WarCarousel, event);
  if (!host.draggable || event.button !== 0) return;
  if (event.pointerType === 'touch' && !host.layered) return;
  if ((event.target as Element).closest?.(INTERACTIVE)) return;
  if (host.zoom.size > 1) return;
  host.drag = {
    id: event.pointerId,
    x: host.vertical ? event.clientY : event.clientX,
    start: host.layered ? 0 : host.scrollPos(track),
    moved: false,
    samples: [
      {
        t: event.timeStamp,
        p: host.vertical ? event.clientY : event.clientX,
      },
    ],
  };
}

/** Handles onPointerMove callback for WarCarousel. */
export function onPointerMove(host: CarouselHost, event: PointerEvent): void {
  if (host.zoom.has(event.pointerId) && host.zoom.size === 2) {
    host.feature<typeof Zoom>('zoom')?.pinch(host as unknown as WarCarousel, event);
    return;
  }
  const drag = host.drag;
  const track = host.track;
  if (!drag || !track || drag.id !== event.pointerId) return;
  const p = host.vertical ? event.clientY : event.clientX;
  const dx = p - drag.x;
  if (!drag.moved && Math.abs(dx) < 5) return;
  if (!drag.moved) {
    drag.moved = true;
    track.setPointerCapture?.(event.pointerId);
    track.setAttribute('data-dragging', '');
    host.cancelLater('autoplay');
  }
  drag.samples.push({ t: event.timeStamp, p });
  if (drag.samples.length > 6) drag.samples.shift();
  if (host.layered) return;
  const sign = host.vertical || !host.rtl ? 1 : -1;
  const wanted = drag.start - dx * sign;
  const max = host.maxScroll(track);
  const clamped = Math.min(Math.max(0, wanted), Math.max(0, max));
  host.scrollTrack(track, clamped, 'instant');
  const over = wanted - clamped;
  if (host.edgeResistance > 0)
    host.setHostVar('--_over', `${-over * host.edgeResistance * sign}px`);
}

/** Handles onPointerUp callback for WarCarousel. */
export function onPointerUp(host: CarouselHost, event: PointerEvent): void {
  host.zoom.delete(event.pointerId);
  const drag = host.drag;
  const track = host.track;
  if (!drag || !track || drag.id !== event.pointerId) return;
  host.drag = null;
  track.removeAttribute('data-dragging');
  track.releasePointerCapture?.(event.pointerId);
  host.setHostVar('--_over', '0px');
  if (!drag.moved) return;
  host.suppressClick = true;
  const first = drag.samples[0];
  const last = drag.samples.at(-1)!;
  const elapsed = Math.max(1, last.t - (first?.t ?? last.t));
  const velocity =
    ((last.p - (first?.p ?? last.p)) / elapsed) *
    (host.vertical || !host.rtl ? -1 : 1);
  const projected = host.scrollPos(track) + velocity * 180;
  if (host.layered) {
    const moved = last.p - drag.x;
    if (Math.abs(moved) > 40) {
      const forward = host.rtl && !host.vertical ? moved > 0 : moved < 0;
      if (forward) host.next('drag');
      else host.prev('drag');
    }
    return;
  }
  let best = host.activeIndex;
  let distance = Infinity;
  for (const index of host.getSnaps()) {
    const slide =
      host.slides[index - (host.virtualize ? host.virtualFrom : 0)];
    if (!slide) continue;
    const d = Math.abs(host.targetFor(track, slide) - projected);
    if (d < distance) {
      distance = d;
      best = index;
    }
  }
  host.goTo(best, 'drag');
  if (best === host.activeIndex) host.scrollToIndex(best, 'smooth');
}

/** Handles onClick callback for WarCarousel. */
export function onClick(host: CarouselHost, event: MouseEvent): void {
  if (host.suppressClick) {
    event.preventDefault();
    event.stopPropagation();
    host.suppressClick = false;
    return;
  }
  if (!host.owns(event)) return;
  const slide = host.slides.find((candidate) =>
    candidate.contains(event.target as Node),
  );
  if (!slide) return;
  const index =
    host.slides.indexOf(slide) + (host.virtualize ? host.virtualFrom : 0);
  if (host.enableLightbox && (event.target as Element).closest?.('img')) {
    void host.feature<typeof Lightbox>('lightbox')?.openLightbox(host as unknown as WarCarousel, index);
    return;
  }
  if (host.clickSlideToSelect && index !== host.activeIndex) {
    host.goTo(host.centerMode || host.perView === 1 ? index : index, 'click');
  }
}

/** Handles onDblClick callback for WarCarousel. */
export function onDblClick(host: CarouselHost, event: MouseEvent): void {
  if (!host.zoomable || !host.owns(event)) return;
  const slide = (event.target as Element).closest<HTMLElement>(
    '[data-war-slide], .slide',
  );
  if (!slide) return;
  host.feature<typeof Zoom>('zoom')?.setZoom(
    host as unknown as WarCarousel,
    slide,
    slide.hasAttribute('data-war-zoomed') ? 1 : 2.5,
    event,
  );
}

/** Handles onSlotChange callback for WarCarousel. */
export function onSlotChange(host: CarouselHost): void {
  host.requestUpdate();
}

/** Handles onScrub callback for WarCarousel. */
export function onScrub(host: CarouselHost, event: Event): void {
  const track = host.track;
  if (!track || !host.draggableScrollbar) return;
  const value = Number((event.target as HTMLInputElement).value) / 1000;
  const snaps = host.getSnaps();
  const index = snaps[Math.round(value * (snaps.length - 1))] ?? 0;
  host.goTo(index, 'scrollbar');
}
