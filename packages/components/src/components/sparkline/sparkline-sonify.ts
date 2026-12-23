/** The tones of `play()`; loaded on the first call. */
import { extent } from './sparkline-core.js';
import type { SparklineHost } from './sparkline-host.js';

/** Sets one tone per value, pitch following the value, and starts them. */
export function setTones(
  host: SparklineHost,
  context: AudioContext,
  values: number[],
  [from, to]: SparklineHost['sonifyRange'],
  speed: number,
): void {
  const [low, high] = extent(values);
  const step = 1 / Math.max(1, speed);
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  gain.gain.value = 0.1;
  oscillator.connect(gain).connect(context.destination);
  values.forEach((value, i) =>
    oscillator.frequency.setValueAtTime(
      from + ((value - low) / (high - low || 1)) * (to - from),
      context.currentTime + i * step,
    ),
  );
  oscillator.start();
  oscillator.stop(context.currentTime + values.length * step);
  oscillator.onended = () => {
    if (host.audio === context) host.stop();
  };
}
