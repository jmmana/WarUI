import { getEffectiveSizeTier } from './slider-validation-getters.js';
import { observeSharedIntersection, observeSharedResize, type WarSliderResourceCounts } from './slider-reliability.js';
import type { SliderHost } from './slider-host.js';
import type { WarSlider } from './war-slider.js';

/** Computes the activeRenderRoot value for the slider. */
export function getActiveRenderRoot(host: SliderHost): ShadowRoot | null {
  return host.portalShadowRoot ?? host.shadowRoot;
}

/** Executes getPortalContainer for the slider. */
export function getPortalContainer(host: SliderHost): HTMLElement | null {
  return host.portalTargetContainer;
}

/** Executes getPortalRoot for the slider. */
export function getPortalRoot(host: SliderHost): ShadowRoot | null {
  return host.portalShadowRoot;
}

/** Executes upgradePredefinedProperties for the slider. */
export function syncUpgradePredefinedProperties(host: SliderHost): void {
  const props = (host.constructor as unknown as typeof WarSlider).properties;
  for (const key of Object.keys(props)) {
    if (Object.prototype.hasOwnProperty.call(host, key)) {
      const own = (host as unknown as Record<string, unknown>)[key];
      delete (host as unknown as Record<string, unknown>)[key];
      (host as unknown as Record<string, unknown>)[key] = own;
    }
  }
}

/** Executes setupResizeObserver for the slider. */
export function createResizeObserver(host: SliderHost): void {
  closeResizeObservers(host);
  const root = getActiveRenderRoot(host);
  const track = root?.querySelector<HTMLElement>('.track, .compare-stage');
  const base = root?.querySelector<HTMLElement>('.base');
  syncInitialObserverWidths(host, track, base);
  if (typeof ResizeObserver === 'undefined' || (!track && !base)) {
    return;
  }

  const handleEntry = createResizeEntryHandler(host, track, base);

  if (host.sharedObservers) {
    const cleanups: Array<() => void> = [];
    if (track) cleanups.push(observeSharedResize(track, handleEntry));
    if (base) cleanups.push(observeSharedResize(base, handleEntry));
    host.unobserveSharedResize = () => {
      for (const fn of cleanups) fn();
    };
    return;
  }

  host.resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      handleEntry(entry);
    }
  });
  if (track) host.resizeObserver.observe(track);
  if (base) host.resizeObserver.observe(base);
}

/** Reads the initial track and container widths before observing. */
function syncInitialObserverWidths(host: SliderHost, track: HTMLElement | null | undefined, base: HTMLElement | null | undefined) {
  if (track && host.trackWidth === 0 && !host.sharedObservers) {
    host.perfLayoutReadCount += 1;
    const initialW = track.getBoundingClientRect().width;
    if (initialW > 0) host.trackWidth = initialW;
  }
  if (base && host.containerWidth === 0 && !host.sharedObservers) {
    host.perfLayoutReadCount += 1;
    const initialBaseW = base.getBoundingClientRect().width;
    if (initialBaseW > 0) host.containerWidth = initialBaseW;
  }
}

/** Creates the handler that applies a resize entry to the track and container widths. */
function createResizeEntryHandler(host: SliderHost, track: HTMLElement | null | undefined, base: HTMLElement | null | undefined) {
  return (entry: ResizeObserverEntry) => {
    if (typeof document !== 'undefined' && document.hidden) {
      host.skippedHiddenResizes += 1;
      return;
    }
    const w = entry.contentRect?.width ?? 0;
    const h = entry.contentRect?.height ?? 0;
    if (w <= 0 || h <= 0) {
      host.skippedHiddenResizes += 1;
      return;
    }
    if (entry.target === track) {
      if (
        Math.abs(w - host.trackWidth) > 1 ||
        Math.abs(h - host.lastObservedTrackHeight) > 1
      ) {
        host.lastObservedTrackHeight = h;
        if (Math.abs(w - host.trackWidth) > 1) {
          host.trackWidth = w;
        }
      }
    } else if (entry.target === base) {
      if (
        Math.abs(w - host.containerWidth) > 1 ||
        Math.abs(h - host.lastObservedBaseHeight) > 1
      ) {
        host.lastObservedBaseHeight = h;
        if (Math.abs(w - host.containerWidth) > 1) {
          host.containerWidth = w;
          host.sizeTier = getEffectiveSizeTier(host);
        }
      }
    }
  };
}

/** Executes teardownResizeObservers for the slider. */
export function closeResizeObservers(host: SliderHost): void {
  host.unobserveSharedResize?.();
  host.unobserveSharedResize = null;
  host.resizeObserver?.disconnect();
  host.resizeObserver = null;
}

/** Executes setupIntersectionObserver for the slider. */
export function createIntersectionObserver(host: SliderHost): void {
  closeIntersectionObservers(host);
  if (!host.lazyParts) {
    host.isVisibleInViewport = true;
    return;
  }
  host.isVisibleInViewport = false;
  const handleVisibility = (intersecting: boolean) => {
    if (host.isVisibleInViewport !== intersecting) {
      host.isVisibleInViewport = intersecting;
    }
  };
  if (host.sharedObservers) {
    host.unobserveSharedIntersection = observeSharedIntersection(
      host,
      handleVisibility,
    );
    return;
  }
  if (typeof IntersectionObserver === 'undefined') {
    host.isVisibleInViewport = true;
    return;
  }
  host.intersectionObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === host) {
        handleVisibility(entry.isIntersecting);
      }
    }
  });
  host.intersectionObserver.observe(host);
}

/** Executes teardownIntersectionObservers for the slider. */
export function closeIntersectionObservers(host: SliderHost): void {
  host.unobserveSharedIntersection?.();
  host.unobserveSharedIntersection = null;
  host.intersectionObserver?.disconnect();
  host.intersectionObserver = null;
}

/** Executes getShadowActiveElement for the slider. */
export function getShadowActiveElement(host: SliderHost): Element | null {
  try {
    return (
      host.portalShadowRoot?.activeElement ??
      host.shadowRoot?.activeElement ??
      null
    );
  } catch {
    return null;
  }
}

/** Executes getResourceCounts for the slider. */
export function getResourceCounts(host: SliderHost): WarSliderResourceCounts {
  const timers =
    (host.debounceTimer !== null ? 1 : 0) +
    (host.throttleTimer !== null ? 1 : 0) +
    (host.scheduleTimer !== null ? 1 : 0) +
    (host.scheduleInterval !== null ? 1 : 0) +
    (host.announceBurstTimer !== null ? 1 : 0) +
    (host.jumpTimer !== null ? 1 : 0) +
    (host.wheelResetTimer !== null ? 1 : 0) +
    (host.repeatDelayTimer !== null ? 1 : 0) +
    (host.repeatIntervalTimer !== null ? 1 : 0) +
    (host.holdTimer !== null ? 1 : 0);
  const listeners =
    (host.isHostListenersAttached ? 5 : 0) +
    (host.isVisibilityListenerBound ? 1 : 0) +
    (host.isPopoverOutsideBound ? 1 : 0) +
    (host.linkedEl ? 2 : 0) +
    (host.boundMediaEl ? 5 : 0) +
    (host.reducedMotionMq ? 1 : 0) +
    (host.forcedColorsMq ? 1 : 0);
  const observers =
    (host.resizeObserver ? 1 : 0) +
    (host.unobserveSharedResize ? 1 : 0) +
    (host.intersectionObserver ? 1 : 0) +
    (host.unobserveSharedIntersection ? 1 : 0);
  const caches =
    host.eventLogEntries.length +
    host.diagnosticWarnings.length +
    host.lazyFeatureModules.size +
    host.lazyFeaturePromises.size +
    (host.audioCtx ? 1 : 0);
  return { listeners, timers, observers, caches };
}

/** Executes destroy for the slider. */
export function handleDestroy(host: SliderHost): void {
  host.isDestroyed = true;
  host.disconnectedCallback();
  if (host.audioCtx) {
    try {
      void host.audioCtx.close?.();
    } catch {
      // Ignore AudioContext close errors.
    }
    host.audioCtx = null;
  }
  host.eventLogEntries = [];
  host.diagnosticWarnings = [];
  host.lazyFeaturePromises.clear();
  host.lazyFeatureModules.clear();
  host.pendingIncrementalPatch = null;
  host.lastSeedReplay = null;
}
