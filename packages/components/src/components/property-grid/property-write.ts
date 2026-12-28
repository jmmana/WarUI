/** Writing edits into the objects, and telling the host about them. */
import { updateReplaced } from './contains.js';
import { getPathDescriptor } from './host-descriptors.js';
import { getRegion, isControlled, emitWarningOnce } from './binding.js';
import { updateInvalidated } from './computed.js';
import { updateSharedLinks } from './shared.js';
import { emitCollectionChanges } from './history-collections.js';
import { updateKnown } from './external.js';
import { getCopy, isAccepted } from './property-changing.js';
import { getOrigin, setStoreValue } from './store.js';
import {
  createNodeCopy,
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

let batches = 0;

/** A new id shared by the records of one batch. */
export const createBatchId = (): string => `batch-${++batches}`;

/** In place only when asked, allowed and not owned by the host. */
function isInPlace(
  state: GridState,
  host: WarPropertyGrid,
  edits: readonly Edit[],
): boolean {
  const locked = edits.some(({ path }) =>
    state.targets.some((target) => isLockedPath(target, path)),
  );
  if (locked) state.frozen = true;
  // A proxy has to be written itself, or its owner never hears of it.
  if (host.proxyMode) return true;
  if (host.updateStrategy !== 'mutate' || isControlled(host)) return false;
  if (!locked) return true;
  emitWarningOnce(
    state,
    host,
    'updateStrategy "mutate" cannot write a frozen object; it was copied.',
  );
  return false;
}

/** `target` without the property; throws when it stays. */
function createWithout(
  target: object,
  path: readonly string[],
  mutate: boolean,
): object {
  const at = path.slice(0, -1);
  const holder = (at.length ? getPath(target, at) : target) as object;
  const next = mutate ? holder : createNodeCopy(holder);
  if (!Reflect.deleteProperty(next, path.at(-1)!)) throw new Error('kept');
  if (mutate) return target;
  return at.length ? setPath(target, at, next, false, false) : next;
}

/** One object with every edit written; an edit may leave it as it is. */
export function createWritten(
  target: object,
  edits: readonly Edit[],
  index: number,
  mutate: boolean,
  define: boolean,
): object {
  return edits.reduce((next, edit) => {
    if (edit.skip?.[index]) return next;
    if (edit.removed || edit.gone?.[index])
      return createWithout(next, edit.path, mutate);
    const value = edit.after[index];
    const written = setPath(next, edit.path, value, mutate, define);
    return mutate ? written : updateSharedLinks(next, written, edit.path);
  }, target);
}

/** The next objects with the edits written; undefined when a write failed. */
function createNext(
  state: GridState,
  host: WarPropertyGrid,
  edits: readonly Edit[],
): object[] | undefined {
  const mutate = isInPlace(state, host, edits);
  const define = host.writeVia === 'defineProperty';
  try {
    return state.targets.map((target, i) =>
      createWritten(target, edits, i, mutate, define),
    );
  } catch {
    return undefined;
  }
}

/** What rows had read below a written path is read again. */
function applyHeld(
  state: GridState,
  next: object,
  edits: readonly Edit[],
): void {
  for (const { path } of edits) {
    const id = getRowId(path);
    const below = `${id.slice(0, -1)},`;
    for (const key of state.sent.keys())
      if (key.startsWith(below)) state.sent.delete(key);
    if (state.sent.has(id)) state.sent.set(id, getPath(next, path));
    // The grid's own write is not news about the focused row.
    if (state.editing?.id === id)
      state.seen = { id, value: getPath(next, path) };
  }
}

/** Keeps the next objects, unless the host owns them and must give them back. */
function applyNext(
  state: GridState,
  host: WarPropertyGrid,
  next: object[],
): void {
  // A store gets each edit and answers with its next snapshot.
  if (host.store) return;
  if (isControlled(host)) {
    state.proposed = next;
    return;
  }
  // Known before the host gets them, so they do not start a new history.
  state.targets = next;
  if (host.targets?.length) host.targets = next;
  else if (host.objects?.length) host.objects = next;
  else if (host.value !== undefined) host.value = next[0];
  else host.heldValue = next[0];
}

/** After a controlled host had its turn: says so when it kept its own value. */
function handleRejection(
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

interface Written {
  readonly edits: readonly Edit[];
  readonly next: readonly object[];
  readonly source: WarPropertyChangeSource;
  readonly batchId?: string;
}

/** One record per edit, or one per edited object when several are bound. */
function createRecords(context: GridContext, written: Written): ChangeRecord[] {
  const { edits, next, source } = written;
  const many = Boolean(
    context.host.targets?.length || context.host.objects?.length,
  );
  const batchId =
    written.batchId ?? (next.length > 1 ? createBatchId() : undefined);
  const root = many ? next : next[0];
  return edits.flatMap((edit) =>
    next.flatMap((object, i) =>
      edit.skip?.[i]
        ? []
        : [
            {
              path: createPublicPath(object, edit.path),
              prev: edit.before[i],
              next: getPath(object, edit.path),
              source,
              root,
              changeOrigin: getOrigin(context.host),
              ...(batchId && { batchId }),
              ...(many && { target: i }),
            },
          ],
    ),
  );
}

/** `onArrayChange` with `set` for each edited item of an array. */
function emitItemChanges(context: GridContext, written: Written): void {
  const { host } = context;
  const [first] = written.next;
  for (const { path, after } of written.edits) {
    const parent = path.slice(0, -1);
    if (!parent.length || !Array.isArray(getPath(first, parent))) continue;
    host.onArrayChange?.({
      type: 'set',
      path: createPublicPath(first, parent),
      index: Number(path.at(-1)),
      value: after[0],
    });
  }
}

/** `onPropertyChange`, then `war-value-change` and `onValueChange`. */
function emitChange(context: GridContext, written: Written): void {
  const { host } = context;
  const { edits, next } = written;
  const records = createRecords(context, written);
  emitItemChanges(context, written);
  emitCollectionChanges(context, written.edits, written.next[0]!);
  for (const record of records) host.onPropertyChange?.(record);
  const many = Boolean(host.targets?.length || host.objects?.length);
  const value = many ? next : next[0];
  const [first] = records;
  const meta = edits[0] && getPathDescriptor(host, edits[0].path).meta;
  context.emit('value-change', {
    ...(meta && { meta }),
    value,
    path: first?.path,
    key: edits[0]?.path.join('.'),
    source: written.source,
    targets: [...getState(host).targets],
    oldValue: getCopy(first?.prev),
    oldValues: edits[0]?.before.map(getCopy),
    newValue: first?.next,
    records,
    batchId: first?.batchId,
  });
  const define = host.writeVia === 'defineProperty';
  host.onValueChange?.(
    (host.emitMode === 'updater'
      ? (previous: object) => createWritten(previous, edits, 0, false, define)
      : value) as never,
    records.at(-1)!,
    records,
  );
}

/** Sends `war-change`, writes every edit at once, and reports the change. */
export function applyChanges(
  context: GridContext,
  edits: readonly Edit[],
  source: WarPropertyChangeSource,
  batchId?: string,
  veto: 'ask' | 'tell' | 'done' = 'ask',
): boolean {
  const { host } = context;
  const state = getState(host);
  // A rollback is told and cannot be canceled; a jump has asked already.
  const accepted =
    veto === 'done' || isAccepted(context, edits, source) || veto === 'tell';
  // The writes of one compound edit share the id of what holds them.
  const holder = state.transaction ?? state.group;
  const next = accepted ? createNext(state, host, edits) : undefined;
  // With `notifyVia: 'proxy'`, the proxy's owner asks for the next draw.
  if (host.notifyVia !== 'proxy') host.requestUpdate();
  if (!next) return false;
  updateReplaced(state, edits, next);
  const controlled = isControlled(host);
  applyNext(state, host, next);
  updateKnown(host, edits);
  applyHeld(state, next[0]!, edits);
  updateInvalidated(
    host,
    edits.map((edit) => edit.path),
  );
  if (host.store)
    for (const { path } of edits)
      setStoreValue(host, path, getPath(next[0], path));
  emitChange(context, {
    edits,
    next,
    source,
    batchId: batchId ?? holder?.batchId,
  });
  if (controlled)
    for (const { path } of edits)
      handleRejection(context, path, getPath(next[0], path));
  return true;
}
