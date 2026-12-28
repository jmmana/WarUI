/** Writing through `descriptor.setValueAsync`: sent first, kept if accepted. */
import { LiveRegionController } from '../../controllers/live-region.js';
import { devWarn } from '../../base/dev-warn.js';
import { createSignal } from './abort-signals.js';
import { createTurn, isDirect } from './async-queue.js';
import { getPathDescriptor } from './host-descriptors.js';
import { createPublicPath, getPath } from './object-path.js';
import { formatName } from './property-infer.js';
import { resolveWithTimeout } from './lazy-values.js';
import { getRowId, getState, type Edit, type GridState } from './grid-state.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** True when the property of one of the edits is written through the app. */
export const hasSetter = (
  host: WarPropertyGrid,
  edits: readonly Edit[],
): boolean =>
  edits.some(({ path }) => getPathDescriptor(host, path).setValueAsync);

const regions = new WeakMap<WarPropertyGrid, LiveRegionController>();

/** The region for what cannot wait its turn. */
export function getAlertRegion(host: WarPropertyGrid): LiveRegionController {
  let region = regions.get(host);
  if (!region) {
    region = new LiveRegionController(host, { politeness: 'assertive' });
    regions.set(host, region);
  }
  return region;
}

/** Says at once, and in the event, that a write was not accepted. */
function emitFailure(
  context: GridContext,
  path: readonly string[],
  operation: 'record' | 'undo' | 'redo',
  error: unknown,
): void {
  const { host, text } = context;
  const region = getAlertRegion(host);
  const descriptor = getPathDescriptor(host, path);
  const name = descriptor.label ?? formatName(path.at(-1)!);
  region.announce(text('propertyGridSaveFailed', { name }));
  context.emit('history-operation-failed', {
    path: createPublicPath(context.host.getValue()!, path),
    operation,
    error,
  });
}

/** Sends the value of one edit to each object that takes it. */
async function applySentEdit(
  host: WarPropertyGrid,
  state: GridState,
  targets: readonly object[],
  { path, after, skip }: Edit,
): Promise<void> {
  const id = getRowId(path);
  const setter = getPathDescriptor(host, path).setValueAsync!;
  state.sending.set(id, { path, value: after[0] });
  host.requestUpdate();
  const controller = createSignal(host);
  try {
    const sent = targets.map(async (object, i) => {
      if (skip?.[i]) return;
      const at = createPublicPath(object, path);
      await setter(after[i], { object, path: at, signal: controller.signal });
    });
    await resolveWithTimeout(host, Promise.all(sent), controller);
  } finally {
    state.sending.delete(id);
    host.requestUpdate();
  }
}

/**
 * Sends the edits that need it, in order. When one is refused, those already
 * accepted are sent back and nothing is written here. False then.
 */
export async function applySend(
  context: GridContext,
  state: GridState,
  targets: readonly object[],
  edits: readonly Edit[],
  operation: 'record' | 'undo' | 'redo',
): Promise<boolean> {
  const { host } = context;
  const sent: Edit[] = [];
  for (const edit of edits) {
    if (!getPathDescriptor(host, edit.path).setValueAsync) continue;
    try {
      await applySentEdit(host, state, targets, edit);
      sent.push(edit);
    } catch (error) {
      for (const done of sent.reverse()) {
        const before = targets.map((target) => getPath(target, done.path));
        const back = { ...done, after: before };
        await applySentEdit(host, state, targets, back).catch(() => {});
      }
      emitFailure(context, edit.path, operation, error);
      return false;
    }
  }
  return true;
}

/**
 * The edit against what is there now: an undo, or other writes, may have come
 * while it waited. A list then keeps no operation.
 */
export function createCurrent(context: GridContext, edit: Edit): Edit {
  const { targets } = getState(context.host);
  const before = targets.map((target) => getPath(target, edit.path));
  return before.every((value, i) => Object.is(value, edit.before[i]))
    ? edit
    : { ...edit, before, list: undefined };
}

/** Sends the edit, and has `write` keep it once it is accepted. */
export function applySaved(
  context: GridContext,
  edit: Edit,
  write: (current: Edit) => boolean,
): boolean | Promise<boolean> {
  const { host } = context;
  const state = getState(host);
  if (state.batch || state.transaction) {
    devWarn(
      host.localName,
      `"${edit.path.join('.')}": setValueAsync cannot be in a transaction.`,
    );
    return false;
  }
  const save = async (): Promise<boolean> => {
    const { targets } = state;
    const current = createCurrent(context, edit);
    if (!(await applySend(context, state, targets, [current], 'record')))
      return false;
    return write(createCurrent(context, edit));
  };
  return isDirect(host) ? save() : createTurn(host, save);
}
