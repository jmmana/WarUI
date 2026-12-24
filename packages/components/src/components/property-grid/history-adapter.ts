/** `history.adapter`: the app keeps the steps; the grid writes them. */
import { devWarn } from '../../base/dev-warn.js';
import { createTurn, isDirect } from './async-queue.js';
import { hasSetter } from './async-write.js';
import { emitWarningOnce } from './binding.js';
import { isAllowed } from './history-conflict.js';
import { applyRemote } from './history-step.js';
import { getState, type Edit } from './grid-state.js';
import { applyClear, applyWrite } from './history.js';
import { emitAnnouncement } from './history-announce.js';
import { createStored } from './history-collections.js';
import { createEntry } from './history-entries.js';
import { setLabel, setStepTime } from './history-labels.js';
import { getHistoryOptions, hasHistory } from './history-options.js';
import { getAwayOwner, setStepOwner } from './history-owners.js';
import type { GridContext } from './features/grid.js';
import type {
  WarPropertyHistoryAdapter,
  WarPropertyHistoryCommand,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const IGNORED = [
  'limit',
  'mergeWindowMs',
  'showPanel',
  'resetOn',
  'perObject',
  'keepOnReplace',
] as const;

interface Followed {
  readonly adapter: WarPropertyHistoryAdapter;
  readonly stop: () => void;
}

const followed = new WeakMap<WarPropertyGrid, Followed>();

/** The manager of the app, unless history is off. */
export const getAdapter = (
  host: WarPropertyGrid,
): WarPropertyHistoryAdapter | undefined =>
  hasHistory(host) ? getHistoryOptions(host).adapter : undefined;

/** An adapter that throws must not break the grid. */
function handleFailure(
  host: WarPropertyGrid,
  what: string,
  error: unknown,
): void {
  emitWarningOnce(
    getState(host),
    host,
    `history.adapter.${what} threw: ${String(error)}`,
  );
}

/** Listens to the adapter of the grid, and stops when it goes. */
export function updateSubscription(host: WarPropertyGrid): void {
  const adapter = host.isConnected ? getAdapter(host) : undefined;
  const now = followed.get(host);
  if (now?.adapter === adapter) return;
  now?.stop();
  followed.delete(host);
  if (!adapter) return;
  let stop = (): void => {};
  try {
    stop = adapter.subscribe(() => host.requestUpdate()) ?? stop;
  } catch (error) {
    handleFailure(host, 'subscribe', error);
  }
  followed.set(host, { adapter, stop });
  const options = getHistoryOptions(host);
  const unused = IGNORED.filter((name) => options[name] !== undefined);
  if (unused.length)
    devWarn(
      host.localName,
      `with history.adapter these are ignored: ${unused.join(', ')}.`,
    );
  // The built-in steps are not used; old ones would be stale later.
  applyClear(host);
  host.requestUpdate();
}

const getContext = (host: WarPropertyGrid): GridContext =>
  (host as unknown as { createContext(): GridContext }).createContext();

/** Writes a command one way or the other, on the objects it was made on. */
function applyCommand(
  host: WarPropertyGrid,
  step: Edit[],
  direction: 'undo' | 'redo',
): boolean {
  const context = getContext(host);
  if (!isAllowed(context, [step], direction)) return false;
  const done = applyWrite(context, step, getAwayOwner(host, step), direction);
  if (done) emitAnnouncement(context, direction, direction, [step]);
  host.requestUpdate();
  return Boolean(done);
}

/** A step as the adapter keeps it; it lives on without the grid. */
function createCommand(
  host: WarPropertyGrid,
  step: Edit[],
): WarPropertyHistoryCommand {
  const { label, paths, changes } = createEntry(host, step, 'undo', 1);
  let isApplied = true;
  const apply = (direction: 'undo' | 'redo'): boolean => {
    if (!applyCommand(host, step, direction)) return false;
    isApplied = !isApplied;
    return true;
  };
  const send = async (direction: 'undo' | 'redo'): Promise<boolean> => {
    if (isApplied === (direction === 'redo')) return true;
    const context = getContext(host);
    if (!(await applyRemote(context, step, direction))) return false;
    return apply(direction);
  };
  const run = (direction: 'undo' | 'redo'): boolean | Promise<boolean> => {
    if (hasSetter(host, step)) {
      if (isDirect(host)) return send(direction);
      return createTurn(host, () => send(direction));
    }
    return isApplied === (direction === 'redo') || apply(direction);
  };
  return Object.freeze({
    label,
    paths,
    changes,
    source: host,
    apply: () => run('redo'),
    revert: () => run('undo'),
  });
}

/** Hands the adapter one command for the edits. */
export function createRecord(
  host: WarPropertyGrid,
  edits: readonly Edit[],
  label?: string,
): void {
  const adapter = getAdapter(host)!;
  updateSubscription(host);
  const step = edits.map((edit) => createStored(host, edit));
  if (label) setLabel(step, label);
  setStepTime(step);
  setStepOwner(host, step);
  const { scope } = getHistoryOptions(host);
  try {
    const command = createCommand(host, step);
    if (scope === 'local') adapter.record(command, scope);
    else adapter.record(command);
  } catch (error) {
    handleFailure(host, 'record', error);
  }
}

/** A command for the edits; a group gives them all when it ends. */
export function handleRecord(
  host: WarPropertyGrid,
  edits: Edit[],
  label?: string,
): void {
  const { group } = getState(host);
  if (group) (group.pending ??= []).push(...edits);
  else createRecord(host, edits, label);
}

/** The grid as `source` in local scope; warns when the adapter has no way. */
function getSource(
  host: WarPropertyGrid,
  name: keyof WarPropertyHistoryAdapter,
): HTMLElement | undefined {
  if (getHistoryOptions(host).scope !== 'local') return undefined;
  // How many parameters it declares says whether it reads the source.
  if (getAdapter(host)![name].length > 0) return host;
  emitWarningOnce(
    getState(host),
    host,
    'history.scope is local but the adapter takes no source; using global.',
  );
  return undefined;
}

/** What the adapter says about undo or redo. */
export function canApplyAdapter(
  host: WarPropertyGrid,
  direction: 'undo' | 'redo',
): boolean {
  const adapter = getAdapter(host)!;
  const name = direction === 'undo' ? 'canUndo' : 'canRedo';
  try {
    return Boolean(adapter[name](getSource(host, name)));
  } catch (error) {
    handleFailure(host, name, error);
    return false;
  }
}

/** Asks the adapter to undo or redo. */
export async function applyAdapter(
  host: WarPropertyGrid,
  direction: 'undo' | 'redo',
): Promise<boolean> {
  const adapter = getAdapter(host)!;
  try {
    await adapter[direction](getSource(host, direction));
    return true;
  } catch (error) {
    handleFailure(host, direction, error);
    return false;
  }
}
