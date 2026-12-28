/** What the grid remembers about one element between renders. */
import { MarkSet } from './mark-set.js';
import type { GridContext } from './features/grid.js';
import type { GridRow } from './property-rows.js';
import { isControlled } from './binding.js';
import { applySelection } from './history-owners.js';
import { createNodeCopy, createSnapshot, isCopyable } from './object-path.js';
import type { WarPropertyObjectError } from './multi-validation.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** One write of one path: the values before and after, per edited object. */
export interface Edit {
  readonly path: readonly string[];
  readonly before: readonly unknown[];
  readonly after: readonly unknown[];
  /** True for the objects that keep what they have. */
  readonly skip?: readonly boolean[];
  /** The key at the end of `path` is taken away, not written. */
  readonly removed?: boolean;
  /** Per object: the write adds the key (`gone`: takes it away again). */
  readonly added?: readonly boolean[];
  readonly gone?: readonly boolean[];
  /** An undo or a rollback; `wasWhole`: the path was recorded before. */
  readonly isBack?: boolean;
  wasWhole?: boolean;
  /** Set when the edit of a list was one operation on an item. */
  readonly list?: ListChange;
  /** A password or `writeOnly` when it was made: never said. */
  readonly secret?: boolean;
  /** `unrecorded` makes no step; those with one `join` make a single one. */
  readonly unrecorded?: boolean;
  readonly join?: { readonly label?: string };
  /** Changed outside since, with `onExternalConflict: 'warn'`. */
  readonly conflict?: { readonly expected: unknown; readonly found: unknown };
  /** The objects left out because their rules refuse the value. */
  readonly skipped?: readonly WarPropertyObjectError[];
}
/** One added, removed or moved item of a list. */
export interface ListChange {
  readonly kind: 'add' | 'remove' | 'move';
  readonly index: number;
  /** Where a moved item was. */
  readonly from?: number;
  readonly item: unknown;
  /** The length of the list afterwards. */
  readonly length: number;
}

/** Text typed into an editor that was not accepted. */
export interface Draft {
  readonly text: string;
  /** Absent while a slider is dragged: nothing was refused. */
  readonly message?: string;
  /** Which of the selected objects refused it. */
  readonly failures?: readonly WarPropertyObjectError[];
}

/** Commits joined into one undo step, on behalf of one editor. */
export interface Group {
  /** Shared by the writes of the group. */
  readonly batchId: string;
  open: number;
  /** The row and the node of the editor that began it. */
  readonly rowId: string;
  readonly node: unknown;
  /** The step the group writes into, once it has one. */
  step?: Edit[];
  label?: string;
  /** With an adapter: the edits that become one command at the end. */
  pending?: Edit[];
}

export interface GridState {
  group?: Group;
  targets: readonly object[];
  /** Copies of the objects as given: what "changed" and "reset" compare with. */
  baselines: readonly object[];
  /** Row ids that `markDirty` marked. */
  readonly marked: MarkSet;
  /** The rows of the last draw. */
  drawn?: readonly GridRow[];
  /** What the lazy code got at the last draw; absent until then. */
  context?: GridContext;
  /** History steps, oldest first; one step may write several paths. */
  past: Edit[][];
  future: Edit[][];
  readonly drafts: Map<string, Draft>;
  /** Ids of closed categories. */
  readonly closed: Set<string>;
  /** Ids of open objects and arrays. */
  readonly open: Set<string>;
  /** Rows whose `expanded` was applied. */
  readonly initial: Set<string>;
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
  /** The value of the row whose editor got the focus. */
  editing:
    | {
        id: string;
        value: unknown;
        /** The steps when the editor was entered. */
        readonly past?: readonly Edit[][];
        readonly future?: readonly Edit[][];
      }
    | undefined;
  /** The focused value the user already knows about. */
  seen?: { readonly id: string; readonly value: unknown };
  /** Edits waiting for `apply()`, by row id. */
  readonly pending: Map<string, { path: readonly string[]; value: unknown }>;
  /** The open transaction. */
  batch: { edits: Edit[]; failed: boolean; error: string } | undefined;
  /** What `beginTransaction` opened and has not ended. */
  transaction?: OpenTransaction;
  /** Rows waiting for `beforeChange`, with the edit they wait for. */
  readonly busy: Map<string, object>;
  /** Values sent to `setValueAsync` and not answered, by row id. */
  readonly sending: Map<string, { path: readonly string[]; value: unknown }>;
  /** Computed values until something they read changes. */
  readonly computed: Map<string, import('./computed.js').ComputedResult>;
  /** The computed keys of the last change. */
  recomputed: ReadonlySet<string>;
  /** The outside value that met the text being typed. */
  conflict: { id: string; theirs: unknown } | undefined;
  /** Values of `load` properties, by row id. */
  readonly loads: Map<string, import('./lazy-values.js').Load>;
  /** Whether each row was shown the last time, and the ids in view. */
  readonly visibility: Map<string, boolean>;
  order: readonly string[];
  /** The editor each row was last given. */
  readonly resolved: Map<string, string>;
  /** The message last reported for each row, and the descriptors seen. */
  readonly validity: Map<string, string>;
  descriptors?: unknown;
  /** The resolved descriptors last reported, as text. */
  reported?: string;
  /** What the host was last told. */
  told: {
    pending: boolean;
    dirty: boolean;
    history: string;
    /** The dirty paths, as JSON. */
    paths: string;
    /** Rows that are not at their default; absent until first looked. */
    nonDefault?: ReadonlySet<string>;
  };
  /** The step on top at the last save; `isLost` once it can never be back. */
  saved?: { readonly step?: readonly Edit[]; readonly isLost?: boolean };
}

export interface OpenTransaction {
  depth: number;
  readonly edits: Edit[];
  readonly label?: string;
  /** True once a write was refused. */
  isFailed: boolean;
  readonly batchId: string;
}

const states = new WeakMap<WarPropertyGrid, GridState>();

/** The id of the row of a path. */
export const getRowId = (path: readonly string[]): string =>
  JSON.stringify(path);

/** The objects being edited. */
export function getTargets(host: WarPropertyGrid): readonly object[] {
  if (host.targets?.length) return host.targets;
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
    editing: undefined,
    pending: new Map(),
    batch: undefined,
    busy: new Map(),
    sending: new Map(),
    computed: new Map(),
    recomputed: new Set(),
    conflict: undefined,
    loads: new Map(),
    marked: new MarkSet(),
    visibility: new Map(),
    order: [],
    resolved: new Map(),
    initial: new Set(),
    validity: new Map(),
    told: { pending: false, dirty: false, history: '0,0', paths: '[]' },
  };
}

const isPlain = (value: unknown): boolean => {
  if (typeof value !== 'object' || value === null) return false;
  const prototype = Object.getPrototypeOf(value) as unknown;
  return prototype === Object.prototype || prototype === null;
};

/** `defaultValue` is copied once, so the given object is never shared. */
function createDefaultCopy(host: WarPropertyGrid): void {
  if (host.heldValue && host.heldValue === host.defaultValue)
    host.heldValue = createSnapshot(host.heldValue, isPlain);
}

/** A clean copy; a proxy that cannot be read any more compares with itself. */
function createBaseline(host: WarPropertyGrid, target: object): object {
  try {
    const raw = host.toRaw?.(target) ?? target;
    return createSnapshot(raw, isCopyable, createNodeCopy);
  } catch {
    return target;
  }
}

/** Starts over from other objects, unless they continue the same document. */
function applyTargets(
  state: GridState,
  host: WarPropertyGrid,
  targets: readonly object[],
): void {
  const kept =
    state.targets.length > 0 &&
    (isControlled(host) ||
      Boolean(host.store) ||
      host.bindingMode === 'oneWayToSource');
  // A group of commits belongs to the objects it was begun on.
  const isCopy = kept && targets.length === state.targets.length;
  if (!isCopy) state.group = undefined;
  applySelection(host, state, targets, isCopy);
  state.proposed = [];
  state.targets = targets;
  state.nodes.clear();
  state.computed.clear();
  state.frozen ||= targets.some((target) => Object.isFrozen(target));
  if (kept) return;
  state.saved = undefined;
  state.marked.clear();
  state.told.nonDefault = undefined;
  state.baselines = targets.map((target) => createBaseline(host, target));
  state.loads.clear();
  state.drafts.clear();
  state.sent.clear();
  state.pending.clear();
  state.busy.clear();
  state.sending.clear();
  state.visibility.clear();
  state.resolved.clear();
  state.initial.clear();
  state.validity.clear();
}
/** The state of an element; new objects from outside start a new history. */
export function getState(host: WarPropertyGrid): GridState {
  let state = states.get(host);
  if (!state) states.set(host, (state = createState()));
  // A transaction works on its own copy until it ends.
  if (state.batch) return state;
  createDefaultCopy(host);
  const targets = getTargets(host);
  const same =
    targets.length === state.targets.length &&
    targets.every((target, index) => target === state.targets[index]);
  if (!same) applyTargets(state, host, targets);
  return state;
}
