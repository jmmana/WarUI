/**
 * A development overlay over `war-video-player`. It is not part of the player
 * or of the package entry: a bundle holds it only if it imports this module.
 *
 * ```ts
 * import { toggleDebugOverlay } from '@warlockcode/warui/components/video-player/debug-overlay';
 * // A developer shortcut: Alt+Shift+D.
 * addEventListener('keydown', (event) => {
 *   if (event.altKey && event.shiftKey && event.code === 'KeyD')
 *     toggleDebugOverlay(document.querySelector('war-video-player')!);
 * });
 * ```
 */
import { createLedger } from './debug-overlay-ledger.js';
import {
  DEBUG_METRICS,
  createProbe,
  type WarVideoDebugMetric,
} from './debug-overlay-probe.js';
import {
  createView,
  type WarVideoDebugPosition,
} from './debug-overlay-view.js';
import type { WarVideoPlayer } from './war-video-player.js';

export { getDebugResources } from './debug-overlay-ledger.js';
export type { WarVideoDebugResources } from './debug-overlay-ledger.js';
export { DEBUG_METRICS };
export type { WarVideoDebugMetric, WarVideoDebugPosition };

export interface WarVideoDebugOptions {
  /** Corner of the player that holds the overlay. */
  position: WarVideoDebugPosition;
  /** Rows shown below the state row. */
  metrics: readonly WarVideoDebugMetric[];
  /** Exposes the overlay to screen readers as a labelled region. */
  accessible: boolean;
  /** Milliseconds between two redraws; at least 100. */
  interval: number;
  /** Reports the data saver profile as simulated. */
  dataSaver: boolean;
}

/** The options of an overlay that is turned on without its own. */
export const debugOverlay: WarVideoDebugOptions = {
  position: 'top-right',
  metrics: DEBUG_METRICS,
  accessible: false,
  interval: 500,
  dataSaver: false,
};

declare const process: { env: { NODE_ENV?: string } };

function isProduction(): boolean {
  try {
    // Bundlers replace this expression; without one `process` may not exist.
    return process.env.NODE_ENV === 'production';
  } catch {
    return false;
  }
}

/** A shorter interval would make the overlay the source of the jank. */
const MIN_INTERVAL = 100;

const running = new WeakMap<WarVideoPlayer, () => void>();

function openOverlay(
  player: WarVideoPlayer,
  options: WarVideoDebugOptions,
): () => void {
  if (isProduction())
    console.warn('WarUI: the video debug overlay is on in a production build.');
  const ledger = createLedger();
  ledger.track('overlays', () => running.delete(player));
  const probe = createProbe(player, ledger);
  const view = createView(player, ledger, options.position, options.accessible);
  const draw = () =>
    view.draw(probe.readRows(options.metrics, options.dataSaver));
  const interval = Number.isFinite(options.interval)
    ? Math.max(MIN_INTERVAL, options.interval)
    : 500;
  const timer = setInterval(draw, interval);
  ledger.track('timers', () => clearInterval(timer));
  const gone = { hostDisconnected: () => ledger.release() };
  player.addController(gone);
  ledger.track('controllers', () => player.removeController(gone));
  draw();
  return () => ledger.release();
}

/**
 * Turns the overlay of a rendered player on or off and returns whether it is
 * on. `show` forces one of the two; options given while it is on apply at once.
 * The overlay turns itself off when the player leaves the page.
 */
export function toggleDebugOverlay(
  player: WarVideoPlayer,
  show: boolean = !running.has(player),
  options: Partial<WarVideoDebugOptions> = {},
): boolean {
  running.get(player)?.();
  if (show && player.isConnected)
    running.set(player, openOverlay(player, { ...debugOverlay, ...options }));
  return running.has(player);
}
