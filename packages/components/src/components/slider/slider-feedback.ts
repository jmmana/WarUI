import { applyRawChange } from './slider-change.js';
import { getNormalizedStops } from './slider-option-getters.js';
import { getEffectiveType } from './slider-locale-props.js';
import { getNormalizedMarks } from './slider-scale-getters.js';
import { parseLocaleNumber } from './slider-model.js';
import type { WarSliderSyncErrorDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { getCurrentTime } from './slider-clock.js';

/** Executes maybeTriggerFeedback for the slider. */
export function handleTriggerFeedback(host: SliderHost, value: number, min: number, max: number): void {
  if (!host.haptics && !host.sound) return;
  const now = getCurrentTime(host);
  if (now - host.lastFeedbackAt < 30) return;

  const atLimit = value <= min || value >= max;
  const atStop = getNormalizedStops(host).length > 0;
  const atMark = getNormalizedMarks(host).some(
    (m) => Math.abs(m.rawValue - value) < 1e-6,
  );
  if (!atLimit && !atStop && !atMark) return;

  host.lastFeedbackAt = now;
  const kind = atLimit ? 'limit' : 'step';

  if (host.haptics) {
    try {
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.vibrate === 'function'
      ) {
        navigator.vibrate(kind === 'limit' ? 18 : 8);
      }
    } catch {
      // Ignore unsupported vibration APIs.
    }
  }

  if (host.sound) {
    emitFeedbackTone(host, kind);
  }
}

/** Executes playFeedbackTone for the slider. */
export function emitFeedbackTone(host: SliderHost, kind: 'step' | 'limit'): void {
  try {
    const AudioCtor =
      globalThis.AudioContext ??
      (globalThis as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return;
    if (!host.audioCtx) {
      host.audioCtx = new AudioCtor();
    }
    if (host.audioCtx.state === 'suspended') {
      void host.audioCtx.resume().catch(() => {});
    }
    const osc = host.audioCtx.createOscillator();
    const gain = host.audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = kind === 'limit' ? 660 : 440;
    gain.gain.value = 0.03;
    osc.connect(gain);
    gain.connect(host.audioCtx.destination);
    const t = host.audioCtx.currentTime;
    osc.start(t);
    osc.stop(t + 0.018);
  } catch {
    // Fail silently when Web Audio is unavailable or blocked.
  }
}

/** Executes resolveLinkedTarget for the slider. */
export function resolveLinkedTarget(host: SliderHost): HTMLElement | null {
  if (!host.syncWith) return null;
  if (host.syncWith instanceof HTMLElement) return host.syncWith;
  if (typeof host.syncWith === 'string') {
    const selector = host.syncWith.trim();
    if (!selector) return null;
    const root = host.getRootNode();
    const scope: Document | ShadowRoot =
      root instanceof ShadowRoot ? root : host.ownerDocument;
    if (!selector.startsWith('#') && !selector.startsWith('.')) {
      const byId =
        'getElementById' in scope
          ? scope.getElementById(selector)
          : host.ownerDocument.getElementById(selector);
      if (byId) return byId;
    }
    try {
      return scope.querySelector<HTMLElement>(selector);
    } catch {
      return null;
    }
  }
  return null;
}

/** Executes attachLinkedElement for the slider. */
export function syncAttachLinkedElement(host: SliderHost): void {
  const next = resolveLinkedTarget(host);
  if (next === host.linkedEl) {
    syncToLinked(host);
    return;
  }
  closeLinkedElement(host);
  host.linkedEl = next;
  if (host.linkedEl) {
    host.linkedEl.addEventListener('input', host.handleLinkedInput);
    host.linkedEl.addEventListener('change', host.handleLinkedChange);
    syncToLinked(host);
  }
}

/** Executes detachLinkedElement for the slider. */
export function closeLinkedElement(host: SliderHost): void {
  if (!host.linkedEl) return;
  host.linkedEl.removeEventListener('input', host.handleLinkedInput);
  host.linkedEl.removeEventListener('change', host.handleLinkedChange);
  host.linkedEl = null;
}

/** Executes syncToLinked for the slider. */
export function syncToLinked(host: SliderHost): void {
  if (!host.linkedEl || host.isSyncing) return;
  host.isSyncing = true;
  try {
    if (host.linkedEl instanceof HTMLInputElement) {
      const nextText =
        host.linkedEl.type === 'number'
          ? String(host.internalRaw)
          : host.getFormattedValue(false);
      if (host.linkedEl.value !== nextText) {
        host.linkedEl.value = nextText;
      }
      host.linkedEl.removeAttribute('aria-invalid');
    } else {
      const nextText = host.getFormattedValue(false);
      if (host.linkedEl.textContent !== nextText) {
        host.linkedEl.textContent = nextText;
      }
    }
  } finally {
    host.isSyncing = false;
  }
}

/** Handles onLinkedInput event on the slider host. */
export function handleLinkedInput(host: SliderHost, event: Event): void {
  handleLinkedEvent(host, event, false);
}

/** Handles onLinkedChange event on the slider host. */
export function handleLinkedChange(host: SliderHost, event: Event): void {
  handleLinkedEvent(host, event, true);
}

/** Executes handleLinkedEvent for the slider. */
export function handleLinkedEvent(host: SliderHost, event: Event, commit: boolean): void {
  if (host.isSyncing || host.disabled || host.readOnly) return;
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  const rawText = target.value;

  const parsed =
    getEffectiveType(host) === 'number' && getNormalizedStops(host).length === 0
      ? parseLocaleNumber(rawText, host.resolvedLocale)
      : (host.parseExternalInput(rawText)?.raw ?? null);

  if (parsed === null) {
    target.setAttribute('aria-invalid', 'true');
    host.dispatchEvent(
      new CustomEvent<WarSliderSyncErrorDetail>('war-slider-sync-error', {
        detail: {
          rawInput: rawText,
          message: host.getMessage('sliderInvalidInput'),
        },
        bubbles: true,
        composed: true,
      }),
    );
    return;
  }

  target.removeAttribute('aria-invalid');
  host.isSyncing = true;
  try {
    applyRawChange(host, parsed, {
      programmatic: false,
      source: 'sync',
      cause: 'sync',
      emitInput: true,
      emitChange: commit,
    });
  } finally {
    host.isSyncing = false;
  }
  if (commit) {
    syncToLinked(host);
  }
}
