import { easingFunction } from './carousel-model.js';
import type { CarouselHost } from './carousel-host.js';
import type { WarCarousel } from './war-carousel.js';

/** Executes setHostVar for WarCarousel. */
export function setHostVar(host: CarouselHost, name: string, value: string): void {
  if (host.style.getPropertyValue(name) !== value)
    host.style.setProperty(name, value);
}

/** Executes scrollPos for WarCarousel. */
export function scrollPos(host: CarouselHost, track: HTMLElement): number {
  return host.vertical
    ? track.scrollTop
    : host.rtl
      ? -track.scrollLeft
      : track.scrollLeft;
}

/** Executes maxScroll for WarCarousel. */
export function maxScroll(host: CarouselHost, track: HTMLElement): number {
  return host.vertical
    ? track.scrollHeight - track.clientHeight
    : track.scrollWidth - track.clientWidth;
}

/** Executes client for WarCarousel. */
export function client(host: CarouselHost, track: HTMLElement): number {
  return host.vertical ? track.clientHeight : track.clientWidth;
}

/** Executes padding for WarCarousel. */
export function padding(host: CarouselHost): { start: number; end: number } {
  if (host.centerMode) {
    const track = host.track;
    const edge = Number.parseFloat(host.style.getPropertyValue('--_pad-s'));
    return {
      start: Number.isFinite(edge) ? edge : 0,
      end: edge || 0,
      ...(track ? {} : {}),
    };
  }
  return { start: host.paddingStart, end: host.paddingEnd };
}

/** Executes targetFor for WarCarousel. */
export function targetFor(host: CarouselHost, track: HTMLElement, slide: HTMLElement): number {
  const tr = track.getBoundingClientRect();
  const sr = slide.getBoundingClientRect();
  const start = host.vertical
    ? sr.top - tr.top
    : host.rtl
      ? tr.right - sr.right
      : sr.left - tr.left;
  const size = host.vertical ? sr.height : sr.width;
  const here = start + host.scrollPos(track);
  const view = host.client(track);
  const pad = host.padding();
  const align = host.centerMode ? 'center' : host.align;
  const wanted =
    align === 'center'
      ? here - (view - size) / 2
      : align === 'end'
        ? here + size - view + pad.end
        : here - pad.start;
  return Math.min(Math.max(0, wanted), Math.max(0, host.maxScroll(track)));
}

/** Executes scrollToIndex for WarCarousel. */
export function scrollToIndex(host: CarouselHost, index: number, behavior: 'smooth' | 'instant'): void {
  const track = host.track;
  const slide = host.slides[index];
  if (!track || !slide || host.layered) return;
  const target = host.targetFor(track, slide);
  host.scrollTrack(track, target, behavior);
}

/** Executes scrollTrack for WarCarousel. */
export function scrollTrack(host: CarouselHost, track: HTMLElement, logical: number, behavior: 'smooth' | 'instant',): void {
  const left = host.vertical ? 0 : host.rtl ? -logical : logical;
  const top = host.vertical ? logical : 0;
  const smooth = behavior === 'smooth' && !host.reducedMotion;
  host.aim = smooth ? logical : null;
  const ease = easingFunction(host.easing, host.springConfig);
  if (smooth && ease) {
    host.animateScroll(track, logical, ease);
    return;
  }
  host.moving = smooth;
  host.markMoving(track);
  track.scrollTo({ left, top, behavior: smooth ? 'smooth' : 'instant' });
  if (!smooth) host.moving = false;
  host.markMoving(track);
}

/** Executes markMoving for WarCarousel. */
export function markMoving(host: CarouselHost, track: HTMLElement): void {
  if (host.moving) track.setAttribute('data-moving', '');
  else track.removeAttribute('data-moving');
  host.setAttribute('data-war-state', host.moving ? 'moving' : 'idle');
}

/** Executes animateScroll for WarCarousel. */
export function animateScroll(host: CarouselHost, track: HTMLElement, target: number, ease: (t: number) => number,): void {
  cancelAnimationFrame(host.frame);
  const from = host.scrollPos(track);
  const started = performance.now();
  const duration = 500;
  host.moving = true;
  host.markMoving(track);
  const step = (time: number) => {
    const t = Math.min(1, (time - started) / duration);
    const value = from + (target - from) * ease(t);
    track.scrollTo({
      left: host.vertical ? 0 : host.rtl ? -value : value,
      top: host.vertical ? value : 0,
      behavior: 'instant',
    });
    if (t < 1) host.frame = requestAnimationFrame(step);
    else {
      host.moving = false;
      host.markMoving(track);
    }
  };
  host.frame = requestAnimationFrame(step);
}

/** Executes afterScroll for WarCarousel. */
export function afterScroll(host: CarouselHost): void {
  const track = host.track;
  if (!track) return;
  host.updateDepth(track);
  const max = host.maxScroll(track);
  const pos = host.scrollPos(track);
  host.setHostVar(
    '--_fs',
    pos > 2 ? 'var(--war-carousel-fade, 3rem)' : '0px',
  );
  host.setHostVar(
    '--_fe',
    pos < max - 2 ? 'var(--war-carousel-fade, 3rem)' : '0px',
  );
  const progress = max > 0 ? Math.min(1, Math.max(0, pos / max)) : 0;
  host.setHostVar('--_progress', String(progress));
  host.send('scroll', { progress, position: pos, max });
  host.syncScrollbar(progress);
  if (!host.moving && !host.drag) host.adoptIndex(track);
  host.updateOffscreen();
}

/** Executes onScrollEnd for WarCarousel. */
export function onScrollEnd(host: CarouselHost): void {
  const track = host.track;
  if (!track) return;
  if (host.aim !== null && Math.abs(host.scrollPos(track) - host.aim) > 2)
    return;
  host.settle();
}

/** Executes settle for WarCarousel. */
export function settle(host: CarouselHost): void {
  host.aim = null;
  const track = host.track;
  if (!track) return;
  host.moving = false;
  host.markMoving(track);
  host.adoptIndex(track);
  host.updateOffscreen();
  host.loadNear();
}

/** Executes adoptIndex for WarCarousel. */
export function adoptIndex(host: CarouselHost, track: HTMLElement): void {
  if (host.layered) return;
  const slides = host.slides;
  if (!slides.length) return;
  const pos = host.scrollPos(track);
  const keep = host.virtualize ? host.virtualFrom : 0;
  // Several slides can share the last position; keep the chosen one.
  const current = slides[host.activeIndex - keep];
  if (current && Math.abs(host.targetFor(track, current) - pos) < 1.5) return;
  let best = 0;
  let distance = Infinity;

  slides.forEach((slide, i) => {
    const d = Math.abs(host.targetFor(track, slide) - pos);
    if (d < distance - 0.5) {
      distance = d;
      best = i;
    }
  });
  const index = best + keep;
  const max = host.maxScroll(track);
  const target =
    pos >= max - 1 && !host.centerMode
      ? (host.getSnaps().at(-1) ?? index)
      : index;
  const clamped = host.clampIndex(pos >= max - 1 ? target : index);
  if (clamped !== host.activeIndex) host.commit(clamped, 'scroll');
}

/** Executes updateDepth for WarCarousel. */
export function updateDepth(host: CarouselHost, track: HTMLElement): void {
  const needs =
    host.effect === 'coverflow' ||
    host.effect === 'scale' ||
    host.inactive !== 'none' ||
    host.parallax;
  if (!needs) return;
  const tr = track.getBoundingClientRect();
  const horizontal = !host.vertical;
  const mid = horizontal ? tr.left + tr.width / 2 : tr.top + tr.height / 2;
  for (const slide of host.slides) {
    const sr = slide.getBoundingClientRect();
    const size = horizontal ? sr.width : sr.height;
    const center = horizontal
      ? sr.left + sr.width / 2
      : sr.top + sr.height / 2;
    const d = size ? (center - mid) / (size + host.layout.gap) : 0;
    slide.style.setProperty('--war-d', String(Math.round(d * 1000) / 1000));
  }
}

/** Executes updateOffscreen for WarCarousel. */
export function updateOffscreen(host: CarouselHost): void {
  const track = host.track;
  if (!track) return;
  const tr = track.getBoundingClientRect();
  const slides = host.slides;
  slides.forEach((slide, i) => {
    let visible: boolean;
    if (host.layered) visible = i === host.activeIndex;
    else {
      const sr = slide.getBoundingClientRect();
      visible = host.vertical
        ? sr.bottom > tr.top + 1 && sr.top < tr.bottom - 1
        : sr.right > tr.left + 1 && sr.left < tr.right - 1;
      if (!sr.width && !sr.height) visible = true;
    }
    const hide = host.hideOffscreenSlides && !visible;
    if (hide !== slide.hasAttribute('inert'))
      slide.toggleAttribute('inert', hide);
    slide.setAttribute('aria-hidden', hide ? 'true' : 'false');
    slide.toggleAttribute('data-war-visible', visible);
  });
}

/** Executes syncScrollbar for WarCarousel. */
export function syncScrollbar(host: CarouselHost, progress: number): void {
  const input = host.renderRoot?.querySelector<HTMLInputElement>('.scrub');
  if (input && !input.matches(':active'))
    input.value = String(Math.round(progress * 1000));
}
