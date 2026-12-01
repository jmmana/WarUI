/**
 * Layout model for WarDockManager (DOCK-A01-F01..F03 and F10..F12, issue #288).
 *
 * Framework-free and DOM-free. A layout is a plain JSON object: one `root`
 * node with nested `children`.
 *
 * Node contract:
 * - every node has a string `type` (discriminator) and may have an `id`;
 * - `type: 'split'` has `orientation` ('horizontal' | 'vertical'), `children`
 *   and `sizes` (one fraction per child, always summing to 1);
 * - `type: 'tabs'` (and `'documentArea'`) has an ordered `panes` array and an
 *   `activePaneId` that is a pane of the same group, or null when empty;
 * - unknown properties on any node are preserved.
 *
 * Load pipeline (F10): parse, migrate, validate, normalize, apply. Everything
 * before "apply" works on copies, so a failed restore never changes the
 * current layout. The snapshot returned by `getLayout()` is the saved layout.
 */
import {
  DockLayoutError,
  getPanes,
  type DockNode,
  type DockPane,
} from './document-area.js';

export interface DockLayout {
  root: DockNode;
  /** Unknown properties are preserved. */
  [property: string]: unknown;
}

/** Highest layout schema version this library can load. */
export const LAYOUT_SCHEMA_VERSION = 1;

export type LayoutChangeReason =
  | 'move'
  | 'resize'
  | 'float'
  | 'dock'
  | 'close'
  | 'open'
  | 'activate'
  | 'load'
  | 'reset'
  | 'patch';

export interface LayoutWarning {
  code:
    | 'invalid-orientation'
    | 'sizes-mismatch'
    | 'single-child-split'
    | 'duplicate-pane'
    | 'invalid-active-pane';
  nodeId: string | undefined;
  message: string;
}

export interface LayoutChangeEvent {
  /**
   * Reason of the change. An event that merges several changes (batch or
   * debounce) keeps the shared reason, or is 'patch' when reasons differ.
   */
  reason: LayoutChangeReason;
  /** Detail fields are only set when the event represents a single change. */
  nodeId: string | undefined;
  paneId?: string | undefined;
  fromGroupId?: string | undefined;
  index?: number | undefined;
  /** Ids of every node and pane touched by the change(s). */
  affectedIds: string[];
  /** Returns a copy of the layout as it was when the event was emitted. */
  getSnapshot(): DockLayout;
  /** Same as getSnapshot(); computed lazily. */
  readonly layout: DockLayout;
}

export type LoadErrorStrategy = 'throw' | 'fallback' | 'keep';

export interface LoadOptions {
  /** What to do when the snapshot is rejected. Default: 'throw'. */
  onError?: LoadErrorStrategy;
  /** Keep panes whose ids exist in both layouts mounted. Default: true. */
  reuseContent?: boolean;
  /** Migration hook, called after the version check and before validation. */
  migrate?: (snapshot: unknown) => unknown;
}

export interface LoadSummary {
  added: number;
  removed: number;
  reused: number;
  addedIds: string[];
  removedIds: string[];
  reusedIds: string[];
}

export interface BeforeLoadEvent {
  snapshot: unknown;
}

export interface AfterLoadEvent extends LoadSummary {
  /** The previously focused pane if it still exists, else the first pane. */
  focusPaneId: string | undefined;
  usedFallback: boolean;
  warnings: LayoutWarning[];
}

export interface LoadErrorEvent {
  error: DockLayoutError;
  strategy: LoadErrorStrategy;
}

export interface LoadResult {
  /** True when the requested snapshot was applied. */
  ok: boolean;
  /** True when a newer loadLayout() call replaced this one. */
  superseded: boolean;
  usedFallback: boolean;
  error?: DockLayoutError | undefined;
  warnings: LayoutWarning[];
  /** Set when a layout (the snapshot or the fallback) was applied. */
  summary?: LoadSummary | undefined;
}

export interface ResetOptions {
  /** 'all' (default), 'tools', or the id of a node of the default layout. */
  scope?: string;
  /** Keep the open documents. Always true for scope 'tools'. Default: false. */
  keepDocuments?: boolean;
  /** Do not emit `resetConfirm`. */
  skipConfirm?: boolean;
}

export interface ResetConfirmEvent {
  scope: string;
  keepDocuments: boolean;
  readonly defaultPrevented: boolean;
  /** Cancels the reset: the layout stays untouched, no layoutChange fires. */
  preventDefault(): void;
}

export interface DockModelEventMap {
  ready: { layout: DockLayout };
  layoutChange: LayoutChangeEvent;
  beforeLoad: BeforeLoadEvent;
  afterLoad: AfterLoadEvent;
  loadError: LoadErrorEvent;
  resetConfirm: ResetConfirmEvent;
}

export interface DockModelOptions {
  /** Keep a tab group when its last pane is moved out. Default: true. */
  allowEmptyGroups?: boolean;
  /** Minimum size fraction of a split child. Default: MIN_SIZE. */
  minSize?: number;
  /**
   * Layout used by resetLayout() and by onError 'fallback'. Validated at
   * creation. Defaults to the initial layout.
   */
  defaultLayout?: DockLayout;
  /** Coalesces layoutChange events; 0 (default) emits synchronously. */
  changeDebounceMs?: number;
}

export interface DockModel {
  /** Returns a deep copy of the current, normalized layout. */
  getLayout(): DockLayout;
  /** Warnings produced by normalization and by later operations. */
  getWarnings(): LayoutWarning[];
  /**
   * Sets the sizes of a split node. Values are rescaled to sum to 1. Emits
   * one layoutChange ('resize'); a UI should call it once when a drag ends.
   */
  setSizes(nodeId: string, sizes: number[]): void;
  /** Activates a pane inside its own group. No-op if already active. */
  activatePane(paneId: string): void;
  /**
   * Moves a pane to `index` (final position) in the target group and emits a
   * single layoutChange ('move'). Moving to the same position is a no-op.
   */
  movePane(paneId: string, targetGroupId: string, index: number): void;
  /**
   * Replaces the whole layout atomically with a snapshot (object or JSON
   * string). Emits one layoutChange ('load') when the layout differs. If
   * another loadLayout() call is made from a `beforeLoad` listener, the last
   * call wins and the earlier one returns `superseded: true`.
   */
  loadLayout(snapshot: unknown, options?: LoadOptions): LoadResult;
  /**
   * Resets to the default layout. Returns false when a `resetConfirm`
   * listener cancelled it. Throws DockLayoutError for an unknown scope node.
   */
  resetLayout(options?: ResetOptions): boolean;
  /**
   * Runs `fn` and emits a single layoutChange afterwards. If `fn` throws, all
   * changes made inside are rolled back, no event is emitted and the error is
   * rethrown. Nested batches belong to the outermost one.
   */
  batch<T>(fn: () => T): T;
  /** Emits any debounced layoutChange right away. */
  flushChanges(): void;
  /** Call once the first render completed; fires `ready` exactly once. */
  markRendered(): void;
  on<K extends keyof DockModelEventMap>(
    type: K,
    listener: (event: DockModelEventMap[K]) => void,
  ): () => void;
}

export const SIZE_TOLERANCE = 0.0001;
export const MIN_SIZE = 0.05;

function assertNode(value: unknown): asserts value is DockNode {
  if (
    typeof value !== 'object' ||
    value === null ||
    typeof (value as DockNode).type !== 'string'
  ) {
    throw new DockLayoutError('Every layout node needs a string "type".');
  }
}

function assertPane(value: unknown): asserts value is DockPane {
  if (
    typeof value !== 'object' ||
    value === null ||
    typeof (value as DockPane).id !== 'string'
  ) {
    throw new DockLayoutError('Every pane needs a string "id".');
  }
}

function isSizeArray(value: unknown, count: number): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === count &&
    value.every((v) => typeof v === 'number' && Number.isFinite(v))
  );
}

/**
 * Normalizes split sizes: a missing or mismatching array falls back to equal
 * distribution (`mismatch` is true when something was provided), values below
 * the minimum are clamped, and the result is rescaled to sum to 1. Sizes that
 * are already valid and sum to 1 are returned unchanged, so normalizing twice
 * gives the same result.
 */
export function normalizeSizes(
  input: unknown,
  count: number,
  minSize = MIN_SIZE,
): { sizes: number[]; mismatch: boolean } {
  if (!isSizeArray(input, count)) {
    return {
      sizes: Array.from({ length: count }, () => 1 / count),
      mismatch: input !== undefined,
    };
  }
  const min = Math.min(minSize, 1 / count);
  const total = input.reduce((a, b) => a + b, 0);
  if (input.every((v) => v >= min) && Math.abs(total - 1) <= 1e-9) {
    return { sizes: [...input], mismatch: false };
  }
  const clamped = input.map((v) => Math.max(v, min));
  const sum = clamped.reduce((a, b) => a + b, 0);
  return { sizes: clamped.map((v) => v / sum), mismatch: false };
}

function normalizeNode(
  node: unknown,
  warnings: LayoutWarning[],
  minSize: number,
): DockNode {
  assertNode(node);
  const out: DockNode = { ...node };
  if (Array.isArray(node.children)) {
    out.children = node.children.map((child) =>
      normalizeNode(child, warnings, minSize),
    );
  } else if (node.type === 'split') {
    out.children = [];
  }

  if (node.type === 'split') {
    const count = out.children?.length ?? 0;
    if (out.orientation !== 'horizontal' && out.orientation !== 'vertical') {
      if (out.orientation !== undefined) {
        warnings.push({
          code: 'invalid-orientation',
          nodeId: node.id,
          message: 'Invalid orientation; using "horizontal".',
        });
      }
      out.orientation = 'horizontal';
    }
    const result = normalizeSizes(node.sizes, count, minSize);
    if (result.mismatch) {
      warnings.push({
        code: 'sizes-mismatch',
        nodeId: node.id,
        message: 'Invalid sizes; using equal distribution.',
      });
    }
    out.sizes = result.sizes;
    if (count === 1) {
      warnings.push({
        code: 'single-child-split',
        nodeId: node.id,
        message: 'A split with a single child is allowed but redundant.',
      });
    }
  }

  if (
    Array.isArray(node.panes) ||
    node.type === 'tabs' ||
    node.type === 'documentArea'
  ) {
    const seen = new Set<string>();
    const panes: DockPane[] = [];
    for (const pane of Array.isArray(node.panes) ? node.panes : []) {
      assertPane(pane);
      if (seen.has(pane.id)) {
        warnings.push({
          code: 'duplicate-pane',
          nodeId: node.id,
          message: `Duplicate pane "${pane.id}" removed.`,
        });
        continue;
      }
      seen.add(pane.id);
      panes.push(pane);
    }
    out.panes = panes;
    const wanted = node.activePaneId;
    if (panes.length === 0) {
      out.activePaneId = null;
    } else if (typeof wanted === 'string' && seen.has(wanted)) {
      out.activePaneId = wanted;
    } else {
      if (wanted !== undefined && wanted !== null) {
        warnings.push({
          code: 'invalid-active-pane',
          nodeId: node.id,
          message: `activePaneId "${String(wanted)}" is not in the group; activating the first pane.`,
        });
      }
      out.activePaneId = panes[0]?.id ?? null;
    }
  }
  return out;
}

/** Validates and normalizes a layout without mutating the input. */
export function normalizeLayout(
  layout: DockLayout,
  minSize = MIN_SIZE,
): { layout: DockLayout; warnings: LayoutWarning[] } {
  if (
    typeof layout !== 'object' ||
    layout === null ||
    typeof layout.root !== 'object' ||
    layout.root === null
  ) {
    throw new DockLayoutError('A layout needs a root node.');
  }
  const warnings: LayoutWarning[] = [];
  return {
    layout: { ...layout, root: normalizeNode(layout.root, warnings, minSize) },
    warnings,
  };
}

/**
 * Returns the sizes after a keyboard action on the divider between child
 * `dividerIndex` and the next one: Arrow keys move 1% (Shift: 10%), Home and
 * End collapse the first child to the minimum or expand it to the maximum.
 * Unknown keys return an unchanged copy.
 */
export function resizeDividerByKey(
  sizes: readonly number[],
  dividerIndex: number,
  key: string,
  shiftKey = false,
  minSize = MIN_SIZE,
): number[] {
  const a = sizes[dividerIndex];
  const b = sizes[dividerIndex + 1];
  if (a === undefined || b === undefined) return [...sizes];
  const total = a + b;
  const min = Math.min(minSize, total / 2);
  const step = shiftKey ? 0.1 : 0.01;
  let next: number;
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowUp':
      next = a - step;
      break;
    case 'ArrowRight':
    case 'ArrowDown':
      next = a + step;
      break;
    case 'Home':
      next = min;
      break;
    case 'End':
      next = total - min;
      break;
    default:
      return [...sizes];
  }
  next = Math.min(Math.max(next, min), total - min);
  const out = [...sizes];
  out[dividerIndex] = next;
  out[dividerIndex + 1] = total - next;
  return out;
}

interface Found {
  node: DockNode;
  parent: DockNode | undefined;
}

function find(
  node: DockNode,
  accept: (node: DockNode) => boolean,
  parent?: DockNode,
): Found | undefined {
  if (accept(node)) return { node, parent };
  for (const child of node.children ?? []) {
    const found = find(child, accept, node);
    if (found) return found;
  }
  return undefined;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function clampIndex(index: number, length: number): number {
  if (!Number.isFinite(index)) return length;
  return Math.max(0, Math.min(Math.trunc(index), length));
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (
    typeof a !== 'object' ||
    typeof b !== 'object' ||
    a === null ||
    b === null ||
    Array.isArray(a) !== Array.isArray(b)
  ) {
    return false;
  }
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  return (
    keys.length === Object.keys(right).length &&
    keys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(right, key) &&
        deepEqual(left[key], right[key]),
    )
  );
}

function collectIds(node: DockNode, out: Set<string>): void {
  if (node.id !== undefined) out.add(node.id);
  for (const pane of node.panes ?? []) out.add(pane.id);
  for (const child of node.children ?? []) collectIds(child, out);
}

function assertUniquePaneIds(root: DockNode): void {
  const seen = new Set<string>();
  for (const pane of getPanes(root)) {
    if (seen.has(pane.id)) {
      throw new DockLayoutError(
        `Pane id "${pane.id}" appears more than once in the layout.`,
      );
    }
    seen.add(pane.id);
  }
}

/** Removes panes (in place) and repairs `activePaneId`; skips one subtree. */
function dropPanes(
  node: DockNode,
  accept: (pane: DockPane) => boolean,
  skip?: DockNode,
): void {
  if (node === skip) return;
  if (Array.isArray(node.panes)) {
    const kept = node.panes.filter((pane) => !accept(pane));
    if (kept.length !== node.panes.length) {
      node.panes = kept;
      if (!kept.some((pane) => pane.id === node.activePaneId)) {
        node.activePaneId = kept[0]?.id ?? null;
      }
    }
  }
  for (const child of node.children ?? []) dropPanes(child, accept, skip);
}

/**
 * Replaces the documents of `base` (in place) with the documents of
 * `current`. Each document returns to the group with the same id as the one
 * it was in, else to the first document area, else to the first group.
 * Document order inside a group is preserved.
 */
function mergeDocuments(base: DockNode, current: DockNode): void {
  dropPanes(base, (pane) => pane.kind === 'document');
  const holders: DockNode[] = [];
  const gather = (node: DockNode): void => {
    if (node.panes?.some((pane) => pane.kind === 'document')) holders.push(node);
    node.children?.forEach(gather);
  };
  gather(current);
  for (const holder of holders) {
    const docs = (holder.panes ?? []).filter((pane) => pane.kind === 'document');
    const target =
      find(
        base,
        (n) => n.id !== undefined && n.id === holder.id && Array.isArray(n.panes),
      )?.node ??
      find(base, (n) => n.type === 'documentArea')?.node ??
      find(base, (n) => Array.isArray(n.panes))?.node;
    if (!target) {
      throw new DockLayoutError(
        'Cannot keep documents: the default layout has no group to hold them.',
      );
    }
    target.panes = [...(target.panes ?? []), ...docs];
    const active = docs.find((d) => d.id === holder.activePaneId)?.id;
    if (active !== undefined) {
      target.activePaneId = active;
    } else if (
      target.activePaneId === null ||
      target.activePaneId === undefined
    ) {
      target.activePaneId = docs[0]?.id ?? null;
    }
  }
}

/** Pipeline steps parse, migrate, validate and normalize. Never touches state. */
function prepareSnapshot(
  snapshot: unknown,
  migrate: ((snapshot: unknown) => unknown) | undefined,
  minSize: number,
): { layout: DockLayout; warnings: LayoutWarning[] } {
  let value: unknown = snapshot;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      throw new DockLayoutError('The snapshot is not valid JSON.');
    }
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new DockLayoutError(
      'A snapshot must be a layout object or a JSON string.',
    );
  }
  const version = (value as { version?: unknown }).version;
  if (version !== undefined) {
    if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
      throw new DockLayoutError(`Invalid snapshot schema version "${String(version)}".`);
    }
    if (version > LAYOUT_SCHEMA_VERSION) {
      throw new DockLayoutError(
        `Snapshot schema version ${version} is newer than the supported version ${LAYOUT_SCHEMA_VERSION}.`,
      );
    }
  }
  if (migrate) value = migrate(value);
  const result = normalizeLayout(value as DockLayout, minSize);
  assertUniquePaneIds(result.layout.root);
  return { layout: clone(result.layout), warnings: result.warnings };
}

interface TimerHost {
  setTimeout(handler: () => void, ms: number): unknown;
  clearTimeout(handle: unknown): void;
}

const timers = globalThis as unknown as TimerHost;

interface ChangeDetail {
  reason: LayoutChangeReason;
  nodeId?: string | undefined;
  paneId?: string | undefined;
  fromGroupId?: string | undefined;
  index?: number | undefined;
  affectedIds: string[];
}

interface LazySnapshot {
  value: DockLayout | undefined;
}

const uniqueIds = (values: readonly (string | undefined)[]): string[] => [
  ...new Set(values.filter((v): v is string => v !== undefined)),
];

export function createDockModel(
  initial: DockLayout,
  options: DockModelOptions = {},
): DockModel {
  const allowEmptyGroups = options.allowEmptyGroups ?? true;
  const minSize = options.minSize ?? MIN_SIZE;
  const rawDebounce = options.changeDebounceMs ?? 0;
  const debounceMs = Number.isFinite(rawDebounce) && rawDebounce > 0 ? rawDebounce : 0;
  const normalized = normalizeLayout(initial, minSize);
  let defaults = normalized;
  if (options.defaultLayout !== undefined) {
    defaults = normalizeLayout(options.defaultLayout, minSize);
    assertUniquePaneIds(defaults.layout.root);
  }
  const defaultState = clone(defaults.layout);
  let state = clone(normalized.layout);
  const warnings = [...normalized.warnings];
  const listeners = new Map<keyof DockModelEventMap, Set<(e: unknown) => void>>();
  let rendered = false;
  let focusedPaneId: string | undefined;
  let loadSeq = 0;

  let pending: ChangeDetail[] = [];
  let batchDepth = 0;
  let timer: unknown;
  const lazies = new Set<LazySnapshot>();
  const queue: LayoutChangeEvent[] = [];
  let dispatching = false;

  const emit = <K extends keyof DockModelEventMap>(
    type: K,
    event: DockModelEventMap[K],
  ): void => {
    for (const listener of [...(listeners.get(type) ?? [])]) listener(event);
  };

  const deliver = (event: LayoutChangeEvent): void => {
    queue.push(event);
    if (dispatching) return;
    dispatching = true;
    try {
      for (let next = queue.shift(); next; next = queue.shift()) {
        emit('layoutChange', next);
      }
    } finally {
      dispatching = false;
    }
  };

  /** Must run before every state mutation: freezes lazy event snapshots. */
  const mutating = (): void => {
    let shared: DockLayout | undefined;
    for (const lazy of lazies) {
      if (lazy.value === undefined) lazy.value = shared ??= clone(state);
    }
    lazies.clear();
  };

  const snapshotOf = (lazy: LazySnapshot): DockLayout => {
    if (lazy.value === undefined) {
      lazy.value = clone(state);
      lazies.delete(lazy);
    }
    return lazy.value;
  };

  const clearTimer = (): void => {
    if (timer !== undefined) {
      timers.clearTimeout(timer);
      timer = undefined;
    }
  };

  const flush = (): void => {
    clearTimer();
    if (batchDepth > 0) return;
    const list = pending;
    const first = list[0];
    if (!first) return;
    pending = [];
    const reason = list.every((d) => d.reason === first.reason)
      ? first.reason
      : 'patch';
    const single = list.length === 1 ? first : undefined;
    const lazy: LazySnapshot = { value: undefined };
    lazies.add(lazy);
    const getSnapshot = (): DockLayout => clone(snapshotOf(lazy));
    deliver({
      reason,
      nodeId: single?.nodeId,
      paneId: single?.paneId,
      fromGroupId: single?.fromGroupId,
      index: single?.index,
      affectedIds: uniqueIds(list.flatMap((d) => d.affectedIds)),
      getSnapshot,
      get layout() {
        return getSnapshot();
      },
    });
  };

  const settle = (): void => {
    if (batchDepth > 0 || pending.length === 0) return;
    if (debounceMs <= 0) {
      flush();
      return;
    }
    clearTimer();
    timer = timers.setTimeout(flush, debounceMs);
  };

  const change = (detail: ChangeDetail): void => {
    pending.push(detail);
    settle();
  };

  const findGroupOf = (paneId: string) =>
    find(state.root, (n) => Boolean(n.panes?.some((p) => p.id === paneId)));

  const applyLayout = (next: DockLayout, reason: 'load' | 'reset'): void => {
    mutating();
    const incoming = clone(next);
    if (deepEqual(state, incoming)) return;
    const affected = new Set<string>();
    collectIds(state.root, affected);
    collectIds(incoming.root, affected);
    state = incoming;
    change({ reason, nodeId: undefined, affectedIds: [...affected] });
  };

  const buildReset = (scope: string, keepDocuments: boolean): DockLayout => {
    const fresh = clone(defaultState);
    let next: DockLayout;
    if (scope === 'all' || scope === 'tools') {
      if (keepDocuments) mergeDocuments(fresh.root, clone(state).root);
      next = fresh;
    } else {
      const current = clone(state);
      const cur = find(current.root, (n) => n.id === scope);
      const target = find(fresh.root, (n) => n.id === scope)?.node;
      if (!target || !cur) {
        throw new DockLayoutError(
          `Cannot reset "${scope}": the ${target ? 'current' : 'default'} layout has no node with this id.`,
        );
      }
      if (keepDocuments) mergeDocuments(target, cur.node);
      const incoming = new Set(getPanes(target).map((p) => p.id));
      dropPanes(current.root, (p) => incoming.has(p.id), cur.node);
      const parent = cur.parent;
      if (parent?.children) {
        parent.children[parent.children.indexOf(cur.node)] = target;
      } else {
        current.root = target;
      }
      next = current;
    }
    const result = normalizeLayout(next, minSize).layout;
    assertUniquePaneIds(result.root);
    return result;
  };

  return {
    getLayout: () => clone(state),
    getWarnings: () => [...warnings],

    setSizes(nodeId, sizes) {
      mutating();
      const found = find(state.root, (n) => n.id === nodeId);
      if (!found || found.node.type !== 'split') {
        throw new DockLayoutError(`No split node with id "${nodeId}".`);
      }
      const node = found.node;
      const result = normalizeSizes(sizes, node.children?.length ?? 0, minSize);
      if (result.mismatch) {
        warnings.push({
          code: 'sizes-mismatch',
          nodeId,
          message: 'Invalid sizes; using equal distribution.',
        });
      }
      const previous = (node.sizes as number[] | undefined) ?? [];
      const unchanged =
        previous.length === result.sizes.length &&
        result.sizes.every((v, i) => Math.abs(v - (previous[i] ?? 0)) <= SIZE_TOLERANCE);
      if (unchanged) return;
      node.sizes = result.sizes;
      change({ reason: 'resize', nodeId, affectedIds: [nodeId] });
    },

    activatePane(paneId) {
      mutating();
      const found = findGroupOf(paneId);
      if (!found) throw new DockLayoutError(`No pane with id "${paneId}".`);
      focusedPaneId = paneId;
      if (found.node.activePaneId === paneId) return;
      found.node.activePaneId = paneId;
      change({
        reason: 'activate',
        nodeId: found.node.id,
        paneId,
        affectedIds: uniqueIds([paneId, found.node.id]),
      });
    },

    movePane(paneId, targetGroupId, index) {
      mutating();
      const source = findGroupOf(paneId);
      if (!source) throw new DockLayoutError(`No pane with id "${paneId}".`);
      const target = find(
        state.root,
        (n) => n.id === targetGroupId && Array.isArray(n.panes),
      );
      if (!target) {
        throw new DockLayoutError(`No tab group with id "${targetGroupId}".`);
      }
      const from = source.node;
      const to = target.node;
      const fromPanes = from.panes ?? [];
      const oldIndex = fromPanes.findIndex((p) => p.id === paneId);
      const pane = fromPanes[oldIndex];
      if (!pane) throw new DockLayoutError(`No pane with id "${paneId}".`);
      const rest = fromPanes.filter((p) => p.id !== paneId);
      let at: number;

      if (from === to) {
        at = clampIndex(index, rest.length);
        if (at === oldIndex) return;
        rest.splice(at, 0, pane);
        from.panes = rest;
      } else {
        if (from.activePaneId === paneId) {
          from.activePaneId =
            (fromPanes[oldIndex + 1] ?? fromPanes[oldIndex - 1])?.id ?? null;
        }
        from.panes = rest;
        const next = [...(to.panes ?? [])];
        at = clampIndex(index, next.length);
        next.splice(at, 0, pane);
        to.panes = next;
        to.activePaneId = paneId;
        const parent = source.parent;
        if (rest.length === 0 && !allowEmptyGroups && parent?.children) {
          const position = parent.children.indexOf(from);
          parent.children.splice(position, 1);
          if (parent.type === 'split') {
            const sizes = ((parent.sizes as number[] | undefined) ?? []).filter(
              (_, i) => i !== position,
            );
            parent.sizes = normalizeSizes(sizes, parent.children.length, minSize).sizes;
          }
        }
      }
      focusedPaneId = paneId;
      change({
        reason: 'move',
        nodeId: to.id,
        paneId,
        fromGroupId: from.id,
        index: at,
        affectedIds: uniqueIds([paneId, from.id, to.id]),
      });
    },

    loadLayout(snapshot, loadOptions = {}) {
      const strategy = loadOptions.onError ?? 'throw';
      const reuse = loadOptions.reuseContent ?? true;
      const token = ++loadSeq;
      emit('beforeLoad', { snapshot });
      if (token !== loadSeq) {
        return { ok: false, superseded: true, usedFallback: false, warnings: [] };
      }

      let prepared: { layout: DockLayout; warnings: LayoutWarning[] };
      let failure: DockLayoutError | undefined;
      try {
        prepared = prepareSnapshot(snapshot, loadOptions.migrate, minSize);
      } catch (cause) {
        const error =
          cause instanceof DockLayoutError
            ? cause
            : new DockLayoutError(
                cause instanceof Error ? cause.message : String(cause),
              );
        emit('loadError', { error, strategy });
        if (strategy === 'throw') throw error;
        if (strategy === 'keep') {
          return { ok: false, superseded: false, usedFallback: false, error, warnings: [] };
        }
        failure = error;
        prepared = { layout: clone(defaultState), warnings: [] };
      }

      const oldIds = getPanes(state.root).map((p) => p.id);
      const newIds = getPanes(prepared.layout.root).map((p) => p.id);
      const oldSet = new Set(oldIds);
      const reusedIds = reuse ? newIds.filter((id) => oldSet.has(id)) : [];
      const reusedSet = new Set(reusedIds);
      const addedIds = newIds.filter((id) => !reusedSet.has(id));
      const removedIds = oldIds.filter((id) => !reusedSet.has(id));
      const summary: LoadSummary = {
        added: addedIds.length,
        removed: removedIds.length,
        reused: reusedIds.length,
        addedIds,
        removedIds,
        reusedIds,
      };
      const focusPaneId =
        focusedPaneId !== undefined && newIds.includes(focusedPaneId)
          ? focusedPaneId
          : newIds[0];

      applyLayout(prepared.layout, 'load');
      warnings.splice(0, warnings.length, ...prepared.warnings);
      focusedPaneId = focusPaneId;
      const usedFallback = failure !== undefined;
      emit('afterLoad', {
        ...summary,
        focusPaneId,
        usedFallback,
        warnings: [...prepared.warnings],
      });
      return {
        ok: !usedFallback,
        superseded: false,
        usedFallback,
        error: failure,
        warnings: [...prepared.warnings],
        summary,
      };
    },

    resetLayout(resetOptions = {}) {
      const scope = resetOptions.scope ?? 'all';
      const keepDocuments =
        scope === 'tools' ? true : (resetOptions.keepDocuments ?? false);
      buildReset(scope, keepDocuments); // fail early, before asking to confirm
      if (resetOptions.skipConfirm !== true) {
        let prevented = false;
        const event: ResetConfirmEvent = {
          scope,
          keepDocuments,
          get defaultPrevented() {
            return prevented;
          },
          preventDefault() {
            prevented = true;
          },
        };
        emit('resetConfirm', event);
        if (prevented) return false;
      }
      applyLayout(buildReset(scope, keepDocuments), 'reset');
      return true;
    },

    batch<T>(fn: () => T): T {
      if (batchDepth > 0) {
        batchDepth += 1;
        try {
          return fn();
        } finally {
          batchDepth -= 1;
        }
      }
      mutating();
      const saved = {
        state: clone(state),
        warnings: [...warnings],
        pending: [...pending],
        focused: focusedPaneId,
      };
      batchDepth = 1;
      let result: T;
      try {
        result = fn();
      } catch (error) {
        batchDepth = 0;
        mutating();
        state = saved.state;
        warnings.splice(0, warnings.length, ...saved.warnings);
        pending = saved.pending;
        focusedPaneId = saved.focused;
        throw error;
      }
      batchDepth = 0;
      settle();
      return result;
    },

    flushChanges() {
      flush();
    },

    markRendered() {
      if (rendered) return;
      rendered = true;
      emit('ready', { layout: clone(state) });
    },

    on(type, listener) {
      const set = listeners.get(type) ?? new Set<(e: unknown) => void>();
      listeners.set(type, set);
      const fn = listener as (e: unknown) => void;
      set.add(fn);
      return () => {
        set.delete(fn);
      };
    },
  };
}