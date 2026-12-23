import { getNormalizedStops } from './slider-option-getters.js';
import { getNormalizedMarks } from './slider-scale-getters.js';
import type { SliderHost } from './slider-host.js';
import { getCurrentTime } from './slider-clock.js';

/* Haptic and audio feedback. */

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
