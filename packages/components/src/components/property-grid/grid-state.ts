/** What the grid remembers about one element between renders. */
import { createSnapshot } from './object-path.js';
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
}

const states = new WeakMap<WarPropertyGrid, GridState>();

/** The id of the row of a path. */
export const getRowId = (path: readonly string[]): string =>
  JSON.stringify(path);

/** The objects being edited. */
export const getTargets = (host: WarPropertyGrid): readonly object[] =>
  host.objects?.length ? host.objects : host.value ? [host.value] : [];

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
  };
}

/** The state of an element; new objects from outside start a new history. */
export function getState(host: WarPropertyGrid): GridState {
  let state = states.get(host);
  if (!state) states.set(host, (state = createState()));
  const targets = getTargets(host);
  const same =
    targets.length === state.targets.length &&
    targets.every((target, index) => target === state.targets[index]);
  if (!same) {
    state.targets = targets;
    state.baselines = targets.map((target) => createSnapshot(target));
    state.past = [];
    state.future = [];
    state.drafts.clear();
    state.nodes.clear();
  }
  return state;
}
