import { handleEnqueueAnnouncement } from './slider-announce.js';
import { applyRawChange } from './slider-change.js';
import { resolveDefaultRaw } from './slider-value.js';
import { syncHostAttrs } from './slider-theming.js';
import { isInteractionLockedState } from './slider-validation-getters.js';
import { getEffectiveVolumeCurve, getEffectivePreviewEffect, getBounds } from './slider-option-getters.js';
import { resolvePreviewEffectCss, resolveZoomConfig, sliderRatioToVolume } from './slider-model.js';
import type { WarSliderMuteDetail, WarSliderZoomDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { syncMutedToMedia } from './slider-media.js';

/** Executes seekTo for the slider. */
export function applySeekTo(host: SliderHost, timeSeconds: number): boolean {
  if (!Number.isFinite(timeSeconds)) return false;
  return applyRawChange(host, timeSeconds, {
    programmatic: true,
    source: 'programmatic',
    cause: 'programmatic',
    emitInput: true,
    emitChange: true,
  });
}

/** Executes toggleMute for the slider. */
export function toggleMute(host: SliderHost): boolean {
  return host.setMuted(!host.muted, true);
}

/** Executes setMuted for the slider. */
export function setMuted(host: SliderHost, nextMuted: boolean, announce = true): boolean {
  if (host.disabled) return false;
  const prev = host.muted;
  host.muted = Boolean(nextMuted);
  syncMutedToMedia(host);
  syncHostAttrs(host);
  host.requestUpdate();

  if (prev !== host.muted) {
    const { min, max } = getBounds(host);
    const span = max - min;
    const ratio = span > 0 ? (host.internalRaw - min) / span : 0;
    const volume = host.muted
      ? 0
      : sliderRatioToVolume(ratio, getEffectiveVolumeCurve(host));
    host.dispatchEvent(
      new CustomEvent<WarSliderMuteDetail>('war-slider-mute-change', {
        detail: {
          muted: host.muted,
          volume,
          value: host.getValue(),
          rawValue: host.internalRaw,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (announce && host.isConnected) {
      handleEnqueueAnnouncement(host, 
        'status',
        host.muted
          ? host.getMessage('sliderMuted')
          : `${host.getMessage('sliderUnmute')}, ${host.getFormattedValue(true)}`,
      );
    }
  }
  return host.muted;
}

/** Executes getMediaIconName for the slider. */
export function getMediaIconName(host: SliderHost, pct: number): 'volume-mute' | 'volume-low' | 'volume-high' {
  if (host.muted || pct <= 0) return 'volume-mute';
  return pct < 50 ? 'volume-low' : 'volume-high';
}

/** Executes syncPreviewEffectTarget for the slider. */
export function syncPreviewEffectTarget(host: SliderHost): void {
  const effect = getEffectivePreviewEffect(host);
  if (!effect || !effect.target) return;
  let targetEl: HTMLElement | null = null;
  if (typeof effect.target === 'string') {
    const root = host.getRootNode();
    const scope: Document | ShadowRoot =
      root instanceof ShadowRoot ? root : host.ownerDocument;
    try {
      targetEl = scope?.querySelector<HTMLElement>(effect.target) ?? null;
    } catch {
      targetEl = null;
    }
  } else if (effect.target instanceof HTMLElement) {
    targetEl = effect.target;
  }
  if (!targetEl) return;
  const { min, max } = getBounds(host);
  const cssRes = resolvePreviewEffectCss(
    effect.mode,
    host.internalRaw,
    min,
    max,
    effect.filter,
  );
  if (effect.cssProperty) {
    targetEl.style.setProperty(
      effect.cssProperty,
      effect.mode === 'opacity' ? cssRes.opacity : cssRes.filter,
    );
    return;
  }
  if (effect.mode === 'opacity') {
    targetEl.style.opacity = cssRes.opacity;
  } else {
    targetEl.style.filter = cssRes.filter;
  }
}

/** Executes fitZoom for the slider. */
export function applyFitZoom(host: SliderHost): boolean {
  if (isInteractionLockedState(host)) return false;
  const { min, max } = getBounds(host);
  const cfg = resolveZoomConfig(host.zoom, min, max, resolveDefaultRaw(host));
  const moved = applyRawChange(host, cfg.fitValue, {
    programmatic: false,
    source: 'user',
    cause: 'button',
    emitInput: true,
    emitChange: true,
  });
  host.dispatchEvent(
    new CustomEvent<WarSliderZoomDetail>('war-slider-zoom-fit', {
      detail: {
        action: 'fit',
        value: host.getValue(),
        rawValue: host.internalRaw,
      },
      bubbles: true,
      composed: true,
    }),
  );
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 
      'status',
      host.getMessage('sliderZoomLevel', { level: host.getFormattedValue(true) }),
    );
  }
  return moved;
}

/** Executes resetZoom for the slider. */
export function applyResetZoom(host: SliderHost): boolean {
  if (isInteractionLockedState(host)) return false;
  const { min, max } = getBounds(host);
  const cfg = resolveZoomConfig(host.zoom, min, max, resolveDefaultRaw(host));
  const moved = applyRawChange(host, cfg.defaultValue, {
    programmatic: false,
    source: 'reset',
    cause: 'reset',
    emitInput: true,
    emitChange: true,
  });
  host.dispatchEvent(
    new CustomEvent<WarSliderZoomDetail>('war-slider-zoom-reset', {
      detail: {
        action: 'reset',
        value: host.getValue(),
        rawValue: host.internalRaw,
      },
      bubbles: true,
      composed: true,
    }),
  );
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 
      'status',
      host.getMessage('sliderZoomLevel', { level: host.getFormattedValue(true) }),
    );
  }
  return moved;
}
