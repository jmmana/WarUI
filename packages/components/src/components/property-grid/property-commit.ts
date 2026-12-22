/** Writing values: veto, validation, the objects, history and events. */
import { getPath, createSnapshot, setPath, isEqual } from './object-path.js';
import { formatScalar } from './property-infer.js';
import type {
  WarPropertyChangeSource,
  WarPropertyDescriptor,
  WarPropertyDescriptors,
} from './property-grid-types.js';
import { getRowId, getState, type Edit, type GridState } from './grid-state.js';
import { getValueMessage } from './property-validation.js';
import type { GridContext } from './features/grid.js';

const HISTORY_LIMIT = 100;

/** The descriptor at a path, following nested and item descriptors. */
export function resolveDescriptor(
  descriptors: WarPropertyDescriptors | undefined,
  path: readonly string[],
): WarPropertyDescriptor {
  let found: WarPropertyDescriptor = { properties: descriptors };
  for (const key of path) {
    const { properties, items } = found;
    found =
      items ??
      (properties && Object.hasOwn(properties, key) ? properties[key]! : {});
  }
  return found;
}

/** Writes one value per object; false when a setter refused. */
function setTargets(
  { host }: GridContext,
  state: GridState,
  path: readonly string[],
  values: readonly unknown[],
): boolean {
  const mutate = host.updateStrategy === 'mutate';
  let next: object[];
  try {
    next = state.targets.map((target, index) =>
      setPath(target, path, values[index], mutate),
    );
  } catch {
    return false;
  }
  // Known before the host gets them, so they do not start a new history.
  state.targets = next;
  if (host.objects?.length) host.objects = next;
  else host.value = next[0];
  host.requestUpdate();
  return true;
}

/** Sends `war-change`, writes, and sends `war-value-change`. */
function applyChange(
  context: GridContext,
  edit: Edit,
  source: WarPropertyChangeSource,
): boolean {
  const state = getState(context.host);
  const { path, after } = edit;
  const mixed = edit.before.some((v) => !isEqual(v, edit.before[0]));
  const accepted = context.emit(
    'change',
    {
      path,
      oldValue: mixed ? undefined : edit.before[0],
      value: after[0],
      source,
    },
    { cancelable: true },
  );
  if (!accepted || !setTargets(context, state, path, after)) {
    context.host.requestUpdate();
    return false;
  }
  const { host } = context;
  context.emit('value-change', {
    value: host.objects?.length ? host.objects : host.value,
    path,
  });
  return true;
}

/** Applies a new edit and puts it in the history. */
function applyEdit(
  context: GridContext,
  edit: Edit,
  source: WarPropertyChangeSource,
): boolean {
  const state = getState(context.host);
  state.drafts.delete(getRowId(edit.path));
  if (edit.before.every((v, i) => Object.is(v, edit.after[i]))) {
    context.host.requestUpdate();
    return true;
  }
  if (!applyChange(context, edit, source)) return false;
  state.past = [...state.past.slice(1 - HISTORY_LIMIT), [edit]];
  state.future = [];
  return true;
}

/**
 * Writes the same value into every object. An invalid value is not written:
 * the typed text stays in the editor with its message.
 */
export function applyValue(
  context: GridContext,
  path: readonly string[],
  value: unknown,
  source: WarPropertyChangeSource,
  typed?: string,
): boolean {
  const state = getState(context.host);
  const descriptor = resolveDescriptor(context.host.descriptors, path);
  for (const target of state.targets) {
    const message = getValueMessage(value, descriptor, target, context.text);
    if (!message) continue;
    state.drafts.set(getRowId(path), {
      text: typed ?? formatScalar(value),
      message,
    });
    context.host.requestUpdate();
    return false;
  }
  const before = state.targets.map((target) => getPath(target, path));
  const after = state.targets.map(() => value);
  return applyEdit(context, { path, before, after }, source);
}

/** The default of a property, or the value each object was given. */
function getOriginals(
  context: GridContext,
  path: readonly string[],
): readonly unknown[] {
  const state = getState(context.host);
  const { defaultValue } = resolveDescriptor(context.host.descriptors, path);
  return state.baselines.map((baseline) =>
    createSnapshot(defaultValue ?? getPath(baseline, path)),
  );
}

/** Restores one property in every object. */
export function applyDefault(
  context: GridContext,
  path: readonly string[],
): boolean {
  const state = getState(context.host);
  const before = state.targets.map((target) => getPath(target, path));
  const after = getOriginals(context, path);
  if (before.every((value, i) => isEqual(value, after[i]))) {
    state.drafts.delete(getRowId(path));
    context.host.requestUpdate();
    return true;
  }
  return applyEdit(context, { path, before, after }, 'reset');
}

/** Takes back or repeats one step; a canceled one stays where it was. */
export function applyHistory(
  context: GridContext,
  direction: 'undo' | 'redo',
): boolean {
  const state = getState(context.host);
  const undo = direction === 'undo';
  const edits = (undo ? state.past : state.future).at(-1);
  if (!edits) return false;
  state.drafts.clear();
  for (const edit of undo ? [...edits].reverse() : edits) {
    const next = undo
      ? { path: edit.path, before: edit.after, after: edit.before }
      : edit;
    if (!applyChange(context, next, direction)) return false;
  }
  (undo ? state.past : state.future).pop();
  (undo ? state.future : state.past).push(edits);
  return true;
}
