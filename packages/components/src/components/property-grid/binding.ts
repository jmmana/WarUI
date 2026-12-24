/** How data flows between the grid and its host, and what it announces. */
import { LiveRegionController } from '../../controllers/live-region.js';
import { devWarn } from '../../base/dev-warn.js';
import type { GridState } from './grid-state.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The host owns the value: it gave `value` and takes the changes itself. */
export const isControlled = (host: WarPropertyGrid): boolean =>
  host.value !== undefined &&
  !host.objects?.length &&
  Boolean(host.controlled || host.onValueChange);

const regions = new WeakMap<WarPropertyGrid, LiveRegionController>();

/** The polite live region of one grid. */
export function getRegion(host: WarPropertyGrid): LiveRegionController {
  let region = regions.get(host);
  if (!region)
    regions.set(
      host,
      (region = new LiveRegionController(host, { debounce: 50 })),
    );
  return region;
}

/** Logs one development warning per grid. */
export function emitWarningOnce(
  state: GridState,
  host: WarPropertyGrid,
  message: string,
): void {
  if (state.warned.has(message)) return;
  state.warned.add(message);
  devWarn(host.localName, message);
}

/** Warns about mixing `value` with `defaultValue`, or changing who owns it. */
export function handleOwnership(state: GridState, host: WarPropertyGrid): void {
  if (host.value !== undefined && host.defaultValue !== undefined)
    emitWarningOnce(
      state,
      host,
      'value and defaultValue are both set; value is used.',
    );
  if (host.value === undefined && host.defaultValue === undefined) return;
  const mode = isControlled(host) ? 'controlled' : 'uncontrolled';
  if (state.ownership && state.ownership !== mode)
    emitWarningOnce(
      state,
      host,
      `the grid switched from ${state.ownership} to ${mode}.`,
    );
  state.ownership = mode;
}
