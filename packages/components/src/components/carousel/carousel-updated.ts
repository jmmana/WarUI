import type { PropertyValues } from 'lit';
import type { CarouselHost } from './carousel-host.js';

/** Mirrors the carousel state onto data-war-* attributes of the element. */
export function syncStateAttributes(host: CarouselHost, element: HTMLElement): void {
  element.setAttribute('data-war-index', String(host.activeIndex));
  element.setAttribute('data-war-count', String(host.slideTotal));
  element.toggleAttribute('data-war-kenburns', host.kenBurns);
  element.toggleAttribute(
    'data-war-ratio',
    Boolean(host.aspectRatio) && host.aspectRatio !== 'auto',
  );
  element.setAttribute('data-war-captions', host.captions);
  element.toggleAttribute('data-war-playing', host.playing);
  if (!host.moving)
    element.setAttribute('data-war-state', host.playing ? 'playing' : 'idle');
}

/** Keeps the slide count in step with the items and clamps the active index into range. */
export function syncSlideCount(host: CarouselHost): void {
  host.slideCount = host.slideTotal;
  if (host.activeIndex >= host.slideTotal && host.slideTotal)
    host.activeIndex = host.slideTotal - 1;
}

/** Scrolls to the active index when it changed (or on first render) and commits a change from the API. */
export function applyActiveIndex(host: CarouselHost): void {
  const first = host.applied === -1;
  const target = host.clampIndex(host.activeIndex);
  if (target !== host.activeIndex) host.activeIndex = target;
  if (first || host.activeIndex !== host.applied) {
    host.applied = host.activeIndex;
    const offset = host.virtualize ? host.virtualFrom : 0;
    const slide = host.slides[host.activeIndex - offset];
    if (slide) host.scrollToIndex(host.activeIndex - offset, first ? 'instant' : 'smooth');
    if (!first) host.commit(host.activeIndex, 'api');
  }
  host.pendingApply = false;
}

/** Decides whether the active index must be applied after this update. */
export function canApplyIndex(host: CarouselHost, changed: PropertyValues): boolean {
  return (
    (host.pendingApply || changed.has('activeIndex') || host.applied === -1) &&
    Boolean(host.slideTotal)
  );
}

/** Runs the one-time accessibility audit in debug mode, reporting each issue. */
export function handleDebugAudit(host: CarouselHost): void {
  if (!host.debug || host.debugged || !host.slideTotal) return;
  host.debugged = true;
  for (const issue of host.audit()) {
    host.send('a11y-issue', issue);
    console.warn(`war-carousel: ${issue.message}`);
  }
}
