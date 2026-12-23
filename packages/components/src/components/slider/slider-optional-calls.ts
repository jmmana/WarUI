import type { SliderHost } from './slider-host.js';

/* Calls into optional slider features: each does nothing until the feature has loaded. */

/** Starts a hold-to-fill gesture. */
export function handleStartHold(host: SliderHost, source: 'pointer' | 'keyboard', pointerId?: number, captureEl?: HTMLElement): void {
  host.feature<typeof import('./features/hold.js')>('hold')?.handleStartHold(host, source, pointerId, captureEl);
}

/** Cancels a running hold-to-fill gesture. */
export function handleCancelHold(host: SliderHost, announce: boolean): void {
  host.feature<typeof import('./features/hold.js')>('hold')?.handleCancelHold(host, announce);
}
