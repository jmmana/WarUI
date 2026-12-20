import type { MultiSelectHost } from './multi-select-host.js';
import type { WarMultiSelect } from './war-multi-select.js';

/** Executes undo for WarMultiSelect. */
export function undo(host: MultiSelectHost): boolean {
  const previous = host.past.pop();
  if (!previous) return false;
  host.future.push(host.model.values);
  host.restoring = true;
  host.model.setValue(previous, { force: true, reason: 'api' });
  host.restoring = false;
  return true;
}

/** Executes redo for WarMultiSelect. */
export function redo(host: MultiSelectHost): boolean {
  const next = host.future.pop();
  if (!next) return false;
  host.past.push(host.model.values);
  host.restoring = true;
  host.model.setValue(next, { force: true, reason: 'api' });
  host.restoring = false;
  return true;
}

/** Computes canUndo for WarMultiSelect. */
export function canUndo(host: MultiSelectHost): boolean {
  return host.past.length > 0;
}

/** Computes canRedo for WarMultiSelect. */
export function canRedo(host: MultiSelectHost): boolean {
  return host.future.length > 0;
}
