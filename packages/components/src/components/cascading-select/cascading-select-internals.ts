import type { CascadingNode, CascadingTree } from './cascading-model.js';
import { getCascadingSelectHost } from './cascading-select-host.js';
import type { WarCascadingSelect } from './war-cascading-select.js';
import './cascading-select-state.js';
import './cascading-select-popup.js';
import './cascading-select-loading.js';
import { onKeydown } from './cascading-select-interaction.js';

let uid = 0;

/** Private `#` field state of WarCascadingSelect. */
export interface CascadingSelectInternals {
  id: string;
  tree: CascadingTree;
  path: CascadingNode[];
  active: CascadingNode | undefined;
  checked: Set<string>;
  pendingValue: unknown;
  query: string;
  loading: Set<string>;
  errors: Map<string, unknown>;
  loaded: Map<string, number>;
  live: string;
  typed: string;
  typedAt: number;
  hover: number | undefined;
  searchTimer: number | undefined;
  controllers: Set<AbortController>;
  remote: CascadingNode[] | undefined;
  remoteLoading: boolean;
  queue: (() => void)[];
  totals: Map<string, number>;
  pathCache: Map<string, unknown[]>;
  searchRun: AbortController | undefined;
  prefetched: Set<string>;
  prefetchTimer: number | undefined;
  running: number;
  idle: (() => void)[];
  /** Counts `handleAbort` calls, to drop work that waited for code. */
  aborts: number;
  vertical: string;
  align: string;
  scroll: Map<number, number>;
  dirty: boolean;
  valid: boolean;
  message: string;
  touched: boolean;
  index: { node: CascadingNode; hay: string; }[] | undefined;
  indexStats: { entries: number; ms: number; };
  renders: number;
  renderMs: number;
  recent: string[];
  tokens: Record<string, string>;
  modules: Set<string>;
  disposed: boolean;
  announced: string;
  onKeydown: (event: KeyboardEvent) => void;
}

const INTERNALS = new WeakMap<object, CascadingSelectInternals>();

/** Returns the private state of one element, creating it on first use. */
export function getCascadingSelectInternals(element: object): CascadingSelectInternals {
  let state = INTERNALS.get(element);
  if (!state) {
    state = createCascadingSelectInternals(element);
    INTERNALS.set(element, state);
  }
  return state;
}

/** Creates a subset of private fields for WarCascadingSelect. */
function createCascadingSelectStatePart() {
  return {
    id: `war-casc-${++uid}`,
    tree: { roots: [], nodes: new Map(), problems: [], size: 0 },
    path: [],
    active: undefined,
    checked: new Set<string>(),
    pendingValue: undefined,
    query: '',
    loading: new Set<string>(),
    errors: new Map<string, unknown>(),
    loaded: new Map<string, number>(),
    live: '',
    typed: '',
    typedAt: 0,
    hover: undefined,
    searchTimer: undefined,
    controllers: new Set<AbortController>(),
    remote: undefined,
    remoteLoading: false,
    queue: [],
    totals: new Map<string, number>(),
    pathCache: new Map<string, unknown[]>(),
    searchRun: undefined,
    prefetched: new Set<string>(),
    prefetchTimer: undefined,
    running: 0,
  };
}
/** Creates a subset of private fields for WarCascadingSelect. */
function createCascadingSelectRuntimeState(element: object) {
  return {
    idle: [],
    aborts: 0,
    vertical: 'bottom',
    align: 'start',
    scroll: new Map<number, number>(),
    dirty: false,
    valid: true,
    message: '',
    touched: false,
    index: undefined,
    indexStats: { entries: 0, ms: 0 },
    renders: 0,
    renderMs: 0,
    recent: [],
    tokens: {},
    modules: new Set<string>(),
    disposed: false,
    announced: '',
    onKeydown: (event: KeyboardEvent): void => onKeydown(getCascadingSelectHost(element as WarCascadingSelect), event),
  };
}

/** Creates the complete private state with the same initial values the fields had. */
function createCascadingSelectInternals(element: object): CascadingSelectInternals {
  return {
    ...createCascadingSelectStatePart(),
    ...createCascadingSelectRuntimeState(element),
  };
}
