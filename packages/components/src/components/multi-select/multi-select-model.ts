import type { MultiSelectHost } from './multi-select-host.js';
import type { MultiChange } from '@warlockcode/warui-core/listbox/multi-value-model';
import { multiSelectSortSelected } from './ms-option-view.js';
import { multiSelectEnforceGroupLimits } from './ms-tree.js';
import { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import { labelOf } from './multi-select-accessibility.js';
import { syncForm } from './multi-select-form.js';
import { getGroupOfValue } from './multi-select-groups.js';
import { canonicalValue, isLockedValue } from './multi-select-selection.js';

/** Executes createModel for WarMultiSelect. */
export function createModel(host: MultiSelectHost): MultiValueModel<unknown> {
  return new MultiValueModel<unknown>({
    ...(host.maxSelected !== undefined && host.maxBehavior !== 'flag'
      ? { maxSelected: host.maxSelected }
      : {}),
    ...(host.minSelected !== undefined
      ? { minSelected: host.minSelected }
      : {}),
    serializeMode: host.serializeMode,
    delimiter: host.delimiter,
    reorderable: host.reorderable,
    locked: (value: unknown) => isLockedValue(host, value),
    orphans: host.orphans,
    ...(host.beforeChange ||
    Object.keys(host.groupLimits).length > 0 ||
    host.selectedSort !== 'insertion'
      ? {
          beforeChange: (change: { value: readonly unknown[]; previousValue: readonly unknown[]; reason: string }) => resolveChange(host, change),
        }
      : {}),
    ...((host.isOptionEqual ?? host.valueEquals)
      ? { valueKey: (v: unknown) => canonicalValue(host, v) }
      : {}),
    onChange: (change) => handleChange(host, change),
    onLimitReached: ({ kind, limit }) => {
      host.emit('limit', { kind, limit });
    },
  });
}

/** Applies the group limits, the user hook and the sort order to a pending change. */
function resolveChange(
  host: MultiSelectHost,
  change: { value: readonly unknown[]; previousValue: readonly unknown[]; reason: string },
) {
    const limited = multiSelectEnforceGroupLimits(
      change.previousValue,
      change.value,
      (v) => getGroupOfValue(host, v),
      host.groupLimits,
    );
    if (limited !== change.value) return false;
    const custom = host.beforeChange?.(change.value, {
      previous: change.previousValue,
      reason: change.reason,
    });
    if (custom === false) return false;
    const base = Array.isArray(custom) ? custom : change.value;
    const sorted = multiSelectSortSelected(
      base,
      host.selectedSort,
      (v) =>
        host.optionModel.options.findIndex(
          (o) => host.optionModel.committedOf(o) === v,
        ),
      (v) => labelOf(host, v),
    );
    return sorted === change.value ? undefined : sorted;
}

/** Executes handleChange for WarMultiSelect. */
export function handleChange(host: MultiSelectHost, change: MultiChange<unknown>): void {
  if (!host.restoring) {
    host.past.push(change.previousValue);
    if (host.past.length > 50) host.past.shift();
    host.future = [];
  }
  for (const r of change.removed) host.pendingControllers.get(r)?.abort();
  host.syncing = true;
  host.value = change.value;
  host.syncing = false;
  host.tick++;
  syncForm(host);
  if (host.silent) return;
  if (host.changeDepth >= host.maxReentrantDepth) {
    host.emit('reentrancy-error', { depth: host.changeDepth });
    return;
  }
  host.mark('change');
  if (host.emitPerItemEvents) {
    for (const v of change.added) host.emit('tag-add', { value: v });
    for (const v of change.removed) host.emit('tag-remove', { value: v });
  }
  if (host.coalesceChanges) {
    coalesceChange(host, change);
    return;
  }
  host.changeDepth++;
  emitChange(host, change);
}

/** Delays the change event and merges the changes that arrive meanwhile. */
export function coalesceChange(host: MultiSelectHost, change: MultiChange<unknown>) {
  const first = host.coalesced?.first ?? change.previousValue;
  clearTimeout(host.coalesced?.timer);
  const timer = setTimeout(() => {
    host.coalesced = undefined;
    const now = [...host.model.values];
    host.emit('change', {
      value: now,
      added: now.filter((v) => !first.includes(v)),
      removed: first.filter((v) => !now.includes(v)),
      reason: change.reason,
      coalesced: true,
    });
  }, host.changeThrottleMs);
  host.coalesced = { first, timer };
}

/** Emits the change event with the added and removed values. */
export function emitChange(host: MultiSelectHost, change: MultiChange<unknown>) {
  try {
    host.emit('change', {
      value: [...change.value],
      added: [...change.added],
      removed: [...change.removed],
      reason: change.reason,
      ...(host.valueMode === 'option'
        ? {
            options: change.value.map(
              (v) => host.optionModel.find(v)?.item ?? v,
            ),
          }
        : {}),
    });
  } finally {
    host.changeDepth--;
  }
}
