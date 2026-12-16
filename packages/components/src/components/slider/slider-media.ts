import { findActiveChapter, sliderRatioToVolume, volumeToSliderRatio, type WarSliderBufferedRange } from './slider-model.js';
import type { WarSliderSeekDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';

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
  const next = host.resolveMediaTarget();
  if (next === host.boundMediaEl) {
    if (next) {
      if (host.seek) host.syncFromMediaPlayback();
      else host.syncToMediaVolume();
    }
    return;
  }
  host.detachMediaElement();
  host.boundMediaEl = next;
  if (!next) return;
  next.addEventListener('volumechange', host.onMediaVolumeChange);
  next.addEventListener('timeupdate', host.onMediaTimeUpdate);
  next.addEventListener('progress', host.onMediaProgress);
  next.addEventListener('loadedmetadata', host.onMediaDurationChange);
  next.addEventListener('durationchange', host.onMediaDurationChange);

  if (host.seek) {
    host.syncFromMediaPlayback();
  } else if (host.hasExplicitValue) {
    host.syncToMediaVolume();
  } else {
    host.syncFromMediaVolume();
  }
}

/** Executes detachMediaElement for the slider. */
export function closeMediaElement(host: SliderHost): void {
  if (!host.boundMediaEl) return;
  host.boundMediaEl.removeEventListener('volumechange', host.onMediaVolumeChange);
  host.boundMediaEl.removeEventListener('timeupdate', host.onMediaTimeUpdate);
  host.boundMediaEl.removeEventListener('progress', host.onMediaProgress);
  host.boundMediaEl.removeEventListener('loadedmetadata', host.onMediaDurationChange);
  host.boundMediaEl.removeEventListener('durationchange', host.onMediaDurationChange);
  host.boundMediaEl = null;
}

/** Handles onMediaVolumeChange event on the slider host. */
export function handleMediaVolumeChange(host: SliderHost): void {
  if (host.mediaSyncing || host.seek) return;
  host.syncFromMediaVolume();
}

/** Handles onMediaTimeUpdate event on the slider host. */
export function handleMediaTimeUpdate(host: SliderHost): void {
  if (host.mediaSyncing || !host.seek || host.dragging) return;
  host.syncFromMediaPlayback();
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
  host.reconcileModel(false);
  host.syncFromMediaPlayback();
  host.requestUpdate();
}

/** Executes syncFromMediaVolume for the slider. */
export function syncFromMediaVolume(host: SliderHost): void {
  const media = host.boundMediaEl;
  if (!media || host.mediaSyncing) return;
  host.mediaSyncing = true;
  try {
    const { min, max } = host.bounds;
    const vol = typeof media.volume === 'number' ? media.volume : 1;
    const ratio = volumeToSliderRatio(vol, host.effectiveVolumeCurve);
    const raw = min + ratio * (max - min);
    host.reconcileFromRaw(raw, false);
    host.value = host.toExternalValue(host.internalRaw);
    host.muted = Boolean(media.muted);
    host.syncFormValue();
    host.syncHostAttrs();
    host.requestUpdate();
  } finally {
    host.mediaSyncing = false;
  }
}

/** Executes syncToMediaVolume for the slider. */
export function syncToMediaVolume(host: SliderHost): void {
  const media = host.boundMediaEl;
  if (!media || host.seek || host.mediaSyncing) return;
  host.mediaSyncing = true;
  try {
    const { min, max } = host.bounds;
    const span = max - min;
    const ratio = span > 0 ? (host.internalRaw - min) / span : 0;
    const vol = sliderRatioToVolume(ratio, host.effectiveVolumeCurve);
    try {
      media.volume = vol;
      media.muted = host.muted;
    } catch {
      // Guard against read-only or autoplay-restricted media errors.
    }
  } finally {
    host.mediaSyncing = false;
  }
}

/** Executes syncMutedToMedia for the slider. */
export function syncMutedToMedia(host: SliderHost): void {
  const media = host.boundMediaEl;
  if (!media || host.mediaSyncing) return;
  host.mediaSyncing = true;
  try {
    try {
      media.muted = host.muted;
    } catch {
      // Ignore restricted media errors.
    }
  } finally {
    host.mediaSyncing = false;
  }
}

/** Executes syncFromMediaPlayback for the slider. */
export function syncFromMediaPlayback(host: SliderHost): void {
  const media = host.boundMediaEl;
  if (!media || host.dragging || host.mediaSyncing) return;
  host.mediaSyncing = true;
  try {
    host.onMediaProgress();
    if (typeof media.currentTime === 'number' && Number.isFinite(media.currentTime)) {
      host.reconcileFromRaw(media.currentTime, false);
      host.value = host.toExternalValue(host.internalRaw);
      host.syncFormValue();
      host.syncHostAttrs();
      host.requestUpdate();
    }
  } finally {
    host.mediaSyncing = false;
  }
}

/** Executes commitMediaSeek for the slider. */
export function handleCommitMediaSeek(host: SliderHost, targetSeconds: number): void {
  const media = host.boundMediaEl;
  if (media && !host.mediaSyncing) {
    host.mediaSyncing = true;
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
      host.mediaSyncing = false;
    }
  }
  const chapter = findActiveChapter(targetSeconds, host.normalizedChapters);
  host.dispatchEvent(
    new CustomEvent<WarSliderSeekDetail>('war-slider-seek', {
      detail: {
        time: targetSeconds,
        value: host.getValue(),
        rawValue: host.internalRaw,
        buffered: host.normalizedBuffered,
        chapter,
      },
      bubbles: true,
      composed: true,
    }),
  );
}
