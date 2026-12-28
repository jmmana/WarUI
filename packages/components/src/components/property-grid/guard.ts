/** `replaceData` and the page guard: unsaved changes are not lost silently. */
import { devWarn } from '../../base/dev-warn.js';
import { handleAccept } from './baseline.js';
import { applyPending } from './batch.js';
import { getDirtyPaths, isDirty } from './grid-reports.js';
import { getState } from './grid-state.js';
import { getDialogAnswer } from './guard-dialog.js';
import type {
  WarPropertyGuardChoice,
  WarPropertyGuardRequest,
  WarPropertyReplaceOptions,
} from './guard-types.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** Closes the open prompt of a grid, which cancels its replacement. */
const prompts = new WeakMap<WarPropertyGrid, () => void>();
/** The grids asked to guard the page even with the guard off. */
const unloadAsked = new WeakSet<WarPropertyGrid>();
const unloadListeners = new WeakMap<
  WarPropertyGrid,
  (event: BeforeUnloadEvent) => void
>();

/** The browser shows its own text: a page cannot choose it. */
const handleUnload = (event: BeforeUnloadEvent): void => {
  event.preventDefault();
  event.returnValue = '';
};

/** Listens for the page closing only while there is something to lose. */
export function applyUnloadGuard(host: WarPropertyGrid): void {
  const isWanted =
    host.isConnected &&
    (host.guardUnsavedChanges || unloadAsked.has(host)) &&
    isDirty(host);
  const listener = unloadListeners.get(host);
  if (isWanted === Boolean(listener)) return;
  if (listener) {
    window.removeEventListener('beforeunload', listener);
    unloadListeners.delete(host);
  } else {
    // One function by grid: the same one would be added only once.
    const own = (event: BeforeUnloadEvent) => handleUnload(event);
    window.addEventListener('beforeunload', own);
    unloadListeners.set(host, own);
  }
}

/** The grid left the page: no listener and no open prompt stay. */
export function closeGuard(host: WarPropertyGrid): void {
  applyUnloadGuard(host);
  prompts.get(host)?.();
}

/** Guards the page against closing with changes; `false` stops it. */
export function applyUnloadRequest(
  context: GridContext,
  isOn: boolean = true,
): boolean {
  if (isOn) unloadAsked.add(context.host);
  else unloadAsked.delete(context.host);
  applyUnloadGuard(context.host);
  return true;
}

/** The answer of the app's prompt or of the dialog; a failure cancels. */
async function getChoice(
  context: GridContext,
  request: WarPropertyGuardRequest,
): Promise<WarPropertyGuardChoice> {
  const { host } = context;
  const asked = host.guardPrompt
    ? undefined
    : getDialogAnswer(context, request.paths.length);
  let stop: () => void = () => undefined;
  const stopped = new Promise<WarPropertyGuardChoice>((resolve) => {
    stop = () => {
      asked?.close();
      resolve('cancel');
    };
  });
  prompts.set(host, stop);
  try {
    const answer = asked ? asked.answer : host.guardPrompt!(request);
    return await Promise.race([answer, stopped]);
  } catch (error) {
    devWarn(host.localName, `guardPrompt failed: ${String(error)}`);
    return 'cancel';
  } finally {
    prompts.delete(host);
  }
}

/** Binds other data the way the grid was bound. */
function applyData(host: WarPropertyGrid, data: object): boolean {
  if (host.objects?.length && Array.isArray(data))
    host.objects = data as object[];
  else host.value = data;
  return true;
}

/** Writes what waits and takes it as saved; false when a write is refused. */
function applySave(context: GridContext): boolean {
  if (getState(context.host).pending.size && !applyPending(context))
    return false;
  handleAccept(context.host);
  return true;
}

/** Asks first when the grid is guarded and dirty, then binds. */
async function applyAnswered(
  context: GridContext,
  request: WarPropertyGuardRequest,
): Promise<boolean> {
  const { host } = context;
  const before = getState(host).baselines;
  const choice = await getChoice(context, request);
  // Other data came meanwhile: the answer was about something else.
  if (choice === 'cancel' || getState(host).baselines !== before) return false;
  if (choice === 'save' && !applySave(context)) return false;
  return applyData(host, request.data);
}

/** Binds other data; false when cancelled. */
export function applyReplacement(
  context: GridContext,
  data: object,
  { force }: WarPropertyReplaceOptions = {},
): boolean | Promise<boolean> {
  const { host } = context;
  if (typeof data !== 'object' || data === null) return false;
  if (host.store) {
    devWarn(host.localName, 'replaceData: the store owns the data.');
    return false;
  }
  if (force) return applyData(host, data);
  if (prompts.has(host)) return false;
  const paths = isDirty(host)
    ? (getDirtyPaths(host, { format: 'dot' }) as readonly string[])
    : [];
  const request: WarPropertyGuardRequest = { data, paths: [...paths] };
  const isAllowed = context.emit('before-data-replace', request, {
    cancelable: true,
  });
  if (!isAllowed) return false;
  if (!host.guardUnsavedChanges || !isDirty(host)) return applyData(host, data);
  return applyAnswered(context, request);
}
