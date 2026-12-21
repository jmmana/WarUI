import type { CardHost } from './card-host.js';
import { tryObserver, tryObserve } from './card-reliability.js';
import {
  cssLength,
  safeMediaUrl,
  prefersReducedMotion,
} from './card-layout.js';
import { type TemplateResult, html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { renderTrackList } from './card-constants.js';
import { handleFailure, getFallbackRegion } from './card-content-phase-tabs.js';
import { getVideos, applyVideosPlay } from './card-resize-print-hover.js';
import { getLoud } from './card-input-events.js';
import { setExpanded } from './card-theme-expansion.js';

/** Executes syncVideos for WarCard. */
export function syncVideos(host: CardHost): void {
  const sound = !(host.muted || host.autoplay || host.playOnHover);
  for (const video of getVideos(host)) {
    // Author-slotted videos are never unmuted by the card.
    if (video.getAttribute('slot') === 'media') {
      if (!sound) video.muted = true;
    } else video.muted = !sound;
    if (
      host.autoplay &&
      !host.started.has(video) &&
      video.getAttribute('slot') === 'media'
    ) {
      host.started.add(video);
      applyVideosPlay(host);
    }
  }
}
/** Executes syncLazy for WarCard. */
export function syncLazy(host: CardHost): void {
  const target = host.lazyMedia
    ? host.shadowRoot?.querySelector('[data-generated]')
    : null;
  const waiting =
    !!target && !host.mediaReady && typeof IntersectionObserver === 'function';
  if (!waiting) {
    host.lazyObserver?.disconnect();
    host.lazyObserver = undefined;
    host.lazyTarget = undefined;
    return;
  }
  if (host.lazyTarget === target) return;
  host.lazyObserver?.disconnect();
  host.lazyTarget = target;
  const observer = tryObserver(
    'intersectionObserver',
    true,
    () =>
      new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          host.mediaReady = true;
          host.lazyObserver?.disconnect();
          host.lazyObserver = undefined;
        },
        { rootMargin: '200px' },
      ),
    ['observe', 'disconnect'],
    getLoud(host),
  );
  if (
    observer &&
    tryObserve(
      'intersectionObserver',
      observer,
      () => observer.observe(target),
      getLoud(host),
    )
  )
    host.lazyObserver = observer;
  else host.mediaReady = true;
}
/** Executes syncDimensions for WarCard. */
export function syncDimensions(host: CardHost): void {
  const wanted: Record<string, string | undefined> = {
    '--war-card-min-width': cssLength(host.minWidth),
    '--war-card-max-width': cssLength(host.maxWidth),
    '--war-card-min-height': cssLength(host.minHeight),
    '--war-card-max-height': cssLength(host.maxHeight),
  };
  for (const [name, value] of Object.entries(wanted)) {
    if (value) {
      host.style.setProperty(name, value);
      host.dimensionVars.add(name);
    } else if (host.dimensionVars.delete(name)) {
      host.style.removeProperty(name);
    }
  }
}
/** Schedules a measurement of the media. */
export function applyMeasureSchedule(host: CardHost): void {
  if (host.measureQueued) return;
  host.measureQueued = true;
  queueMicrotask(() => {
    host.measureQueued = false;
    measure(host);
  });
}
/** Executes measure for WarCard. */
export function measure(host: CardHost): void {
  const root = host.shadowRoot;
  // A collapsed body is not laid out: measuring it would only read zeros.
  if (!root || !host.isConnected || (host.collapsible && !host.expanded))
    return;
  const overflows = (element: Element): boolean =>
    element.clientHeight === 0 ||
    element.scrollHeight > element.clientHeight + 1;
  const clamped = [...root.querySelectorAll('.clamp')];
  if (clamped.length > 0) {
    host.stats.layoutReads += clamped.length;
    const next = clamped.some(overflows);
    if (next !== host.clampOverflow) host.clampOverflow = next;
  }
  const scroller = root.querySelector('[data-scroll]');
  if (scroller) {
    host.stats.layoutReads += 1;
    const next = overflows(scroller);
    if (next !== host.scrollOverflow) host.scrollOverflow = next;
  }
}
/** Resets the scroll of the body to the top. */
export function applyBodyScrollReset(host: CardHost): void {
  const scroller = host.shadowRoot?.querySelector('[data-scroll]');
  if (scroller) scroller.scrollTop = 0;
}
/** Executes bodyText for WarCard. */
export function getBodyText(host: CardHost): string {
  if (!host.present.has('body') && !host.present.has('default'))
    return host.body.trim();
  const slotted = [...host.childNodes].filter((node) => {
    const slot = node instanceof Element ? node.getAttribute('slot') : null;
    return host.present.has('body') ? slot === 'body' : !slot;
  });
  return slotted
    .map((node) => node.textContent ?? '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}
/** Marks a media item as loaded or failed. */
export function handleMediaSettled(
  host: CardHost,
  state: 'loaded' | 'error',
  src: string,
): void {
  host.mediaState = state;
  host.emit(state === 'loaded' ? 'media-load' : 'media-error', { src });
}
/** Executes mediaItem for WarCard. */
export function getMediaItem(
  host: CardHost,
  src: string,
  ready: boolean,
  srcset: string | undefined,
  label: string,
): TemplateResult {
  const url = ready ? src : undefined;
  if (host.mediaKind === 'video') {
    const tracks = (Array.isArray(host.mediaTracks) ? host.mediaTracks : [])
      .map((track) => ({
        ...track,
        src: safeMediaUrl(track?.src, { images: false }),
      }))
      .filter((track) => track.src !== undefined);
    return html`<video
      part="media-item"
      src=${ifDefined(url)}
      poster=${ifDefined(ready ? safeMediaUrl(host.poster) : undefined)}
      preload=${host.lazyMedia && !ready ? 'none' : 'metadata'}
      aria-label=${ifDefined(label || undefined)}
      ?controls=${host.mediaControls}
      ?loop=${host.mediaLoop}
      ?autoplay=${host.autoplay && !prefersReducedMotion()}
      .muted=${host.muted || host.autoplay || host.playOnHover}
      playsinline
      @loadeddata=${() => handleMediaSettled(host, 'loaded', src)}
      @error=${() => url && handleMediaSettled(host, 'error', src)}
      @play=${host.onMediaPlay}
    >
      ${renderTrackList(tracks)}
    </video>`;
  }
  return html`<img
    part="media-item"
    alt=${label}
    src=${ifDefined(url)}
    srcset=${ifDefined(ready ? srcset : undefined)}
    sizes=${ifDefined(host.mediaSizes || undefined)}
    loading=${host.lazyMedia ? 'lazy' : 'eager'}
    decoding="async"
    @load=${() => handleMediaSettled(host, 'loaded', src)}
    @error=${() => url && handleMediaSettled(host, 'error', src)}
  />`;
}
/** Executes renderValidation for WarCard. */
export function renderValidation(
  host: CardHost,
): TemplateResult | typeof nothing {
  if (!host.validationFor && host.validationErrors.length === 0) return nothing;
  const messages = host.validationMessages;
  return html`<div
    class="region"
    part="validation"
    role="alert"
    aria-label=${host.i18n.message('cardValidationLabel')}
    ?hidden=${messages.length === 0}
  >
    ${
      messages.length > 1
        ? html`<ul>
            ${messages.map((message) => html`<li>${message}</li>`)}
          </ul>`
        : messages[0]
    }
  </div>`;
}
/** Executes toggle for WarCard. */
export function toggle(host: CardHost): void {
  const next = !host.expanded;
  // A controlled card only asks; the application sets `expanded`.
  host.focusIntent = next;
  if (host.controlled) {
    host.emit('expand-change', { expanded: next });
    return;
  }
  if (host.queued && next) return;
  setExpanded(host, next);
}
/** Executes region for WarCard. */
export function getRegion(
  host: CardHost,
  name: 'header' | 'body' | 'footer' | 'actions',
  dividers: Set<string>,
  content: TemplateResult,
  extra = '',
): TemplateResult {
  return html`<div
    class="region ${extra}"
    part=${name}
    id=${`${host.uid}-${name}`}
    ?data-divider=${dividers.has(name)}
  >
    ${content}
  </div>`;
}
/** Executes render for WarCard. */
export function render(host: CardHost): TemplateResult {
  host.stats.renders += 1;
  if (host.fault?.source === 'render')
    return html`<article part="base">${getFallbackRegion(host)}</article>`;
  try {
    return host.renderCard();
  } catch (error) {
    handleFailure(host, 'render', error);
    return html`<article part="base">${getFallbackRegion(host)}</article>`;
  }
}
