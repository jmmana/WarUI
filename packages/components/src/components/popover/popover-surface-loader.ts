/** Downloads the code of an open panel (position, dismissal, keys, focus) on the first sign of use. */
import { devWarn } from '../../base/dev-warn.js';
import { loadFloatingOnUse } from '../../controllers/overlay/floating-loader.js';
import type * as Surface from './popover-surface.js';

export type PopoverSurface = typeof Surface;

const USE_EVENTS = ['pointerover', 'pointerdown', 'focusin'] as const;

let surface: PopoverSurface | undefined;
let pending: Promise<PopoverSurface | undefined> | undefined;

/** The open-panel code, when it can be used without waiting. */
export function getPopoverSurface(): PopoverSurface | undefined {
  return surface;
}

/** Registers the statically imported code, for the `full` entries. */
export function setPopoverSurface(provided: PopoverSurface): void {
  surface = provided;
}

/** Downloads the code once. Never rejects; after a failure the next call tries again. */
export function loadPopoverSurface(): Promise<PopoverSurface | undefined> {
  if (surface) return Promise.resolve(surface);
  return (pending ??= import('./popover-surface.js')
    .then(
      (module) => (surface ??= module),
      (error: unknown) => {
        devWarn('war-popover', `the panel code failed to load: ${String(error)}`);
        return undefined;
      },
    )
    .finally(() => (pending = undefined)));
}

function handleFirstUse(): void {
  void loadPopoverSurface();
}

/** Downloads the position engine and the open-panel code when the pointer or focus reaches `target`. */
export function loadPopoverOnUse(target: EventTarget): void {
  loadFloatingOnUse(target);
  // The same function each time, so repeated calls add one listener.
  for (const type of USE_EVENTS)
    target.addEventListener(type, handleFirstUse, { passive: true });
}
