import { html,nothing } from 'lit';
import { clamp,enumOr } from '../../base/variants.js';
import { renderRing } from './ring.js';
import { ARTWORK_MOTIONS,BAR_LAYOUTS,DOT_MOTIONS,IMAGE_MOTIONS,MIN_MESSAGE_INTERVAL_MS,SMALL_STROKE_LIMIT,STROKE_CAPS,supportsColor } from './spinner-constants.js';
import { DEFAULT_MESSAGE_INTERVAL_MS } from './spinner-props-appearance-motion.js';
import type { SpinnerHost } from './spinner-host.js';
import type { SpinnerContext } from './spinner-shared.js';
import { DEFAULT_ORBIT_SPEEDS,boundedInt,normalizeAngle,parseGradientStops,parseNumberList } from './spinner-shared.js';
import type { WarSpinnerMessageChangeDetail } from './spinner-types.js';
import { renderText,resolveFrames } from './text.js';
import type { WarSpinner } from './war-spinner.js';
import { reducedMotion, stopTimer, resolvedMessages, stopMessageTimer } from './spinner-messages-render-state.js';
import { progressive, segmentCount } from './spinner-progress-state.js';

/** Executes syncMessageTimer for WarSpinner. */
export function syncMessageTimer(host: SpinnerHost): void {
  stopMessageTimer(host);
  const list = resolvedMessages(host);
  if (
    list.length <= 1 ||
    !host.presented ||
    host.paused ||
    host.pageHidden ||
    !host.isConnected ||
    host.resolvedOutcome !== undefined
  ) {
    return;
  }
  const interval = clamp(
    host.messageInterval,
    MIN_MESSAGE_INTERVAL_MS,
    600000,
    DEFAULT_MESSAGE_INTERVAL_MS,
  );
  host.messageTimer = setInterval(() => {
    const items = resolvedMessages(host);
    if (items.length <= 1) return;
    const currentIndex = host.messageIndex % items.length;
    const previous = items[currentIndex];
    const nextIndex = (currentIndex + 1) % items.length;
    const message = items[nextIndex] as string;
    host.messageIndex = nextIndex;
    host.emit<WarSpinnerMessageChangeDetail>('spinner-message-change', {
      message,
      index: nextIndex,
      previous,
      total: items.length,
    });
  }, interval);
}

/** Computes resolvedFrames for WarSpinner. */
export function resolvedFrames(host: SpinnerHost): readonly string[] {
  return resolveFrames(host.frames);
}

/** Executes syncTimer for WarSpinner. */
export function syncTimer(host: SpinnerHost): void {
  stopTimer(host);
  if (
    host.resolvedKind !== 'text' ||
    !host.running ||
    host.pageHidden ||
    reducedMotion(host) ||
    !host.isConnected
  ) {
    return;
  }
  const interval = clamp(host.frameInterval, 16, 5000, 80);
  host.timer = setInterval(() => {
    host.frame = (host.frame + 1) % resolvedFrames(host).length;
  }, interval);
}

/** Handles handleImageError callback for WarSpinner. */
export function handleImageError(host: SpinnerHost): void {
  host.imageFailed = true;
}

/** Handles handleSlotChange callback for WarSpinner. */
export function handleSlotChange(host: SpinnerHost): void {
  host.artworkVersion += 1;
  syncTimer(host);
}

/** Computes context for WarSpinner. */
export function getContext(host: SpinnerHost): SpinnerContext {
  const frames = resolvedFrames(host);
  const count = boundedInt(host.orbits, 1, 3, 2);
  return {
    dotCount: boundedInt(host.dotCount, 3, 12, 3),
    dotMotion: enumOr(host.dotMotion, DOT_MOTIONS, 'bounce'),
    barCount: boundedInt(host.barCount, 1, 12, 5),
    barWidth: clamp(host.barWidth, 2, 30, 12),
    phaseDelay: boundedInt(host.phaseDelay, 0, 1000, 120),
    barLayout: enumOr(host.barLayout, BAR_LAYOUTS, 'linear'),
    rippleCount: boundedInt(host.rippleCount, 1, 5, 2),
    interval: boundedInt(host.interval, 100, 10000, 800),
    orbits: count,
    orbitSpeeds: parseNumberList(host.orbitSpeeds, count, DEFAULT_ORBIT_SPEEDS),
    arcLength: clamp(host.arcLength, 0, 360, 90),
    strokeWidth: Math.min(
      clamp(host.strokeWidth, 0, 50, 8),
      host.size === 'xs' || host.size === 'sm' ? SMALL_STROKE_LIMIT : 50,
    ),
    strokeCap:
      enumOr(host.strokeCap, STROKE_CAPS, 'round') === 'flat'
        ? 'butt'
        : enumOr(host.strokeCap, ['round', 'square'] as const, 'round'),
    track: host.track !== false,
    trackOpacity: clamp(host.trackOpacity, 0, 1, 1),
    gradient: Boolean(host.gradient),
    gradientId: host.gradientId,
    gradientStops: parseGradientStops(host.gradientStops, supportsColor),
    gradientAngle: normalizeAngle(host.gradientAngle),
    breathe: host.breathe,
    fraction: progressive(host) || segmentCount(host) > 0 ? host.fraction : undefined,
    segments: segmentCount(host),
    activeSegments: host.resolvedValue,
    segmentGap: clamp(host.segmentGap, 0, 30, 8),
    frames,
    frame: host.frame % frames.length,
    imageSrc: host.src ?? '',
    imageMotion: enumOr(host.imageMotion, IMAGE_MOTIONS, 'fade'),
    reveal: host.revealProgress ? host.fraction : undefined,
    onImageError: host.handleImageError,
  };
}

/** Executes renderDrawing for WarSpinner. */
export function renderDrawing(host: SpinnerHost, kind: WarSpinner['resolvedKind']) {
  const ctx = getContext(host);
  switch (kind) {
    case 'image':
      return host.renderFeature('drawings', 'image', ctx);
    case 'dots':
      return host.renderFeature('drawings', 'dots', ctx);
    case 'bars':
      return host.renderFeature('drawings', 'bars', ctx);
    case 'pulse':
      return host.renderFeature('drawings', 'pulse', ctx);
    case 'orbit':
      return host.renderFeature('drawings', 'orbit', ctx);
    case 'text':
      return renderText(ctx);
    case 'artwork':
      return nothing;
    default:
      return renderRing(ctx);
  }
}

/** Handles handleRetry callback for WarSpinner. */
export function handleRetry(host: SpinnerHost): void {
  host.retry();
}

/** Executes renderArtwork for WarSpinner. */
export function renderArtwork(host: SpinnerHost, hidden = false) {
  const artwork = host.artwork;
  const named =
    artwork !== null &&
    Boolean(
      artwork.getAttribute('aria-label')?.trim() ||
        artwork.getAttribute('aria-labelledby')?.trim() ||
        artwork.textContent?.trim(),
    );
  if (
    artwork &&
    artwork.getAttribute('slot') === 'indicator' &&
    artwork.localName === 'svg' &&
    !named &&
    !artwork.hasAttribute('aria-hidden')
  ) {
    artwork.setAttribute('aria-hidden', 'true');
    if (!artwork.hasAttribute('focusable')) artwork.setAttribute('focusable', 'false');
  }
  const motion =
    host.spinCustomSlot !== undefined
      ? host.spinCustomSlot
        ? 'rotate'
        : 'pulse'
      : enumOr(host.artworkMotion, ARTWORK_MOTIONS, 'rotate');
  return html`<span
    part="artwork indicator"
    class=${`artwork ${motion}`}
    ?hidden=${artwork === null || hidden}
    aria-hidden=${named ? 'false' : 'true'}
    ><slot name="artwork" @slotchange=${host.handleSlotChange}></slot
    ><slot name="indicator" @slotchange=${host.handleSlotChange}></slot
  ></span>`;
}
