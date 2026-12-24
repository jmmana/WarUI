/** `exportHistory` and `importHistory`: the steps as data to keep. */
import { devWarn } from '../../base/dev-warn.js';
import { createTurn, isQueueing } from './async-queue.js';
import { getState, type Edit } from './grid-state.js';
import { getAdapter } from './history-adapter.js';
import { emitHistory } from './history-events.js';
import { formatStep, getStepTime } from './history-labels.js';
import { createSteps } from './history-import.js';
import { applyHistoryLimit } from './history-limit.js';
import { closeMerge } from './history-merge.js';
import { getHistoryOptions, hasHistory } from './history-options.js';
import { isSecret } from './history-value.js';
import { isDirty } from './grid-reports.js';
import { createPublicPath } from './object-path.js';
import { getCopy } from './property-changing.js';
import type {
  WarPropertyHistoryExport,
  WarPropertyHistoryExportChange,
  WarPropertyHistoryExportEntry,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** True when the value at `path` is, or holds, a password. */
function hasSecret(
  host: WarPropertyGrid,
  path: readonly string[],
  value: unknown,
  seen = new Set<unknown>(),
): boolean {
  if (isSecret(host, path)) return true;
  if (typeof value !== 'object' || value === null || seen.has(value))
    return false;
  seen.add(value);
  return Object.entries(value).some(([key, one]) =>
    hasSecret(host, [...path, key], one, seen),
  );
}

/** The path of the first write of the step that must not leave the grid. */
function getSecretPath(
  host: WarPropertyGrid,
  step: readonly Edit[],
): readonly string[] | undefined {
  return step.find((edit) =>
    [...edit.before, ...edit.after, edit.list?.item].some(
      (value) => edit.secret || hasSecret(host, edit.path, value),
    ),
  )?.path;
}

/** One write as data; `serializeValue` turns each value. */
function createChange(
  host: WarPropertyGrid,
  edit: Edit,
): WarPropertyHistoryExportChange {
  const [target] = getState(host).targets;
  const path = createPublicPath(target, edit.path);
  const { serializeValue } = getHistoryOptions(host);
  const format = (value: unknown) =>
    value !== undefined && serializeValue
      ? serializeValue(value, path)
      : getCopy(value);
  const { before, after, skip, list } = edit;
  const many = getState(host).targets.length > 1;
  // A list operation that kept no lists has no values of its own.
  const values = before.length
    ? many
      ? { oldValues: before.map(format), newValues: after.map(format) }
      : { oldValue: format(before[0]), newValue: format(after[0]) }
    : {};
  return {
    path,
    ...values,
    ...(skip && { skip: [...skip] }),
    ...(list && { list: { ...list, item: format(list.item) } }),
  };
}

/** The steps, the oldest first, and how many of them are applied. */
export function getHistoryExport(
  host: WarPropertyGrid,
): WarPropertyHistoryExport {
  const entries: WarPropertyHistoryExportEntry[] = [];
  let index = 0;
  if (hasHistory(host) && !getAdapter(host)) {
    const { past, future } = getState(host);
    const { serializeValue } = getHistoryOptions(host);
    [...past, ...[...future].reverse()].forEach((step, i) => {
      const secret = serializeValue ? undefined : getSecretPath(host, step);
      if (secret) {
        devWarn(
          host.localName,
          `"${secret.join('.')}" holds a password: its step is not exported.`,
        );
        return;
      }
      if (i < past.length) index += 1;
      entries.push({
        label: formatStep(host, step),
        timestamp: getStepTime(step),
        changes: step.map((edit) => createChange(host, edit)),
      });
    });
  }
  return { version: 1, index, entries };
}

/** Replaces the steps with the imported ones; false without history. */
function applySteps(host: WarPropertyGrid, data: unknown): boolean {
  const state = getState(host);
  if (!hasHistory(host) || getAdapter(host) || state.batch) return false;
  if (state.transaction || state.group) {
    devWarn(host.localName, 'History is not imported inside a transaction.');
    return false;
  }
  // Everything is read and checked first: all of it, or nothing.
  const { steps, index } = createSteps(host, data);
  const wasDirty = isDirty(host);
  closeMerge(host);
  state.drafts.clear();
  state.past = steps.slice(0, index);
  state.future = steps.slice(index).reverse();
  if (state.saved)
    state.saved = wasDirty ? { isLost: true } : { step: state.past.at(-1) };
  applyHistoryLimit(host);
  emitHistory(host, 'import');
  host.requestUpdate();
  return true;
}

/** Puts exported steps back, in its turn; the values are not written. */
export function handleImport(
  host: WarPropertyGrid,
  data: unknown,
): boolean | Promise<boolean> {
  return isQueueing(host)
    ? createTurn(host, () => applySteps(host, data))
    : applySteps(host, data);
}
