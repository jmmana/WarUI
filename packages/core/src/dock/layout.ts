/**
 * Layout model for WarDockManager (DOCK-A01-F01..F03, issue #288).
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
 */
import {
  DockLayoutError,
  type DockNode,
  type DockPane,
} from './document-area.js';

export interface DockLayout {
  root: DockNode;
  /** Unknown properties are preserved. */
  [property: string]: unknown;
}

export type LayoutChangeReason = 'resize' | 'activate' | 'move';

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
  reason: LayoutChangeReason;
  nodeId: string | undefined;
  paneId?: string | undefined;
  fromGroupId?: string | undefined;
  index?: number | undefined;
  layout: DockLayout;
}

export interface DockModelEventMap {
  ready: { layout: DockLayout };
  layoutChange: LayoutChangeEvent;
}

export interface DockModelOptions {
  /** Keep a tab group when its last pane is moved out. Default: true. */
  allowEmptyGroups?: boolean;
  /** Minimum size fraction of a split child. Default: MIN_SIZE. */
  minSize?: number;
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
 * the minimum are clamped, and the result is rescaled to sum to 1.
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

export function createDockModel(
  initial: DockLayout,
  options: DockModelOptions = {},
): DockModel {
  const allowEmptyGroups = options.allowEmptyGroups ?? true;
  const minSize = options.minSize ?? MIN_SIZE;
  const normalized = normalizeLayout(initial, minSize);
  const state = clone(normalized.layout);
  const warnings = [...normalized.warnings];
  const listeners = new Map<keyof DockModelEventMap, Set<(e: unknown) => void>>();
  let rendered = false;

  const emit = <K extends keyof DockModelEventMap>(
    type: K,
    event: DockModelEventMap[K],
  ): void => {
    for (const listener of [...(listeners.get(type) ?? [])]) listener(event);
  };

  const change = (event: Omit<LayoutChangeEvent, 'layout'>): void =>
    emit('layoutChange', { ...event, layout: clone(state) });

  const findGroupOf = (paneId: string) =>
    find(state.root, (n) => Boolean(n.panes?.some((p) => p.id === paneId)));

  return {
    getLayout: () => clone(state),
    getWarnings: () => [...warnings],

    setSizes(nodeId, sizes) {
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
      change({ reason: 'resize', nodeId });
    },

    activatePane(paneId) {
      const found = findGroupOf(paneId);
      if (!found) throw new DockLayoutError(`No pane with id "${paneId}".`);
      if (found.node.activePaneId === paneId) return;
      found.node.activePaneId = paneId;
      change({ reason: 'activate', nodeId: found.node.id, paneId });
    },

    movePane(paneId, targetGroupId, index) {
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
      change({
        reason: 'move',
        nodeId: to.id,
        paneId,
        fromGroupId: from.id,
        index: at,
      });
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