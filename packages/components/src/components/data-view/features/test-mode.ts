/** Test mode and the settled signal, loaded by `testMode`, `onSettled` or `whenSettled()`. */
import type { WarFeatureController } from '../../../base/features.js';
import type { DataViewHost } from '../data-view-host.js';
import { TEST_MODE_STYLES, getSettled } from '../testmode.js';

export { getSettled };

const SETTLED = 'data-wdv-settled';
const FAILED = 'data-wdv-settled-error';

/** Creates the controller that keeps the settled attributes and calls `onSettled`. */
export function createController(host: DataViewHost): WarFeatureController {
  let generation = 0;
  let style: HTMLStyleElement | undefined;
  let isApplied = false;
  const isTracked = (): boolean => Boolean(host.testMode || host.onSettled);
  const applyMode = (): void => {
    const on = Boolean(host.testMode);
    if (on && !style) {
      style = document.createElement('style');
      style.textContent = TEST_MODE_STYLES;
      host.renderRoot.append(style);
    } else if (!on) {
      style?.remove();
      style = undefined;
    }
    // Cached items were formatted for the other mode.
    if (on === isApplied) return;
    isApplied = on;
    host.rowCache.clear();
    host.requestUpdate();
  };
  const publish = async (run: number): Promise<void> => {
    const result = await getSettled(host);
    if (run !== generation || !isTracked()) return;
    host.setAttribute(SETTLED, 'true');
    host.toggleAttribute(FAILED, result.error);
    host.onSettled?.(result);
  };
  return {
    hostUpdate() {
      generation += 1;
      if (isTracked()) host.setAttribute(SETTLED, 'false');
      else {
        host.removeAttribute(SETTLED);
        host.removeAttribute(FAILED);
      }
    },
    hostUpdated() {
      applyMode();
      if (isTracked()) void publish(generation);
    },
  };
}
