import { devWarn } from '../../base/dev-warn.js';
import { fallbackLibrary } from './floating-fallback.js';
import type * as Library from './floating-library.js';

/** Floating UI as the overlays see it: the real library or the CSS-only fallback. */
export type FloatingLibrary = typeof Library;

/** How long an open panel waits for the download before it uses the fallback. */
const TIMEOUT = 4000;
const HELD = 'inset(100%)';
const USE_EVENTS = ['pointerover', 'pointerdown', 'focusin'] as const;

let library: FloatingLibrary | undefined;
let pending: Promise<FloatingLibrary> | undefined;

/** The library, when it can be used without waiting. */
export function getFloatingLibrary(): FloatingLibrary | undefined {
  return library;
}

/** Registers a statically imported library, for the `full` entries. */
export function setFloatingLibrary(provided: FloatingLibrary): void {
  library = provided;
}

/** Downloads the library once. Never rejects: a failed or late download yields the fallback. */
export function loadFloatingLibrary(): Promise<FloatingLibrary> {
  if (library) return Promise.resolve(library);
  return (pending ??= loadFloatingChunk());
}

/** Runs `task` now when the library is there, otherwise when it arrives. */
export function handleWithFloating(task: () => void): void {
  if (library) task();
  else void loadFloatingLibrary().then(task);
}

/** Imports the chunk and settles with the fallback on error or after the timeout. */
function loadFloatingChunk(): Promise<FloatingLibrary> {
  return new Promise((resolve) => {
    const settle = (loaded: FloatingLibrary) => {
      clearTimeout(timer);
      pending = undefined;
      // A late download replaces the fallback; nothing replaces the real library.
      if (!library || library === fallbackLibrary) library = loaded;
      resolve(library);
    };
    const timer = setTimeout(() => settle(fallbackLibrary), TIMEOUT);
    import('./floating-library.js').then(settle, (error: unknown) => {
      devWarn('war-overlay', `positioning failed to load: ${String(error)}`);
      settle(fallbackLibrary);
    });
  });
}

/** Starts the download on a sign of use; after a failure it also tries again. */
function handleFirstUse(): void {
  if (library === fallbackLibrary) library = undefined;
  void loadFloatingLibrary();
}

/** Downloads the library when the pointer or focus first reaches `target`. */
export function loadFloatingOnUse(target: EventTarget): void {
  // The same function each time, so repeated calls add one listener.
  for (const type of USE_EVENTS)
    target.addEventListener(type, handleFirstUse, { passive: true });
}

/** Hides a panel that cannot be positioned yet. It stays focusable, unlike `visibility`. */
export function applyPanelHold(panel: HTMLElement | null | undefined): void {
  if (!library && panel) panel.style.clipPath = HELD;
}

/** Shows a panel hidden by `applyPanelHold`. */
export function applyPanelRelease(panel: HTMLElement | null | undefined): void {
  if (panel?.style.clipPath === HELD) panel.style.clipPath = '';
}

/**
 * `autoUpdate` that also works before the library arrives: `update` runs at
 * once (it must wait for or skip the library) and tracking starts on arrival.
 */
export function syncWithAnchor(
  ...[reference, floating, update, options]: Parameters<
    FloatingLibrary['autoUpdate']
  >
): () => void {
  if (library) return library.autoUpdate(reference, floating, update, options);
  let dispose: (() => void) | undefined;
  let isStopped = false;
  update();
  void loadFloatingLibrary().then((loaded) => {
    if (!isStopped)
      dispose = loaded.autoUpdate(reference, floating, update, options);
  });
  return () => {
    isStopped = true;
    // Closed before arrival: the panel may be shown again without a position update.
    applyPanelRelease(floating);
    dispose?.();
  };
}
