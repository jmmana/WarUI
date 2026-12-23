/** Debounce (`debounce-ms`, `debounce-mode`: `leading`, `trailing`, `both`) of the activation handler. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import type { WarButton } from '../war-button.js';

interface Debounce {
  timer?: ReturnType<typeof setTimeout>;
  run?: () => void;
}

const DEBOUNCES = new WeakMap<WarButton, Debounce>();

/** Runs or delays the activation according to the debounce policy. */
export function handleDebouncedActivation(host: WarButton, run: () => void): void {
  const { debounceMs, debounceMode } = host;
  if (!(debounceMs > 0)) {
    run();
    return;
  }
  let debounce = DEBOUNCES.get(host);
  if (!debounce) DEBOUNCES.set(host, (debounce = {}));
  const leading = debounce.timer === undefined;
  clearTimeout(debounce.timer);
  if (leading && debounceMode !== 'trailing') run();
  else if (debounceMode !== 'leading') debounce.run = run;
  debounce.timer = setTimeout(() => {
    const last = debounce.run;
    debounce.timer = debounce.run = undefined;
    last?.();
  }, debounceMs);
}

/** Loads activation and drops a waiting run on disconnect. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {
    hostDisconnected() {
      clearTimeout(DEBOUNCES.get(host)?.timer);
      DEBOUNCES.delete(host);
    },
  };
}
