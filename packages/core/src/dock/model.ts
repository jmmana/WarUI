import { normalizeLayout } from './normalize.js';
import { normalizeSizes } from './sizes.js';
import {
  DockLayoutError,
  type DockChangeEvent,
  type DockChangeReason,
  type DockLayout,
  type DockNode,
  type DockOrientation,
  type DockPane,
  type DockSplitNode,
  type DockTabsNode,
  type DockWarning,
} from './types.js';

export interface DockModelOptions {
  /**
   * Keep a tab group when its last pane leaves. Read at every mutation, so it
   * may be changed on the options object later. Default: true.
   */
  allowEmptyTabGroups?: boolean;
}

export interface DockModel {
  /** Returns a deep snapshot of the normalized layout. */
  getLayout(): DockLayout;
  /** Warnings produced while normalizing the supplied layout. */
  getWarnings(): readonly DockWarning[];
  /** Rescales `sizes` to sum 1. Returns false when nothing changed. */
  setSizes(nodeId: string, sizes: readonly number[]): boolean;
  setOrientation(nodeId: string, orientation: DockOrientation): boolean;
  activatePane(paneId: string): boolean;
  /** `index` is the final position inside the target group. */
  movePane(paneId: string, targetGroupId: string, index: number): boolean;
  removePane(paneId: string): boolean;
  /** Called by a renderer after its first render; fires `ready` exactly once. */
  markReady(): void;
  on(event: 'layoutChange', listener: (event: DockChangeEvent) => void): () => void;
  on(event: 'ready', listener: () => void): () => void;
}

interface Located {
  node: DockNode;
  parent: DockSplitNode | null;
}

function* walk(root: DockNode): Generator<Located> {
  const stack: Located[] = [{ node: root, parent: null }];
  for (let cur = stack.pop(); cur; cur = stack.pop()) {
    yield cur;
    if (cur.node.type === 'split') {
      for (let i = cur.node.children.length - 1; i >= 0; i--) {
        const child = cur.node.children[i];
        if (child) stack.push({ node: child, parent: cur.node });
      }
    }
  }
}

function clampIndex(index: number, max: number): number {
  return Number.isFinite(index)
    ? Math.min(max, Math.max(0, Math.trunc(index)))
    : max;
}

export function createDockModel(
  layout: unknown,
  options: DockModelOptions = {},
): DockModel {
  const { layout: state, warnings } = normalizeLayout(layout);
  const changeListeners = new Set<(event: DockChangeEvent) => void>();
  const readyListeners = new Set<() => void>();
  let ready = false;

  const getLayout = (): DockLayout =>
    JSON.parse(JSON.stringify(state)) as DockLayout;

  function findNode(id: string): Located | undefined {
    for (const located of walk(state.root)) {
      if (located.node.id === id) return located;
    }
    return undefined;
  }

  function findPane(
    paneId: string,
  ): { group: DockTabsNode; index: number; pane: DockPane } | undefined {
    for (const { node } of walk(state.root)) {
      if (node.type !== 'tabs') continue;
      const index = node.panes.findIndex((pane) => pane.id === paneId);
      const pane = node.panes[index];
      if (pane) return { group: node, index, pane };
    }
    return undefined;
  }

  function requirePane(paneId: string) {
    const found = findPane(paneId);
    if (!found) {
      throw new DockLayoutError('pane-not-found', `No pane "${paneId}".`);
    }
    return found;
  }

  function emit(
    reason: DockChangeReason,
    detail: { nodeId?: string; paneId?: string },
  ): void {
    const event: DockChangeEvent = { reason, ...detail, layout: getLayout() };
    for (const listener of [...changeListeners]) listener(event);
  }

  /** Removes a pane, activates its neighbor and prunes an emptied group. */
  function detach(group: DockTabsNode, index: number): void {
    const pane = group.panes[index];
    if (!pane) return;
    group.panes.splice(index, 1);
    if (group.activePaneId === pane.id) {
      const next = group.panes[index] ?? group.panes[index - 1];
      group.activePaneId = next?.id ?? null;
    }
    if (group.panes.length === 0 && options.allowEmptyTabGroups === false) {
      const parent = findNode(group.id)?.parent;
      if (!parent) return;
      const at = parent.children.indexOf(group);
      parent.children.splice(at, 1);
      parent.sizes.splice(at, 1);
      parent.sizes = normalizeSizes(parent.sizes, parent.children.length);
    }
  }

  function on(event: 'layoutChange', l: (e: DockChangeEvent) => void): () => void;
  function on(event: 'ready', l: () => void): () => void;
  function on(
    event: 'layoutChange' | 'ready',
    listener: ((e: DockChangeEvent) => void) | (() => void),
  ): () => void {
    if (event === 'ready') {
      const fn = listener as () => void;
      readyListeners.add(fn);
      return () => {
        readyListeners.delete(fn);
      };
    }
    const fn = listener as (e: DockChangeEvent) => void;
    changeListeners.add(fn);
    return () => {
      changeListeners.delete(fn);
    };
  }

  function requireSplit(nodeId: string): DockSplitNode {
    const found = findNode(nodeId);
    if (!found) {
      throw new DockLayoutError('node-not-found', `No node "${nodeId}".`);
    }
    if (found.node.type !== 'split') {
      throw new DockLayoutError('not-a-split', `Node "${nodeId}" is not a split.`);
    }
    return found.node;
  }

  return {
    getLayout,
    getWarnings: () => warnings,
    setSizes(nodeId, sizes) {
      const node = requireSplit(nodeId);
      if (sizes.length !== node.children.length) {
        throw new DockLayoutError(
          'invalid-sizes',
          `Expected ${node.children.length} sizes but received ${sizes.length}.`,
        );
      }
      const next = normalizeSizes(sizes, node.children.length);
      if (next.every((value, i) => value === node.sizes[i])) return false;
      node.sizes = next;
      emit('resize', { nodeId });
      return true;
    },
    setOrientation(nodeId, orientation) {
      const node = requireSplit(nodeId);
      if (node.orientation === orientation) return false;
      node.orientation = orientation;
      emit('orientation', { nodeId });
      return true;
    },
    activatePane(paneId) {
      const { group } = requirePane(paneId);
      if (group.activePaneId === paneId) return false;
      group.activePaneId = paneId;
      emit('activate', { nodeId: group.id, paneId });
      return true;
    },
    movePane(paneId, targetGroupId, index) {
      const source = requirePane(paneId);
      const targetNode = findNode(targetGroupId)?.node;
      if (!targetNode || targetNode.type !== 'tabs') {
        throw new DockLayoutError(
          'group-not-found',
          `No tab group "${targetGroupId}".`,
        );
      }
      const target = targetNode;
      if (source.group === target) {
        const to = clampIndex(index, target.panes.length - 1);
        if (to === source.index) return false;
        target.panes.splice(source.index, 1);
        target.panes.splice(to, 0, source.pane);
      } else {
        detach(source.group, source.index);
        target.panes.splice(clampIndex(index, target.panes.length), 0, source.pane);
        target.activePaneId = paneId;
      }
      emit('move', { nodeId: target.id, paneId });
      return true;
    },
    removePane(paneId) {
      const { group, index } = requirePane(paneId);
      detach(group, index);
      emit('close', { nodeId: group.id, paneId });
      return true;
    },
    markReady() {
      if (ready) return;
      ready = true;
      for (const listener of [...readyListeners]) listener();
    },
    on,
  };
}