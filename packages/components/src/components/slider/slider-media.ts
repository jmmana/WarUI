import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { formatExternalValue } from './slider-value.js';
import { getEffectiveVolumeCurve, getNormalizedBuffered, getNormalizedChapters, getBounds } from './slider-option-getters.js';
import { findActiveChapter, sliderRatioToVolume, volumeToSliderRatio, type WarSliderBufferedRange } from './slider-model.js';
import type { WarSliderSeekDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { syncReconcileModel, syncReconcileFromRaw } from './slider-change.js';

/** Executes resolveMediaTarget for the slider. */
export function resolveMediaTarget(host: SliderHost): HTMLMediaElement | null {
  if (!host.media) return null;
  if (typeof HTMLMediaElement !== 'undefined' && host.media instanceof HTMLMediaElement) {
    return host.media;
  }
  if (typeof host.media === 'object' && host.media !== null && 'volume' in host.media) {
    return host.media;
  }
  if (typeof host.media === 'string') {
    const selector = host.media.trim();
    if (!selector) return null;
    const root = host.getRootNode();
    const scope: Document | ShadowRoot =
      root instanceof ShadowRoot ? root : host.ownerDocument;
    try {
      const found =
        !selector.startsWith('#') && !selector.startsWith('.')
          ? ('getElementById' in scope
              ? scope.getElementById(selector)
              : host.ownerDocument.getElementById(selector)) ??
            scope.querySelector(selector)
          : scope.querySelector(selector);
      if (found && ('volume' in found || 'currentTime' in found)) {
        return found as HTMLMediaElement;
      }
    } catch {
      return null;
    }
  }
  return null;
}

/** Executes attachMediaElement for the slider. */
export function syncAttachMediaElement(host: SliderHost): void {
  const next = resolveMediaTarget(host);
  if (next === host.boundMediaEl) {
    if (next) {
      if (host.seek) syncFromMediaPlayback(host);
      else syncToMediaVolume(host);
    }
    return;
  }
  closeMediaElement(host);
  host.boundMediaEl = next;
  if (!next) return;
  next.addEventListener('volumechange', host.handleMediaVolumeChange);
  next.addEventListener('timeupdate', host.handleMediaTimeUpdate);
  next.addEventListener('progress', host.handleMediaProgress);
  next.addEventListener('loadedmetadata', host.handleMediaDurationChange);
  next.addEventListener('durationchange', host.handleMediaDurationChange);

  if (host.seek) {
    syncFromMediaPlayback(host);
  } else if (host.hasExplicitValue) {
    syncToMediaVolume(host);
  } else {
    syncFromMediaVolume(host);
  }
}

/** Executes detachMediaElement for the slider. */
export function closeMediaElement(host: SliderHost): void {
  if (!host.boundMediaEl) return;
  host.boundMediaEl.removeEventListener('volumechange', host.handleMediaVolumeChange);
  host.boundMediaEl.removeEventListener('timeupdate', host.handleMediaTimeUpdate);
  host.boundMediaEl.removeEventListener('progress', host.handleMediaProgress);
  host.boundMediaEl.removeEventListener('loadedmetadata', host.handleMediaDurationChange);
  host.boundMediaEl.removeEventListener('durationchange', host.handleMediaDurationChange);
  host.boundMediaEl = null;
}

/** Handles onMediaVolumeChange event on the slider host. */
export function handleMediaVolumeChange(host: SliderHost): void {
  if (host.isMediaSyncing || host.seek) return;
  syncFromMediaVolume(host);
}

/** Handles onMediaTimeUpdate event on the slider host. */
export function handleMediaTimeUpdate(host: SliderHost): void {
  if (host.isMediaSyncing || !host.seek || host.isDragging) return;
  syncFromMediaPlayback(host);
}

/** Handles onMediaProgress event on the slider host. */
export function handleMediaProgress(host: SliderHost): void {
  if (!host.boundMediaEl || !host.seek) return;
  try {
    const tr = host.boundMediaEl.buffered;
    if (!tr || typeof tr.length !== 'number') return;
    const ranges: WarSliderBufferedRange[] = [];
    for (let i = 0; i < tr.length; i += 1) {
      ranges.push({ start: tr.start(i), end: tr.end(i) });
    }
    host.mediaBuffered = ranges;
  } catch {
    // Ignore media TimeRanges errors.
  }
}

/** Handles onMediaDurationChange event on the slider host. */
export function handleMediaDurationChange(host: SliderHost): void {
  if (!host.seek) return;
  syncReconcileModel(host, false);
  syncFromMediaPlayback(host);
  host.requestUpdate();
}

/** Executes syncFromMediaVolume for the slider. */
export function syncFromMediaVolume(host: SliderHost): void {
  const media = host.boundMediaEl;
  if (!media || host.isMediaSyncing) return;
  host.isMediaSyncing = true;
  try {
    const { min, max } = getBounds(host);
    const vol = typeof media.volume === 'number' ? media.volume : 1;
    const ratio = volumeToSliderRatio(vol, getEffectiveVolumeCurve(host));
    const raw = min + ratio * (max - min);
    syncReconcileFromRaw(host, raw, false);
    host.value = formatExternalValue(host, host.internalRaw);
    host.muted = Boolean(media.muted);
    syncFormValue(host);
    syncHostAttrs(host);
    host.requestUpdate();
  } finally {
    host.isMediaSyncing = false;
  }
}

/** Executes syncToMediaVolume for the slider. */
export function syncToMediaVolume(host: SliderHost): void {
  const media = host.boundMediaEl;
  if (!media || host.seek || host.isMediaSyncing) return;
  host.isMediaSyncing = true;
  try {
    const { min, max } = getBounds(host);
    const span = max - min;
    const ratio = span > 0 ? (host.internalRaw - min) / span : 0;
    const vol = sliderRatioToVolume(ratio, getEffectiveVolumeCurve(host));
    try {
      media.volume = vol;
      media.muted = host.muted;
    } catch {
      // Guard against read-only or autoplay-restricted media errors.
    }
  } finally {
    host.isMediaSyncing = false;
  }
}

/** Executes syncMutedToMedia for the slider. */
export function syncMutedToMedia(host: SliderHost): void {
  const media = host.boundMediaEl;
  if (!media || host.isMediaSyncing) return;
  host.isMediaSyncing = true;
  try {
    try {
      media.muted = host.muted;
    } catch {
      // Ignore restricted media errors.
    }
  } finally {
    host.isMediaSyncing = false;
  }
}

/** Executes syncFromMediaPlayback for the slider. */
export function syncFromMediaPlayback(host: SliderHost): void {
  const media = host.boundMediaEl;
  if (!media || host.isDragging || host.isMediaSyncing) return;
  host.isMediaSyncing = true;
  try {
    host.handleMediaProgress();
    if (typeof media.currentTime === 'number' && Number.isFinite(media.currentTime)) {
      syncReconcileFromRaw(host, media.currentTime, false);
      host.value = formatExternalValue(host, host.internalRaw);
      syncFormValue(host);
      syncHostAttrs(host);
      host.requestUpdate();
    }
  } finally {
    host.isMediaSyncing = false;
  }
}

/** Executes commitMediaSeek for the slider. */
export function handleCommitMediaSeek(host: SliderHost, targetSeconds: number): void {
  const media = host.boundMediaEl;
  if (media && !host.isMediaSyncing) {
    host.isMediaSyncing = true;
    try {
      const canSeek =
        Number.isFinite(media.duration) ||
        (media.seekable && media.seekable.length > 0);
      if (canSeek && !host.liveStream) {
        media.currentTime = targetSeconds;
      }
    } catch {
      // Ignore seek errors on unbuffered/live media.
    } finally {
      host.isMediaSyncing = false;
    }
  }
  const chapter = findActiveChapter(targetSeconds, getNormalizedChapters(host));
  host.dispatchEvent(
    new CustomEvent<WarSliderSeekDetail>('war-slider-seek', {
      detail: {
        time: targetSeconds,
        value: host.getValue(),
        rawValue: host.internalRaw,
        buffered: getNormalizedBuffered(host),
        chapter,
      },
      bubbles: true,
      composed: true,
    }),
  );
}
