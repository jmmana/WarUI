/** Writing one edit into the objects, and telling the host about it. */
import { getRegion, isControlled, warnOnce } from './binding.js';
import {
  createPublicPath,
  getPath,
  isEqual,
  isLockedPath,
  setPath,
} from './object-path.js';
import { formatName, formatScalar } from './property-infer.js';
import type {
  ChangeRecord,
  WarPropertyChangeSource,
} from './property-grid-types.js';
import {
  getRowId,
  getState,
  getTargets,
  type Edit,
  type GridState,
} from './grid-state.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** In place only when asked, allowed and not owned by the host. */
function isInPlace(
  state: GridState,
  host: WarPropertyGrid,
  path: readonly string[],
): boolean {
  const locked = state.targets.some((target) => isLockedPath(target, path));
  if (locked) state.frozen = true;
  if (host.updateStrategy !== 'mutate' || isControlled(host)) return false;
  if (!locked) return true;
  warnOnce(
    state,
    host,
    'updateStrategy "mutate" cannot write a frozen object; it was copied.',
  );
  return false;
}

/** The next objects with the value written; undefined when a write failed. */
function createNext(
  state: GridState,
  host: WarPropertyGrid,
  path: readonly string[],
  values: readonly unknown[],
): object[] | undefined {
  const mutate = isInPlace(state, host, path);
  const define = host.writeVia === 'defineProperty';
  try {
    return state.targets.map((target, i) =>
      setPath(target, path, values[i], mutate, define),
    );
  } catch {
    return undefined;
  }
}

/** Keeps the next objects, unless the host owns them and must give them back. */
function storeNext(
  state: GridState,
  host: WarPropertyGrid,
  next: object[],
): void {
  if (isControlled(host)) {
    state.proposed = next;
    return;
  }
  // Known before the host gets them, so they do not start a new history.
  state.targets = next;
  if (host.objects?.length) host.objects = next;
  else if (host.value !== undefined) host.value = next[0];
  else host.heldValue = next[0];
}

/** After a controlled host had its turn: says so when it kept its own value. */
function checkRejection(
  context: GridContext,
  path: readonly string[],
  proposed: unknown,
): void {
  setTimeout(() => {
    const value = getPath(getTargets(context.host)[0], path);
    if (isEqual(value, proposed)) return;
    getRegion(context.host).announce(
      context.text('propertyGridReverted', {
        name: formatName(path.at(-1)!),
        value: formatScalar(value) || context.text('propertyGridNone'),
      }),
    );
    context.host.requestUpdate();
  });
}

/** `onPropertyChange`, then `war-value-change` and `onValueChange`. */
function sendChange(
  context: GridContext,
  edit: Edit,
  next: readonly object[],
  record: ChangeRecord,
): void {
  const { host } = context;
  const value = host.objects?.length ? next : next[0];
  host.onPropertyChange?.(record);
  context.emit('value-change', { value, path: record.path });
  const [written] = edit.after;
  host.onValueChange?.(
    host.emitMode === 'updater'
      ? (previous: object) => setPath(previous, edit.path, written, false)
      : value,
    record,
  );
}

/** Sends `war-change`, writes, and reports the change. */
export function applyChange(
  context: GridContext,
  edit: Edit,
  source: WarPropertyChangeSource,
): boolean {
  const { host } = context;
  const state = getState(host);
  const { path, after } = edit;
  const mixed = edit.before.some((v) => !isEqual(v, edit.before[0]));
  const prev = mixed ? undefined : edit.before[0];
  const accepted = context.emit(
    'change',
    { path, oldValue: prev, value: after[0], source },
    { cancelable: true },
  );
  const next = accepted ? createNext(state, host, path, after) : undefined;
  host.requestUpdate();
  if (!next) return false;
  const controlled = isControlled(host);
  storeNext(state, host, next);
  const written = getPath(next[0], path);
  const id = getRowId(path);
  if (state.sent.has(id)) state.sent.set(id, written);
  sendChange(context, edit, next, {
    path: createPublicPath(next[0], path),
    prev,
    next: written,
    source,
    root: host.objects?.length ? next : next[0],
  });
  if (controlled) checkRejection(context, path, written);
  return true;
}
