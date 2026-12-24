import { type WarDataViewSelectionOptions, commitSelection } from './selection.js';

type Key = string | number;


export interface WarDataViewBulkResult {
  succeeded?: Key[];
  failed?: Key[];
}


export interface WarDataViewBulkAction {
  id: string;
  label: string;
  /** Past tense for the summary, e.g. 'archived'. */
  doneLabel?: string;
  destructive?: boolean;
  /** true, false, or a string reason shown as the tooltip. */
  isEnabled?: (keys: Key[], items: unknown[]) => boolean | string;
}


export interface WarDataViewBulkContext {
  reportProgress(value: number): void;
}


declare module './selection.js' {
  interface WarDataViewSelectionOptions {
    bulkActions?: WarDataViewBulkAction[];
    /** Your own bar in place of the built-in one. */
    renderBulkBar?: (context: {
      count: number;
      keys: Key[];
      actions: WarDataViewBulkAction[];
      run(id: string): void;
      clear(): void;
    }) => unknown;
    bulkBarPosition?: 'top' | 'bottom-floating' | 'replace-header';
    overflowAfter?: number;
    confirmDestructive?: boolean;
    onBulkAction?: (
      action: WarDataViewBulkAction,
      keys: Key[],
      context: WarDataViewBulkContext,
    ) => void | WarDataViewBulkResult | Promise<void | WarDataViewBulkResult>;
    undoable?: boolean;
    undoTimeoutMs?: number;
    onUndo?: (keys: Key[], action: WarDataViewBulkAction) => void;
  }
}


export interface BulkHost extends HTMLElement {
  selectedKeys: Key[];
  selectionMode: string;
  selectionOptions?: WarDataViewSelectionOptions;
  getItemByKey?(key: Key): unknown;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}


interface BulkState {
  pending?: WarDataViewBulkAction;
  running?: WarDataViewBulkAction;
  progress?: number;
  summary?: string;
  failed?: boolean;
  undo?: { keys: Key[]; action: WarDataViewBulkAction; timer: number };
}

const states = new WeakMap<object, BulkState>();

export const stateOf = (host: object): BulkState => {
  let state = states.get(host);
  if (!state) states.set(host, (state = {}));
  return state;
};

export const bulkStateOf = (host: object): Readonly<BulkState> => stateOf(host);


/** The selected keys the actions apply to (loaded ones only). */
const targets = (host: BulkHost): Key[] => [...host.selectedKeys];


/** Enablement of an action: true, or the reason it is disabled. */
export function bulkEnablement(
  host: BulkHost,
  action: WarDataViewBulkAction,
): true | string {
  if (stateOf(host).running) return 'Another action is running';
  const keys = targets(host);
  const verdict = action.isEnabled?.(
    keys,
    keys.map((key) => host.getItemByKey?.(key)),
  );
  return verdict === undefined || verdict === true
    ? true
    : typeof verdict === 'string'
      ? verdict
      : 'Not available for this selection';
}


/** Starts an action; destructive ones wait for confirmBulkAction. */
export async function runBulkAction(
  host: BulkHost,
  id: string,
  confirmed = false,
): Promise<boolean> {
  const options = host.selectionOptions;
  const state = stateOf(host);
  const action = options?.bulkActions?.find((entry) => entry.id === id);
  if (!options || !action || state.running) return false;
  if (bulkEnablement(host, action) !== true) return false;
  if (
    action.destructive &&
    options.confirmDestructive !== false &&
    !confirmed
  ) {
    state.pending = action;
    host.requestUpdate();
    return false;
  }
  state.pending = undefined;
  await computeKeys(state, action, host, options);
  host.requestUpdate();
  return true;
}

/** Computes keys for runBulkAction. */
async function computeKeys(state: BulkState, action: WarDataViewBulkAction, host: BulkHost, options: WarDataViewSelectionOptions) {
  state.summary = undefined;
  state.running = action;
  state.progress = undefined;
  const keys = targets(host);
  host.requestUpdate();
  let result: void | WarDataViewBulkResult = undefined;
  let rejected = false;
  try {
    result = await options.onBulkAction?.(action, keys, {
      reportProgress: (value) => {
        state.progress = Math.max(0, Math.min(1, value));
        host.requestUpdate();
      },
    });
  } catch {
    rejected = true;
  }
  state.running = undefined;
  const failed = rejected
    ? keys
    : (result?.failed ?? []).filter((key) => keys.includes(key));
  const succeeded = rejected
    ? []
    : (result?.succeeded ?? keys.filter((key) => !failed.includes(key)));
  commitSelection(
    host as never,
    host.selectedKeys.filter((key) => !succeeded.includes(key)),
    'api',
    'bulk-action'
  );
  state.failed = failed.length > 0;
  state.summary = `${succeeded.length} ${action.doneLabel ?? action.label.toLowerCase()}${failed.length ? `, ${failed.length} failed` : ''}`;
  host.emit('bulk-action-complete', { action: action.id, succeeded, failed });
  if (options.undoable && succeeded.length) {
    window.clearTimeout(state.undo?.timer);
    state.undo = {
      keys: succeeded,
      action,
      timer: window.setTimeout(() => {
        state.undo = undefined;
        host.requestUpdate();
      }, options.undoTimeoutMs ?? 5000),
    };
  }
}
