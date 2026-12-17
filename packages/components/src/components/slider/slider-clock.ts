import type { SliderHost } from './slider-host.js';

/** Computes the emptyContent value for the slider. */
export function getEmptyContent(host: SliderHost): string {
  return host.emptyMessage || host.emptyText;
}

/** Updates the emptyContent value on the slider. */
export function setEmptyContent(host: SliderHost, value: string): void {
  host.emptyMessage = typeof value === 'string' ? value : '';
}

/** Executes now for the slider. */
export function getCurrentTime(host: SliderHost): number {
  if (host.clock && typeof host.clock.now === 'function') {
    try {
      const val = host.clock.now();
      if (Number.isFinite(val)) return val;
    } catch {
      // Fallback to Date.now().
    }
  }
  return Date.now();
}

/** Executes scheduleTimeout for the slider. */
export function createScheduledTimeout(host: SliderHost, cb: () => void, ms: number): number {
  if (host.clock && typeof host.clock.setTimeout === 'function') {
    return Number(host.clock.setTimeout(cb, ms));
  }
  return globalThis.setTimeout(cb, ms);
}

/** Executes clearScheduledTimeout for the slider. */
export function handleClearScheduledTimeout(host: SliderHost, id: number | null): void {
  if (id === null) return;
  if (host.clock && typeof host.clock.clearTimeout === 'function') {
    host.clock.clearTimeout(id);
    return;
  }
  globalThis.clearTimeout(id);
}

/** Executes scheduleIntervalTimer for the slider. */
export function createScheduledInterval(host: SliderHost, cb: () => void, ms: number): number {
  if (host.clock && typeof host.clock.setInterval === 'function') {
    return Number(host.clock.setInterval(cb, ms));
  }
  return globalThis.setInterval(cb, ms);
}

/** Executes clearScheduledInterval for the slider. */
export function handleClearScheduledInterval(host: SliderHost, id: number | null): void {
  if (id === null) return;
  if (host.clock && typeof host.clock.clearInterval === 'function') {
    host.clock.clearInterval(id);
    return;
  }
  globalThis.clearInterval(id);
}
