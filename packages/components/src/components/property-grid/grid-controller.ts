/** What the grid does between renders when its settings change. */
import { checkOwnership, getRegion } from './binding.js';
import { getState } from './grid-state.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** Text typed before a change of mode is committed under the old one. */
function commitTyped(host: WarPropertyGrid): void {
  const state = getState(host);
  const typed = state.typing;
  state.typing = undefined;
  if (typed?.isConnected) typed.dispatchEvent(new Event('change'));
}

/** One per grid: mode switches and ownership warnings. */
export function createController(host: WarPropertyGrid) {
  // Made now, so that the first announcement already has its region.
  getRegion(host);
  return {
    willUpdate(): void {
      const state = getState(host);
      checkOwnership(state, host);
      if (state.mode && state.mode !== host.bindingMode) commitTyped(host);
      state.mode = host.bindingMode;
    },
  };
}
