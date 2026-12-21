import { type DockNode, DockLayoutError } from './document-area.js';
import type { DockLayout, DockModelOptions, DockModel, DockModelEventMap, LayoutChangeEvent, LayoutWarning } from './layout-types.js';
import { MIN_SIZE, normalizeLayout, normalizeSizes, SIZE_TOLERANCE } from './layout-normalize.js';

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


/** Moves a pane to a group at an index; returns the final index, or undefined when nothing changed. */
function relocatePane(
  source: Found,
  to: DockNode,
  paneId: string,
  index: number,
  settings: { allowEmptyGroups: boolean; minSize: number },
): number | undefined {
  const from = source.node;
  const fromPanes = from.panes ?? [];
  const oldIndex = fromPanes.findIndex((p) => p.id === paneId);
  const pane = fromPanes[oldIndex];
  if (!pane) throw new DockLayoutError(`No pane with id "${paneId}".`);
  const rest = fromPanes.filter((p) => p.id !== paneId);
  if (from === to) {
    const at = clampIndex(index, rest.length);
    if (at === oldIndex) return undefined;
    rest.splice(at, 0, pane);
    from.panes = rest;
    return at;
  }
  if (from.activePaneId === paneId) {
    from.activePaneId =
      (fromPanes[oldIndex + 1] ?? fromPanes[oldIndex - 1])?.id ?? null;
  }
  from.panes = rest;
  const next = [...(to.panes ?? [])];
  const at = clampIndex(index, next.length);
  next.splice(at, 0, pane);
  to.panes = next;
  to.activePaneId = paneId;
  const parent = source.parent;
  if (rest.length === 0 && !settings.allowEmptyGroups && parent?.children)
    removeEmptyGroup(parent, from, settings.minSize);
  return at;
}

/** Removes an empty group from its parent and rescales the remaining sizes. */
function removeEmptyGroup(parent: DockNode, group: DockNode, minSize: number): void {
  const position = parent.children!.indexOf(group);
  parent.children!.splice(position, 1);
  if (parent.type === 'split') {
    const sizes = ((parent.sizes as number[] | undefined) ?? []).filter(
      (_, i) => i !== position,
    );
    parent.sizes = normalizeSizes(sizes, parent.children!.length, minSize).sizes;
  }
}

/** Sets a split's sizes; returns whether they changed. */
function applySizes(
  state: DockLayout,
  warnings: LayoutWarning[],
  nodeId: string,
  sizes: unknown,
  minSize: number,
): boolean {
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
  if (unchanged) return false;
  node.sizes = result.sizes;
  return true;
}

/** Finds the tab group that holds a pane. */
function findGroupOf(state: DockLayout, paneId: string): Found | undefined {
  return find(state.root, (n) =>
    Boolean(n.panes?.some((p) => p.id === paneId)),
  );
}

/** Creates a typed listener registry for the dock model events. */
function createDockEmitter(): Pick<DockModel, 'on'> & {
  emit: <K extends keyof DockModelEventMap>(
    type: K,
    event: DockModelEventMap[K],
  ) => void;
} {
  const listeners = new Map<keyof DockModelEventMap, Set<(e: unknown) => void>>();
  return {
    emit(type, event) {
      for (const listener of [...(listeners.get(type) ?? [])]) listener(event);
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

/** Moves a pane between groups; returns the change event, or undefined when nothing changed. */
function applyPaneMove(
  state: DockLayout,
  paneId: string,
  targetGroupId: string,
  index: number,
  settings: { allowEmptyGroups: boolean; minSize: number },
): Omit<LayoutChangeEvent, 'layout'> | undefined {
  const source = findGroupOf(state, paneId);
  if (!source) throw new DockLayoutError(`No pane with id "${paneId}".`);
  const target = find(
    state.root,
    (n) => n.id === targetGroupId && Array.isArray(n.panes),
  );
  if (!target) {
    throw new DockLayoutError(`No tab group with id "${targetGroupId}".`);
  }
  const at = relocatePane(source, target.node, paneId, index, settings);
  if (at === undefined) return undefined;
  return {
    reason: 'move',
    nodeId: target.node.id,
    paneId,
    fromGroupId: source.node.id,
    index: at,
  };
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
  const { emit, on } = createDockEmitter();
  let rendered = false;

  const change = (event: Omit<LayoutChangeEvent, 'layout'>): void =>
    emit('layoutChange', { ...event, layout: clone(state) });

  return {
    getLayout: () => clone(state),
    getWarnings: () => [...warnings],

    setSizes(nodeId, sizes) {
      if (applySizes(state, warnings, nodeId, sizes, minSize))
        change({ reason: 'resize', nodeId });
    },

    activatePane(paneId) {
      const found = findGroupOf(state, paneId);
      if (!found) throw new DockLayoutError(`No pane with id "${paneId}".`);
      if (found.node.activePaneId === paneId) return;
      found.node.activePaneId = paneId;
      change({ reason: 'activate', nodeId: found.node.id, paneId });
    },

    movePane(paneId, targetGroupId, index) {
      const event = applyPaneMove(state, paneId, targetGroupId, index, {
        allowEmptyGroups,
        minSize,
      });
      if (event) change(event);
    },

    markRendered() {
      if (rendered) return;
      rendered = true;
      emit('ready', { layout: clone(state) });
    },

    on,
  };
}
