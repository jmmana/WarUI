/** What the grid remembers about one element between renders. */
import { isControlled } from './binding.js';
import { createNodeCopy, createSnapshot } from './object-path.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** One write of one path: the values before and after, per edited object. */
export interface Edit {
  readonly path: readonly string[];
  readonly before: readonly unknown[];
  readonly after: readonly unknown[];
}

/** Text typed into an editor that was not accepted. */
export interface Draft {
  readonly text: string;
  readonly message: string;
}

export interface GridState {
  targets: readonly object[];
  /** Copies of the objects as given: what "changed" and "reset" compare with. */
  baselines: readonly object[];
  /** History steps, oldest first; one step may write several paths. */
  past: Edit[][];
  future: Edit[][];
  readonly drafts: Map<string, Draft>;
  /** Ids of closed categories. */
  readonly closed: Set<string>;
  /** Ids of open objects and arrays. */
  readonly open: Set<string>;
  /** Id of the row that takes the tab stop. */
  active: string;
  /** Id of a row to focus after the next render. */
  pendingFocus: string;
  /** Nodes made by custom editors, kept while their value does not change. */
  readonly nodes: Map<string, { key: unknown; node: unknown }>;
  /** What `oneWayToSource` rows show: read once, then only edits change it. */
  readonly sent: Map<string, unknown>;
  readonly warned: Set<string>;
  ownership: '' | 'controlled' | 'uncontrolled';
  /** The objects a controlled host was last asked to take. */
  proposed: readonly object[];
  /** True once a frozen or sealed object was bound and copied instead. */
  frozen: boolean;
  /** The last `bindingMode` and `discovery` seen, to act when they change. */
  mode: string;
  discovery: unknown;
  /** The editor holding text that was not committed yet. */
  typing: HTMLElement | undefined;
}

const states = new WeakMap<WarPropertyGrid, GridState>();

/** The id of the row of a path. */
export const getRowId = (path: readonly string[]): string =>
  JSON.stringify(path);

/** The objects being edited. */
export function getTargets(host: WarPropertyGrid): readonly object[] {
  if (host.objects?.length) return host.objects;
  const root = host.value !== undefined ? host.value : host.heldValue;
  return root ? [root] : [];
}

function createState(): GridState {
  return {
    targets: [],
    baselines: [],
    past: [],
    future: [],
    drafts: new Map(),
    closed: new Set(),
    open: new Set(),
    active: '',
    pendingFocus: '',
    nodes: new Map(),
    sent: new Map(),
    warned: new Set(),
    ownership: '',
    proposed: [],
    frozen: false,
    mode: '',
    discovery: undefined,
    typing: undefined,
  };
}

const isPlain = (value: unknown): boolean => {
  if (typeof value !== 'object' || value === null) return false;
  const prototype = Object.getPrototypeOf(value) as unknown;
  return prototype === Object.prototype || prototype === null;
};

/** `defaultValue` is copied once, so the given object is never shared. */
function copyDefault(host: WarPropertyGrid): void {
  if (host.heldValue && host.heldValue === host.defaultValue)
    host.heldValue = createSnapshot(host.heldValue, isPlain);
}

/** Starts over from other objects, unless they continue the same document. */
function applyTargets(
  state: GridState,
  host: WarPropertyGrid,
  targets: readonly object[],
): void {
  const kept =
    state.targets.length > 0 &&
    (isControlled(host) || host.bindingMode === 'oneWayToSource');
  state.targets = targets;
  state.nodes.clear();
  state.frozen ||= targets.some((target) => Object.isFrozen(target));
  if (kept) return;
  state.baselines = targets.map((target) =>
    createSnapshot(target, undefined, createNodeCopy),
  );
  state.past = [];
  state.future = [];
  state.drafts.clear();
  state.sent.clear();
}

/** The state of an element; new objects from outside start a new history. */
export function getState(host: WarPropertyGrid): GridState {
  let state = states.get(host);
  if (!state) states.set(host, (state = createState()));
  copyDefault(host);
  const targets = getTargets(host);
  const same =
    targets.length === state.targets.length &&
    targets.every((target, index) => target === state.targets[index]);
  if (!same) applyTargets(state, host, targets);
  return state;
}
