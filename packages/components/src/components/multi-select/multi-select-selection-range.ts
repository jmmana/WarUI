import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectStep } from './ms-keys.js';
import { multiSelectRange } from './ms-scroll.js';
import { handleActivate, keySay } from './multi-select-keyboard.js';

/** Executes selectRange for WarMultiSelect. */
export function selectRange(host: MultiSelectHost, from: number, to: number): boolean {
  let changed = false;
  for (const i of multiSelectRange(from, to, host.results.length)) {
    const o = host.results[i];
    if (o && !o.disabled)
      changed =
        host.model.select(host.optionModel.committedOf(o), 'api') || changed;
  }
  host.requestUpdate();
  return changed;
}

/** Executes extendRange for WarMultiSelect. */
export function updateExtendRange(host: MultiSelectHost, direction: 1 | -1): void {
  const target = multiSelectStep(
    host.tracker.index,
    host.results.length,
    direction,
    host.disabledAt,
    false,
  );
  if (target < 0) return;
  if (host.rangeAnchor < 0) {
    host.rangeAnchor = Math.max(0, host.tracker.index);
    const first = host.results[host.rangeAnchor];
    host.rangeState = first
      ? !host.model.has(host.optionModel.committedOf(first))
      : true;
  }
  applyRange(host, host.rangeAnchor, target, host.rangeState);
  handleActivate(host, target);
  keySay(host, 'range', { n: host.model.size });
}

/** Executes applyRange for WarMultiSelect. */
export function applyRange(host: MultiSelectHost, from: number, to: number, state: boolean): void {
  for (const i of multiSelectRange(from, to, host.results.length)) {
    const o = host.results[i];
    if (!o || o.disabled) continue;
    const v = host.optionModel.committedOf(o);
    host.labelCache.set(v, o.label);
    if (state) host.model.select(v, 'select');
    else host.model.deselect(v, 'deselect');
  }
}
