import type { CardHost } from './card-host.js';
import { tryObserver, tryObserve } from './card-reliability.js';
import { WATCHED_ATTRIBUTES } from './card-constants.js';
import { scanSlots } from './card-regions.js';
import { thresholdOf, prefersReducedMotion } from './card-layout.js';
import { applyMeasureSchedule } from './card-media-render.js';
import { getLoud, createListener } from './card-input-events.js';

/** Starts or restarts the mutation observer of the card. */
export function syncMutationObserver(host: CardHost): void {
  if (host.observer) return;
  const observer = tryObserver(
    'mutationObserver',
    typeof MutationObserver === 'function',
    () =>
      new MutationObserver((records) => {
        if (records.some((record) => record.type === 'childList')) syncScan(host);
        // The card's own writes (its auto role and label) are not news.
        if (
          records.some(
            (record) =>
              record.type === 'attributes' &&
              WATCHED_ATTRIBUTES.includes(record.attributeName ?? '') &&
              !(
                record.attributeName &&
                host.autoAttrs.has(record.attributeName) &&
                host.autoAttrs.get(record.attributeName) ===
                  host.getAttribute(record.attributeName)
              ),
          )
        )
          host.requestUpdate();
      }),
    ['observe', 'disconnect'],
    getLoud(host),
  );
  if (
    observer &&
    tryObserve(
      'mutationObserver',
      observer,
      () =>
        observer.observe(host, {
          childList: true,
          attributes: true,
          attributeFilter: [...WATCHED_ATTRIBUTES],
        }),
      getLoud(host),
    )
  ) {
    host.observer = observer;
    host.slotFallback?.();
    host.slotFallback = undefined;
    return;
  }
  host.slotFallback ??= host.renderRoot
    ? createListener(host, host.renderRoot, 'slotchange', () => syncScan(host))
    : undefined;
}
/** Checks again which browser APIs are available. */
export function syncApiChecks(host: CardHost): void {
  host.sizeRetry = true;
  syncMutationObserver(host);
  host.requestUpdate();
}
/** Scans the card for slotted content and updates its state. */
export function syncScan(host: CardHost): void {
  host.present = scanSlots(host);
}
/** Executes responsive for WarCard. */
export function getResponsive(host: CardHost): {
  hide: boolean;
  replace: boolean;
  stack: boolean;
} {
  const below = (limit: unknown): boolean => {
    const threshold = thresholdOf(limit);
    return threshold > 0 && host.lastWidth > 0 && host.lastWidth < threshold;
  };
  return {
    hide: below(host.mediaHideBelow),
    replace: below(host.mediaReplaceBelow),
    stack: below(host.stackBelow),
  };
}
/** Executes onResize for WarCard. */
export function handleResize(host: CardHost, entries: ResizeObserverEntry[]): void {
  const entry = entries[entries.length - 1];
  if (!entry) return;
  applySizeNote(host, entry.contentRect.width, entry.contentRect.height ?? 0);
}
/** Stores the observed size and updates the responsive state. */
export function applySizeNote(host: CardHost, width: number, height: number): void {
  host.stats.resizeEvents += 1;
  host.pendingSize = { width, height };
  if (host.sizeQueued) return;
  host.sizeQueued = true;
  applySize(host);
  queueMicrotask(() => {
    host.sizeQueued = false;
    applySize(host);
  });
}
/** Executes applySize for WarCard. */
export function applySize(host: CardHost): void {
  const next = host.pendingSize;
  host.pendingSize = undefined;
  if (!next || !host.isConnected) return;
  const last = host.sizeNow;
  if (
    last &&
    Math.abs(last.width - next.width) < 1 &&
    Math.abs(last.height - next.height) < 1
  )
    return;
  host.stats.resizeHandled += 1;
  const before = JSON.stringify(getResponsive(host));
  host.sizeNow = next;
  host.lastWidth = next.width;
  if (host.observeSize) host.emit('size-change', { ...next });
  if (before !== JSON.stringify(getResponsive(host))) host.requestUpdate();
  else applyMeasureSchedule(host);
}
/** Executes wantsSize for WarCard. */
export function getWantsSize(host: CardHost): boolean {
  if (!host.isConnected || (host.collapsible && !host.expanded)) return false;
  return (
    host.observeSize ||
    thresholdOf(host.mediaHideBelow) > 0 ||
    thresholdOf(host.mediaReplaceBelow) > 0 ||
    thresholdOf(host.stackBelow) > 0 ||
    !!host.shadowRoot?.querySelector('.clamp,[data-scroll]')
  );
}
/** Executes syncSize for WarCard. */
export function syncSize(host: CardHost): void {
  if (!getWantsSize(host)) {
    applySizeStop(host);
    return;
  }
  if (host.resizer || host.sizeFallback) {
    // Progressive enhancement: the fallback gives way to the real observer after `refreshCapabilities()`.
    if (!host.sizeFallback || !host.sizeRetry) return;
    host.sizeRetry = false;
    applySizeStop(host);
  }
  const observer = tryObserver(
    'resizeObserver',
    typeof ResizeObserver === 'function',
    () => new ResizeObserver((entries) => handleResize(host, entries)),
    ['observe', 'disconnect'],
    getLoud(host),
  );
  if (
    observer &&
    tryObserve(
      'resizeObserver',
      observer,
      () => observer.observe(host),
      getLoud(host),
    )
  ) {
    host.resizer = observer;
    return;
  }
  host.sizeFallback = createListener(host, window, 'resize', () => {
    host.stats.layoutReads += 1;
    applySizeNote(host, host.offsetWidth, host.offsetHeight);
  });
}
/** Stops observing the card size. */
export function applySizeStop(host: CardHost): void {
  host.resizer?.disconnect();
  host.resizer = undefined;
  host.sizeFallback?.();
  host.sizeFallback = undefined;
}
/** Handles onBeforePrint callback for WarCard. */
export function handleBeforePrint(host: CardHost): void {
  host.printing = true;
  host.requestUpdate();
}
/** Handles onAfterPrint callback for WarCard. */
export function handleAfterPrint(host: CardHost): void {
  host.printing = false;
  host.requestUpdate();
}
/** Executes videos for WarCard. */
export function getVideos(host: CardHost): HTMLVideoElement[] {
  return [
    ...host.querySelectorAll<HTMLVideoElement>('video[slot="media"]'),
    ...(host.shadowRoot?.querySelectorAll<HTMLVideoElement>('video') ?? []),
  ];
}
/** Computes managedPlayback for WarCard. */
export function getManagedPlayback(host: CardHost): boolean {
  return host.playOnHover || host.autoplay;
}
/** Plays the videos managed by the card. */
export function applyVideosPlay(host: CardHost): void {
  if (prefersReducedMotion()) {
    host.emit('autoplay-blocked', { reason: 'reduced-motion' });
    return;
  }
  for (const video of getVideos(host)) {
    video.muted = true;
    const result = video.play?.() as Promise<void> | undefined;
    if (result && typeof result.catch === 'function')
      result.catch(() => host.emit('autoplay-blocked', { reason: 'blocked' }));
  }
}
/** Pauses the videos managed by the card. */
export function applyVideosPause(host: CardHost): void {
  for (const video of getVideos(host)) video.pause?.();
}
/** Handles onHoverStart callback for WarCard. */
export function handleHoverStart(host: CardHost): void {
  host.hovered = true;
  if (host.playOnHover) applyVideosPlay(host);
}
/** Handles onHoverEnd callback for WarCard. */
export function handleHoverEnd(host: CardHost): void {
  host.hovered = false;
  if (host.playOnHover && !host.focused) applyVideosPause(host);
}
/** Handles onFocusStart callback for WarCard. */
export function handleFocusStart(host: CardHost): void {
  host.focused = true;
  if (host.playOnHover) applyVideosPlay(host);
}
/** Handles onFocusEnd callback for WarCard. */
export function handleFocusEnd(host: CardHost, event: FocusEvent): void {
  if (event.relatedTarget instanceof Node && host.contains(event.relatedTarget))
    return;
  host.focused = false;
  if (host.playOnHover && !host.hovered) applyVideosPause(host);
}
