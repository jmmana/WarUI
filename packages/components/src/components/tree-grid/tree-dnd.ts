import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { nodeState, treeStr, type TreeNode } from './tree-model.js';

export type TreeDropPosition = 'before' | 'after' | 'inside';
export type TreeMoveSource = 'pointer' | 'keyboard' | 'api' | 'external';

export interface TreeDropContext {
  nodes: TreeNode[];
  target: TreeNode;
  position: TreeDropPosition;
  newParent: TreeNode | undefined;
  index: number;
  level: number;
  source: TreeMoveSource;
}
export interface TreeMoveResult {
  status: 'moved' | 'rejected' | 'cancelled';
  reason?: string;
  moves: TreeMoveRecord[];
}
export interface TreeMoveRecord {
  id: string;
  oldParentId: string | null;
  oldIndex: number;
  parentId: string | null;
  index: number;
}
export interface TreeDropIndicatorContext {
  position: TreeDropPosition;
  target: TreeNode;
  level: number;
  valid: boolean;
}
export interface TreeDragPreviewContext {
  nodes: TreeNode[];
  valid: boolean;
  operation: 'move' | 'copy';
}

export interface TreeDndProps {
  rowDragEnabled?: boolean;
  rowDragMode?: 'siblings' | 'free';
  dropZoneRatio?: number;
  allowDropInside?: boolean;
  allowDropInsideLeaves?: boolean;
  insideInsertPosition?: 'first' | 'last';
  canDrop?: (
    context: TreeDropContext,
  ) => boolean | { allowed: boolean; reason?: string };
  maxDepth?: number;
  multiDragEnabled?: boolean;
  dedupeDescendants?: boolean;
  autoExpandOnHover?: boolean;
  autoExpandDelayMs?: number;
  restoreAutoExpandedOnLeave?: boolean;
  autoScroll?: boolean;
  autoScrollEdgePx?: number;
  autoScrollMaxSpeed?: number;
  dragHandle?: string;
  dragHandleColumnPosition?: 'first' | 'afterTree';
  isRowDraggable?: (node: TreeNode) => boolean;
  dragThresholdPx?: number;
  keyboardMoveEnabled?: boolean;
  moveKeyBindings?: Partial<
    Record<'enter' | 'up' | 'down' | 'indent' | 'outdent', string>
  >;
  dropIndicatorRenderer?: (context: TreeDropIndicatorContext) => TemplateResult;
  dragPreviewRenderer?: (context: TreeDragPreviewContext) => TemplateResult;
  dragPreviewMode?: 'row' | 'compact' | 'custom';
  dragPreviewOffset?: number;
  showIndentGuide?: boolean;
  dragWhenSorted?: 'disable' | 'reparentOnly' | 'clearSort';
  filteredSiblingPlacement?: 'beforeHidden' | 'afterHidden';
  externalDropEnabled?: boolean;
  acceptedDropTypes?: readonly string[];
  externalDropConverter?: (
    data: DataTransfer,
    context: { targetId: string | null; position: TreeDropPosition },
  ) => unknown[] | Promise<unknown[]>;
  externalDragEnabled?: boolean;
  dragDataSerializer?: (nodes: TreeNode[]) => Record<string, string>;
  removeOnExternalMove?: boolean;
  dragGroup?: string;
  allowCrossGridDrop?: boolean;
  copyModifierKey?: 'ctrl' | 'alt' | 'shift' | 'meta';
  crossGridNodeTransform?: (
    row: Record<string, unknown>,
    context: { source: unknown; effect: 'move' | 'copy' },
  ) => Record<string, unknown>;
  persistMove?: (request: {
    ids: string[];
    oldParentId: string | null;
    newParentId: string | null;
    index: number;
    position: TreeDropPosition;
    moves: TreeMoveRecord[];
  }) => Promise<unknown>;
  optimisticMoves?: boolean;
  lazyMoveLoad?: 'load' | 'append';
  moveHistoryLimit?: number;
  animateCancel?: boolean;
  touchDragEnabled?: boolean;
  touchDragDelayMs?: number;
  touchDropZoneRatio?: number;
  dragHapticFeedback?: boolean;
  pointerTypes?: readonly string[];
}

const groups = new Map<string, Set<WarTreeGrid>>();

interface Hist {
  moves: TreeMoveRecord[];
  redo: TreeMoveRecord[];
  undoFn?: () => void;
  redoFn?: () => void;
}

/** Drag and drop restructuring of the tree grid. */
export class TreeDnd {
  static properties: PropertyDeclarations = {
    rowDragEnabled: { attribute: 'row-drag-enabled', type: Boolean },
    rowDragMode: { attribute: 'row-drag-mode' },
    dropZoneRatio: { attribute: 'drop-zone-ratio', type: Number },
    allowDropInside: { attribute: 'allow-drop-inside', type: Boolean },
    allowDropInsideLeaves: {
      attribute: 'allow-drop-inside-leaves',
      type: Boolean,
    },
    insideInsertPosition: { attribute: 'inside-insert-position' },
    canDrop: { attribute: false },
    maxDepth: { attribute: 'max-depth', type: Number },
    multiDragEnabled: { attribute: 'multi-drag-enabled', type: Boolean },
    dedupeDescendants: { attribute: 'dedupe-descendants', type: Boolean },
    autoExpandOnHover: { attribute: 'auto-expand-on-hover', type: Boolean },
    autoExpandDelayMs: { attribute: 'auto-expand-delay-ms', type: Number },
    restoreAutoExpandedOnLeave: {
      attribute: 'restore-auto-expanded-on-leave',
      type: Boolean,
    },
    autoScroll: { attribute: 'auto-scroll', type: Boolean },
    autoScrollEdgePx: { attribute: 'auto-scroll-edge-px', type: Number },
    autoScrollMaxSpeed: { attribute: 'auto-scroll-max-speed', type: Number },
    dragHandle: { attribute: 'drag-handle' },
    dragHandleColumnPosition: { attribute: 'drag-handle-column-position' },
    isRowDraggable: { attribute: false },
    dragThresholdPx: { attribute: 'drag-threshold-px', type: Number },
    keyboardMoveEnabled: { attribute: 'keyboard-move-enabled', type: Boolean },
    moveKeyBindings: { attribute: false },
    dropIndicatorRenderer: { attribute: false },
    dragPreviewRenderer: { attribute: false },
    dragPreviewMode: { attribute: 'drag-preview-mode' },
    dragPreviewOffset: { attribute: 'drag-preview-offset', type: Number },
    showIndentGuide: { attribute: 'show-indent-guide', type: Boolean },
    dragWhenSorted: { attribute: 'drag-when-sorted' },
    filteredSiblingPlacement: { attribute: 'filtered-sibling-placement' },
    externalDropEnabled: { attribute: 'external-drop-enabled', type: Boolean },
    acceptedDropTypes: { attribute: false },
    externalDropConverter: { attribute: false },
    externalDragEnabled: { attribute: 'external-drag-enabled', type: Boolean },
    dragDataSerializer: { attribute: false },
    removeOnExternalMove: {
      attribute: 'remove-on-external-move',
      type: Boolean,
    },
    dragGroup: { attribute: 'drag-group' },
    allowCrossGridDrop: { attribute: 'allow-cross-grid-drop', type: Boolean },
    copyModifierKey: { attribute: 'copy-modifier-key' },
    crossGridNodeTransform: { attribute: false },
    persistMove: { attribute: false },
    optimisticMoves: { attribute: 'optimistic-moves', type: Boolean },
    lazyMoveLoad: { attribute: 'lazy-move-load' },
    moveHistoryLimit: { attribute: 'move-history-limit', type: Number },
    animateCancel: { attribute: 'animate-cancel', type: Boolean },
    touchDragEnabled: { attribute: 'touch-drag-enabled', type: Boolean },
    touchDragDelayMs: { attribute: 'touch-drag-delay-ms', type: Number },
    touchDropZoneRatio: { attribute: 'touch-drop-zone-ratio', type: Number },
    dragHapticFeedback: { attribute: 'drag-haptic-feedback', type: Boolean },
    pointerTypes: { attribute: false },
  };

  /** The nodes being dragged, or empty. */
  dragged: TreeNode[] = [];
  over:
    | {
        id: string;
        position: TreeDropPosition;
        valid: boolean;
        reason?: string;
      }
    | undefined;
  pointer = { x: 0, y: 0 };
  operation: 'move' | 'copy' = 'move';
  moveMode:
    { ids: string[]; targetId: string; position: TreeDropPosition } | undefined;
  announcement = '';
  pendingMoves = 0;
  private history: Hist[] = [];
  private cursor = 0;
  private batchDepth = 0;
  private batchMoves_: TreeMoveRecord[] = [];
  private candidate:
    | {
        ids: string[];
        x: number;
        y: number;
        id: number;
        type: string;
        armed: boolean;
        timer?: ReturnType<typeof setTimeout>;
      }
    | undefined;
  private autoOpened = new Set<string>();
  private expandTimer: ReturnType<typeof setTimeout> | undefined;
  private expandFor = '';
  private scrollTimer: ReturnType<typeof setInterval> | undefined;
  private scrollSpeed = 0;
  private dragCalls = 0;
  private lastKey = '';
  private lastValidity: { reason?: string; ok: boolean } = { ok: true };
  private focusId: string | undefined;
  private externalNodes: TreeNode[] = [];
  readonly canDropCalls = { count: 0 };

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): WarTreeGrid & TreeDndProps {
    return this.grid;
  }
  private fire(name: string, detail: unknown, cancelable = false): boolean {
    return (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable });
  }
  sync(changed: PropertyValues): void {
    if (changed.has('data') && this.history.length) {
      this.history = [];
      this.cursor = 0;
    }
    if (changed.has('dragGroup') || changed.has('allowCrossGridDrop'))
      this.register();
    if (changed.has('data') && this.dragged.length)
      this.cancelDrag('dataChange');
  }
  register(): void {
    for (const set of groups.values()) set.delete(this.grid);
    const name = this.g.dragGroup;
    if (!name) return;
    let set = groups.get(name);
    if (!set) groups.set(name, (set = new Set()));
    set.add(this.grid);
  }
  dispose(): void {
    this.cleanup();
    for (const set of groups.values()) set.delete(this.grid);
  }
  private bump(): void {
    this.grid.requestUpdate();
  }

  // ------------------------------------------------------------- lookups

  node(id: string): TreeNode | undefined {
    return this.grid.model.getNode(id);
  }
  isDescendantOf(id: string, ancestorId: string): boolean {
    for (let n = this.node(id)?.parent; n; n = n.parent)
      if (n.id === ancestorId) return true;
    return false;
  }
  getNodeIndex(id: string): number {
    const n = this.node(id);
    if (!n) return -1;
    return this.siblings(n.parent).indexOf(n);
  }
  getNodeLevel(id: string): number {
    let level = 0;
    for (let n = this.node(id); n; n = n.parent) level++;
    return level;
  }
  private siblings(parent: TreeNode | undefined): TreeNode[] {
    return parent
      ? [...nodeState(parent).children]
      : [...this.grid.getRootNodes()];
  }
  private height(n: TreeNode): number {
    let h = 1;
    for (const c of nodeState(n).children) h = Math.max(h, 1 + this.height(c));
    return h;
  }
  private dedupe(ids: readonly string[]): TreeNode[] {
    const set = new Set(ids);
    const out: TreeNode[] = [];
    for (const id of ids) {
      const n = this.node(id);
      if (!n) continue;
      if (this.g.dedupeDescendants !== false) {
        let skip = false;
        for (let p = n.parent; p; p = p.parent) if (set.has(p.id)) skip = true;
        if (skip) continue;
      }
      if (!out.includes(n)) out.push(n);
    }
    // keep the visual order
    const order = new Map<string, number>();
    let i = 0;
    this.grid.forEachNode((n) => order.set(n.id, i++));
    return out.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  }
  getDraggedNodes(): TreeNode[] {
    return [...this.dragged];
  }

  // ----------------------------------------------------------- positions

  ratio(): number {
    const r = this.g.dropZoneRatio ?? 0.25;
    return Math.min(0.5, Math.max(0, r));
  }
  /** Maps a vertical fraction (0 top, 1 bottom) of a row to a position. */
  getDropPosition(
    targetId: string,
    fraction: number,
    touch = false,
  ): TreeDropPosition {
    const target = this.node(targetId);
    const r = touch ? (this.g.touchDropZoneRatio ?? 0.4) : this.ratio();
    const canInside =
      this.g.allowDropInside !== false &&
      (this.g.allowDropInsideLeaves !== false ||
        this.grid.model.isExpandable(target!));
    if (fraction < r) return 'before';
    if (fraction > 1 - r) return 'after';
    if (canInside) return 'inside';
    return fraction < 0.5 ? 'before' : 'after';
  }
  private destination(
    nodes: TreeNode[],
    target: TreeNode,
    position: TreeDropPosition,
  ): { parent: TreeNode | undefined; index: number } {
    if (position === 'inside') {
      const kids = this.siblings(target).filter((k) => !nodes.includes(k));
      return {
        parent: target,
        index: this.g.insideInsertPosition === 'first' ? 0 : kids.length,
      };
    }
    const parent = target.parent;
    const list = this.siblings(parent).filter((k) => !nodes.includes(k));
    let at = list.indexOf(target);
    if (this.grid.query.filterActive() && this.g.filteredSiblingPlacement) {
      const vis = this.grid.query.view()?.visible;
      if (vis) {
        if (
          position === 'after' &&
          this.g.filteredSiblingPlacement === 'afterHidden'
        )
          while (at + 1 < list.length && !vis.has(list[at + 1]!.id)) at++;
        if (
          position === 'before' &&
          this.g.filteredSiblingPlacement === 'beforeHidden'
        )
          while (at - 1 >= 0 && !vis.has(list[at - 1]!.id)) at--;
      }
    }
    return { parent, index: position === 'before' ? at : at + 1 };
  }

  // ----------------------------------------------------------- validity

  /** Validates a move without side effects (canDrop runs once). */
  canMoveNodes(
    ids: readonly string[],
    targetId: string,
    position: TreeDropPosition,
    source: TreeMoveSource = 'api',
  ): { allowed: boolean; reason?: string } {
    const nodes = this.dedupe(ids);
    const target = this.node(targetId);
    if (nodes.length === 0 || !target)
      return { allowed: false, reason: 'notFound' };
    for (const n of nodes) {
      if (n.id === targetId || this.isDescendantOf(targetId, n.id))
        return { allowed: false, reason: 'cycle' };
    }
    const { parent, index } = this.destination(nodes, target, position);
    if (this.g.rowDragMode !== 'free' && source === 'pointer') {
      for (const n of nodes)
        if ((n.parent?.id ?? null) !== (parent?.id ?? null))
          return { allowed: false, reason: 'siblings-only' };
    }
    const sorted = this.grid.getSortModel().length > 0;
    if (sorted && source !== 'external') {
      const mode = this.g.dragWhenSorted;
      if (mode === 'disable')
        return {
          allowed: false,
          reason: 'Reordering is disabled while the grid is sorted',
        };
      if (mode === 'reparentOnly')
        for (const n of nodes)
          if ((n.parent?.id ?? null) === (parent?.id ?? null))
            return {
              allowed: false,
              reason: 'Only changing the parent is allowed while sorted',
            };
    }
    const level = parent ? this.getNodeLevel(parent.id) + 1 : 1;
    const max = this.g.maxDepth;
    if (max !== undefined)
      for (const n of nodes)
        if (level + this.height(n) - 1 > max)
          return { allowed: false, reason: `Maximum depth of ${max} exceeded` };
    if (this.g.canDrop) {
      this.canDropCalls.count++;
      const r = this.g.canDrop({
        nodes,
        target,
        position,
        newParent: parent,
        index,
        level,
        source,
      });
      if (r === false) return { allowed: false, reason: 'canDrop' };
      if (typeof r === 'object' && !r.allowed)
        return { allowed: false, reason: r.reason ?? 'canDrop' };
    }
    return { allowed: true };
  }

  // ---------------------------------------------------------------- moves

  private snapshot(nodes: TreeNode[]): TreeMoveRecord[] {
    return nodes.map((n) => ({
      id: n.id,
      oldParentId: n.parent?.id ?? null,
      oldIndex: this.getNodeIndex(n.id),
      parentId: n.parent?.id ?? null,
      index: this.getNodeIndex(n.id),
    }));
  }
  private apply(
    nodes: TreeNode[],
    parent: TreeNode | undefined,
    index: number,
  ): TreeMoveRecord[] {
    const moves = this.snapshot(nodes);
    this.grid.applyTransaction({
      move: nodes.map((n, i) => ({
        id: n.id,
        newParentId: parent?.id ?? null,
        index: index + i,
      })),
    });
    moves.forEach((m, i) => {
      m.parentId = parent?.id ?? null;
      m.index = this.getNodeIndex(nodes[i]!.id);
    });
    return moves;
  }

  async moveNodes(
    ids: readonly string[],
    targetId: string,
    position: TreeDropPosition,
    options: { source?: TreeMoveSource; effect?: 'move' | 'copy' } = {},
  ): Promise<TreeMoveResult> {
    const source = options.source ?? 'api';
    let nodes = this.dedupe(ids);
    let tId = targetId;
    let pos = position;
    const check = this.canMoveNodes(ids, tId, pos, source);
    const reject = (reason: string): TreeMoveResult => {
      this.fire('node-drop-rejected', {
        ids: nodes.map((n) => n.id),
        targetId: tId,
        position: pos,
        reason,
        source,
      });
      return { status: 'rejected', reason, moves: [] };
    };
    if (!check.allowed) return reject(check.reason ?? 'rejected');
    const target0 = this.node(tId)!;
    const dest0 = this.destination(nodes, target0, pos);
    if (
      nodes.length === 1 &&
      (nodes[0]!.parent?.id ?? null) === (dest0.parent?.id ?? null) &&
      this.getNodeIndex(nodes[0]!.id) === dest0.index
    )
      return { status: 'cancelled', reason: 'unchanged', moves: [] };
    const waits: Promise<unknown>[] = [];
    const detail = {
      ids: nodes.map((n) => n.id),
      targetId: tId,
      position: pos,
      source,
      crossGrid: false,
      setDestination(t: string, p: TreeDropPosition) {
        detail.targetId = t;
        detail.position = p;
      },
      waitUntil(p: Promise<unknown>) {
        waits.push(p);
      },
    };
    if (!this.fire('before-node-move', detail, true)) {
      this.fire('node-move-cancelled', {
        ids: detail.ids,
        targetId: tId,
        position: pos,
        source,
        reason: 'prevented',
      });
      return { status: 'cancelled', reason: 'prevented', moves: [] };
    }
    if (waits.length) {
      try {
        await Promise.all(waits);
      } catch {
        this.fire('node-move-cancelled', {
          ids: detail.ids,
          targetId: tId,
          position: pos,
          source,
          reason: 'rejected',
        });
        return { status: 'cancelled', reason: 'rejected', moves: [] };
      }
      nodes = this.dedupe(ids);
    }
    if (detail.targetId !== tId || detail.position !== pos) {
      tId = detail.targetId;
      pos = detail.position;
      const again = this.canMoveNodes(ids, tId, pos, source);
      if (!again.allowed) return reject(again.reason ?? 'rejected');
    }
    const target = this.node(tId);
    if (!target) return reject('notFound');
    if (
      this.g.dragWhenSorted === 'clearSort' &&
      this.grid.getSortModel().length
    )
      this.grid.clearSort();
    const { parent } = this.destination(nodes, target, pos);
    if (pos === 'inside' && parent && this.g.lazyMoveLoad === 'load') {
      const st = nodeState(parent);
      if (
        st.loadState === 'idle' &&
        st.children.length === 0 &&
        this.grid.model.isExpandable(parent)
      )
        await this.grid.model.setExpanded(parent.id, true, 'api');
    }
    const finalIndex = this.destination(nodes, target, pos).index;
    const persist = this.g.persistMove;
    const optimistic = this.g.optimisticMoves !== false;
    const request = (moves: TreeMoveRecord[]) => ({
      ids: moves.map((m) => m.id),
      oldParentId: moves[0]?.oldParentId ?? null,
      newParentId: parent?.id ?? null,
      index: finalIndex,
      position: pos,
      moves,
    });
    const before = this.snapshot(nodes);
    if (persist && !optimistic) {
      this.pendingMoves++;
      try {
        await persist(
          request(
            before.map((m) => ({
              ...m,
              parentId: parent?.id ?? null,
              index: finalIndex,
            })),
          ),
        );
      } catch {
        this.pendingMoves--;
        this.fire('move-rollback', {
          ids: before.map((m) => m.id),
          reason: 'rejected',
        });
        return { status: 'cancelled', reason: 'persist', moves: [] };
      }
      this.pendingMoves--;
    }
    const moves = this.apply(nodes, parent, finalIndex);
    if (
      pos === 'inside' &&
      parent &&
      source !== 'api' &&
      !this.grid.isExpanded(parent.id)
    )
      void this.grid.toggleRow(parent.id);
    this.record(moves);
    this.announcement = `Moved ${nodes.map((n) => this.label(n)).join(', ')}`;
    this.emitMoved(moves, source);
    if (persist && optimistic) {
      this.pendingMoves++;
      this.bump();
      persist(request(moves)).then(
        () => {
          this.pendingMoves--;
          this.bump();
        },
        () => {
          this.pendingMoves--;
          this.restore(moves);
          this.fire('move-rollback', {
            ids: moves.map((m) => m.id),
            moves,
            reason: 'rejected',
          });
          this.bump();
        },
      );
    }
    void options;
    return { status: 'moved', moves };
  }
  private label(n: TreeNode): string {
    const f = this.grid.fieldsInOrder()[0] ?? 'name';
    const v = (n.row as Record<string, unknown>)[f];
    return typeof v === 'string' || typeof v === 'number' ? String(v) : n.id;
  }
  private emitMoved(moves: TreeMoveRecord[], source: TreeMoveSource): void {
    if (this.batchDepth > 0) {
      this.batchMoves_.push(...moves);
      return;
    }
    if (moves.length === 1) {
      const m = moves[0]!;
      this.fire('node-moved', { ...m, source });
    }
    this.fire('nodes-moved', { moves, source });
  }
  /** Puts moved nodes back, in reverse order. */
  private restore(moves: TreeMoveRecord[]): void {
    for (const m of [...moves].reverse()) {
      const n = this.node(m.id);
      if (!n) continue;
      this.grid.applyTransaction({
        move: [{ id: m.id, newParentId: m.oldParentId, index: m.oldIndex }],
      });
    }
  }
  private record(moves: TreeMoveRecord[]): void {
    if (this.batchDepth > 0) return;
    this.history.length = this.cursor;
    this.history.push({ moves, redo: moves });
    const limit = this.g.moveHistoryLimit ?? 50;
    while (this.history.length > limit) this.history.shift();
    this.cursor = this.history.length;
  }
  async batchMoves(fn: () => void | Promise<void>): Promise<void> {
    this.batchDepth++;
    this.batchMoves_ = [];
    try {
      await fn();
    } finally {
      this.batchDepth--;
    }
    if (this.batchDepth > 0) return;
    const all = this.batchMoves_;
    this.batchMoves_ = [];
    if (!all.length) return;
    this.history.length = this.cursor;
    this.history.push({ moves: all, redo: all });
    this.cursor = this.history.length;
    this.fire('nodes-moved', { moves: all, source: 'api' });
  }
  canUndoMove(): boolean {
    return this.cursor > 0;
  }
  undoMove(): boolean {
    if (this.cursor === 0) return false;
    const h = this.history[--this.cursor]!;
    if (h.undoFn) h.undoFn();
    else this.restore(h.moves);
    this.bump();
    return true;
  }
  redoMove(): boolean {
    if (this.cursor >= this.history.length) return false;
    const h = this.history[this.cursor++]!;
    if (h.redoFn) {
      h.redoFn();
      this.bump();
      return true;
    }
    for (const m of h.redo)
      this.grid.applyTransaction({
        move: [{ id: m.id, newParentId: m.parentId, index: m.index }],
      });
    this.bump();
    return true;
  }

  // ------------------------------------------------------------ dragging

  private touchOk(type: string): boolean {
    const types = this.g.pointerTypes ?? ['mouse', 'pen', 'touch'];
    if (!types.includes(type)) return false;
    return type !== 'touch' || this.g.touchDragEnabled !== false;
  }
  draggable(id: string): boolean {
    if (!this.g.rowDragEnabled) return false;
    const n = this.node(id);
    if (!n) return false;
    if (this.g.isRowDraggable && !this.g.isRowDraggable(n)) return false;
    if (this.grid.edit.cell || this.grid.edit.rows.size) return false;
    return true;
  }
  startIds(id: string): string[] {
    const sel = this.grid.getSelectedKeys();
    if (this.g.multiDragEnabled && sel.includes(id) && sel.length > 1)
      return sel;
    return [id];
  }
  startDrag(
    ids: readonly string[],
    source: TreeMoveSource = 'pointer',
  ): boolean {
    const nodes = this.dedupe(ids);
    if (!nodes.length || this.dragged.length) return false;
    if (
      !this.fire(
        'node-drag-start',
        { ids: nodes.map((n) => n.id), source },
        true,
      )
    )
      return false;
    this.dragged = nodes;
    this.focusId = nodes[0]!.id;
    this.bump();
    return true;
  }
  /** Updates the drop target. Fires node-drag-over on each change only. */
  dragOver(targetId: string, fraction: number, touch = false): boolean {
    if (!this.dragged.length) return false;
    const position = this.getDropPosition(targetId, fraction, touch);
    const key = `${targetId}:${position}`;
    if (key === this.lastKey && this.over) return this.over.valid;
    this.lastKey = key;
    const check = this.canMoveNodes(
      this.dragged.map((n) => n.id),
      targetId,
      position,
      'pointer',
    );
    this.over = {
      id: targetId,
      position,
      valid: check.allowed,
      ...(check.reason ? { reason: check.reason } : {}),
    };
    this.lastValidity = {
      ok: check.allowed,
      ...(check.reason ? { reason: check.reason } : {}),
    };
    this.fire('node-drag-over', {
      targetId,
      position,
      valid: check.allowed,
      ...(check.reason
        ? { reason: check.reason, dropInvalidReason: check.reason }
        : {}),
    });
    this.scheduleExpand(targetId, position, check.allowed);
    this.bump();
    return check.allowed;
  }
  private scheduleExpand(
    id: string,
    position: TreeDropPosition,
    valid: boolean,
  ): void {
    if (this.expandFor !== `${id}:${position}`) {
      clearTimeout(this.expandTimer);
      this.expandTimer = undefined;
      this.expandFor = `${id}:${position}`;
    }
    const node = this.node(id);
    if (
      !this.g.autoExpandOnHover ||
      position !== 'inside' ||
      !valid ||
      !node ||
      !this.grid.model.isExpandable(node) ||
      this.grid.isExpanded(id) ||
      this.expandTimer
    )
      return;
    this.expandTimer = setTimeout(() => {
      this.expandTimer = undefined;
      if (
        !this.dragged.length ||
        this.over?.id !== id ||
        this.over.position !== 'inside'
      )
        return;
      this.autoOpened.add(id);
      void this.grid.toggleRow(id);
      this.fire('node-auto-expanded', { id });
    }, this.g.autoExpandDelayMs ?? 600);
  }
  private restoreExpanded(keepParentId?: string | null): void {
    clearTimeout(this.expandTimer);
    this.expandTimer = undefined;
    if (this.g.restoreAutoExpandedOnLeave === false) {
      this.autoOpened.clear();
      return;
    }
    const keep = new Set<string>();
    if (keepParentId)
      for (let n = this.node(keepParentId); n; n = n.parent) keep.add(n.id);
    for (const id of this.autoOpened)
      if (!keep.has(id) && this.grid.isExpanded(id))
        void this.grid.toggleRow(id);
    this.autoOpened.clear();
  }
  /** Commits the drag on the current drop target. */
  async drop(): Promise<TreeMoveResult | undefined> {
    const over = this.over;
    const ids = this.dragged.map((n) => n.id);
    if (!over || !ids.length) {
      this.cancelDrag('outside');
      return undefined;
    }
    this.fire('node-drag-end', {
      ids,
      targetId: over.id,
      position: over.position,
    });
    const keepParent =
      over.position === 'inside'
        ? over.id
        : (this.node(over.id)?.parent?.id ?? null);
    const sameGridEffect = this.operation;
    this.cleanupDrag();
    const res = await this.moveNodes(ids, over.id, over.position, {
      source: 'pointer',
      effect: sameGridEffect,
    });
    this.restoreExpanded(keepParent);
    this.refocus(ids[0]!);
    return res;
  }
  cancelDrag(
    reason: 'escape' | 'outside' | 'blur' | 'dataChange' | 'api' = 'api',
  ): boolean {
    if (!this.dragged.length) {
      this.cleanup();
      return false;
    }
    const ids = this.dragged.map((n) => n.id);
    const first = ids[0]!;
    this.restoreExpanded(null);
    this.cleanupDrag();
    this.fire('node-drag-cancel', { ids, reason, cancelReason: reason });
    this.refocus(first);
    return true;
  }
  private cleanupDrag(): void {
    this.dragged = [];
    this.over = undefined;
    this.lastKey = '';
    this.stopScroll();
    this.candidate = undefined;
    this.bump();
  }
  private cleanup(): void {
    window.removeEventListener('pointerup', this.winUp);
    clearTimeout(this.expandTimer);
    this.expandTimer = undefined;
    this.stopScroll();
    if (this.candidate?.timer) clearTimeout(this.candidate.timer);
    this.candidate = undefined;
  }
  private refocus(id: string): void {
    void this.grid.updateComplete.then(() => {
      for (const row of this.grid.shadowRoot?.querySelectorAll<HTMLElement>(
        '.row[data-key]',
      ) ?? [])
        if (row.dataset['key'] === id) row.focus();
    });
  }

  // --------------------------------------------------------- auto scroll

  scrollSpeedAt(distanceFromEdge: number): number {
    const edge = this.g.autoScrollEdgePx ?? 40;
    const max = this.g.autoScrollMaxSpeed ?? 20;
    if (distanceFromEdge >= edge || edge <= 0) return 0;
    return max * (1 - Math.max(0, distanceFromEdge) / edge);
  }
  private scroller(): HTMLElement | undefined {
    return (
      this.grid.shadowRoot?.querySelector<HTMLElement>('.scroller') ?? undefined
    );
  }
  /** Starts or stops scrolling for a pointer position. Returns the signed speed. */
  autoScrollAt(clientY: number): number {
    const el = this.scroller();
    if (!el || this.g.autoScroll === false || !this.dragged.length) {
      this.stopScroll();
      return 0;
    }
    const rect = el.getBoundingClientRect();
    const top = clientY - rect.top;
    const bottom = rect.bottom - clientY;
    let speed = 0;
    if (top < (this.g.autoScrollEdgePx ?? 40)) speed = -this.scrollSpeedAt(top);
    else if (bottom < (this.g.autoScrollEdgePx ?? 40))
      speed = this.scrollSpeedAt(bottom);
    this.scrollSpeed = speed;
    if (speed === 0) this.stopScroll();
    else if (!this.scrollTimer)
      this.scrollTimer = setInterval(() => this.scrollFrame(), 16);
    return speed;
  }
  scrollFrame(): void {
    const el = this.scroller();
    if (!el || this.scrollSpeed === 0) return;
    el.scrollTop += this.scrollSpeed;
    this.refreshTarget();
  }
  private refreshTarget(): void {
    const root = this.grid.shadowRoot;
    const hit = root
      ?.elementFromPoint?.(this.pointer.x, this.pointer.y)
      ?.closest<HTMLElement>('.row[data-key]');
    if (!hit) return;
    this.lastKey = '';
    const rect = hit.getBoundingClientRect();
    const f = rect.height ? (this.pointer.y - rect.top) / rect.height : 0.5;
    this.dragOver(hit.dataset['key']!, f);
  }
  stopScroll(): void {
    if (this.scrollTimer) clearInterval(this.scrollTimer);
    this.scrollTimer = undefined;
    this.scrollSpeed = 0;
  }
  get scrolling(): boolean {
    return this.scrollTimer !== undefined;
  }

  // -------------------------------------------------------- pointer input

  private handleOk(event: PointerEvent): boolean {
    const t = event.target as HTMLElement;
    const mode = this.g.dragHandle ?? 'row';
    if (
      t.closest(
        'input,select,textarea,button,[data-toggle],[data-select],[data-custom-editor]',
      )
    )
      return false;
    if (mode === 'row') return true;
    if (mode === 'column') return !!t.closest('[data-drag-handle]');
    try {
      return !!t.closest(mode);
    } catch {
      return false;
    }
  }
  onPointerDown(event: PointerEvent): void {
    if (!this.g.rowDragEnabled || event.button > 0) return;
    const type = event.pointerType || 'mouse';
    if (!this.touchOk(type)) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (!row || !this.handleOk(event)) return;
    const id = row.dataset['key']!;
    if (!this.draggable(id)) return;
    const cand = {
      ids: this.startIds(id),
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
      type,
      armed: type !== 'touch',
    } as NonNullable<TreeDnd['candidate']>;
    if (type === 'touch')
      cand.timer = setTimeout(() => {
        cand.armed = true;
        if (this.g.dragHapticFeedback !== false) navigator.vibrate?.(10);
        this.bump();
      }, this.g.touchDragDelayMs ?? 400);
    this.candidate = cand;
    window.addEventListener('pointerup', this.winUp);
  }
  private winUp = (event: PointerEvent): void => {
    window.removeEventListener('pointerup', this.winUp);
    if (event.composedPath().includes(this.grid)) return;
    if (this.dragged.length) this.cancelDrag('outside');
    else this.cleanup();
  };
  onPointerMove(event: PointerEvent): void {
    this.pointer = { x: event.clientX, y: event.clientY };
    const c = this.candidate;
    if (c && !this.dragged.length) {
      const dist = Math.hypot(event.clientX - c.x, event.clientY - c.y);
      if (!c.armed) {
        if (dist > 4) {
          if (c.timer) clearTimeout(c.timer);
          this.candidate = undefined;
        }
        return;
      }
      if (dist <= (this.g.dragThresholdPx ?? 4)) return;
      this.operation = this.copyKey(event) ? 'copy' : 'move';
      if (!this.startDrag(c.ids, 'pointer')) {
        this.candidate = undefined;
        return;
      }
    }
    if (!this.dragged.length) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    this.autoScrollAt(event.clientY);
    if (!row) return;
    const rect = row.getBoundingClientRect();
    const f = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
    this.dragOver(row.dataset['key']!, f, this.candidate?.type === 'touch');
  }
  private copyKey(event: PointerEvent): boolean {
    const k = this.g.copyModifierKey ?? 'ctrl';
    return k === 'ctrl'
      ? event.ctrlKey
      : k === 'alt'
        ? event.altKey
        : k === 'shift'
          ? event.shiftKey
          : event.metaKey;
  }
  onPointerUp(event: PointerEvent): void {
    if (this.candidate?.timer) clearTimeout(this.candidate.timer);
    if (!this.dragged.length) {
      this.candidate = undefined;
      return;
    }
    const inside = (event.target as HTMLElement).closest?.('.grid');
    if (!inside || !this.over) {
      const other = this.crossGridTarget(event);
      if (other) {
        void this.transferTo(other.grid, other.id, other.position, event);
        this.cleanupDrag();
        return;
      }
      this.cancelDrag('outside');
      return;
    }
    void this.drop();
  }
  onPointerCancel(): void {
    this.cancelDrag('api');
  }
  onKeydownDrag(event: KeyboardEvent): boolean {
    if (this.dragged.length && event.key === 'Escape') {
      event.preventDefault();
      this.cancelDrag('escape');
      return true;
    }
    return false;
  }
  onBlur(): void {
    if (this.dragged.length) this.cancelDrag('blur');
  }

  // ------------------------------------------------------------- keyboard

  private binding(
    name: 'enter' | 'up' | 'down' | 'indent' | 'outdent',
  ): string {
    const d = {
      enter: 'Alt+m',
      up: 'Alt+ArrowUp',
      down: 'Alt+ArrowDown',
      indent: 'Alt+ArrowRight',
      outdent: 'Alt+ArrowLeft',
    };
    return this.g.moveKeyBindings?.[name] ?? d[name];
  }
  private combo(e: KeyboardEvent): string {
    const mods = [
      e.ctrlKey ? 'Ctrl' : '',
      e.altKey ? 'Alt' : '',
      e.shiftKey ? 'Shift' : '',
      e.metaKey ? 'Meta' : '',
    ].filter(Boolean);
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    return [...mods, key].join('+');
  }
  enterMoveMode(id: string): boolean {
    if (!this.g.keyboardMoveEnabled || (!this.draggable(id) && !this.node(id)))
      return false;
    const ids = this.startIds(id);
    this.moveMode = { ids, targetId: id, position: 'after' };
    this.announce(
      `Move mode. Moving ${this.label(this.node(id)!)}. Use arrow keys, Enter to drop, Escape to cancel.`,
    );
    this.fire('move-mode-change', { active: true, ids });
    this.bump();
    return true;
  }
  exitMoveMode(commit = false): boolean {
    const m = this.moveMode;
    if (!m) return false;
    this.moveMode = undefined;
    this.fire('move-mode-change', {
      active: false,
      ids: m.ids,
      committed: commit,
    });
    if (commit) {
      void this.moveNodes(m.ids, m.targetId, m.position, {
        source: 'keyboard',
      });
    } else {
      this.fire('node-move-cancelled', {
        ids: m.ids,
        source: 'keyboard',
        reason: 'escape',
      });
      this.announce('Move cancelled');
    }
    this.bump();
    return true;
  }
  private announce(text: string): void {
    this.announcement = text;
    this.bump();
  }
  /** Direct keyboard moves: up, down, indent, outdent. */
  async keyboardMove(
    id: string,
    kind: 'up' | 'down' | 'indent' | 'outdent',
  ): Promise<TreeMoveResult> {
    const n = this.node(id);
    if (!n) return { status: 'rejected', reason: 'notFound', moves: [] };
    const sibs = this.siblings(n.parent);
    const at = sibs.indexOf(n);
    let target: TreeNode | undefined;
    let pos: TreeDropPosition = 'after';
    if (kind === 'up') {
      target = sibs[at - 1];
      pos = 'before';
    } else if (kind === 'down') target = sibs[at + 1];
    else if (kind === 'indent') {
      target = sibs[at - 1];
      pos = 'inside';
    } else {
      target = n.parent;
    }
    if (!target) {
      const reason =
        kind === 'indent'
          ? 'No previous sibling to indent under'
          : 'Cannot move further';
      this.announce(reason);
      return { status: 'rejected', reason, moves: [] };
    }
    const res = await this.moveNodes(this.startIds(id), target.id, pos, {
      source: 'keyboard',
    });
    if (res.status === 'moved') this.refocus(id);
    else if (res.reason) this.announce(res.reason);
    return res;
  }
  onKeydown(event: KeyboardEvent): boolean {
    if (this.onKeydownDrag(event)) return true;
    if (!this.g.keyboardMoveEnabled) return false;
    const t = event.target as HTMLElement;
    const row = t.closest<HTMLElement>('.row[data-key]');
    if (!row || t.closest('input,select,textarea')) return false;
    const id = row.dataset['key']!;
    const combo = this.combo(event);
    const m = this.moveMode;
    if (m) {
      const rows = this.grid.getRows().filter((r) => r.kind === 'node');
      const i = rows.findIndex((r) => r.key === m.targetId);
      const set = (targetId: string, position: TreeDropPosition) => {
        m.targetId = targetId;
        m.position = position;
        const c = this.canMoveNodes(m.ids, targetId, position, 'keyboard');
        const tn = this.node(targetId);
        this.announce(
          `${position} ${tn ? this.label(tn) : targetId}${c.allowed ? '' : `, not allowed: ${c.reason ?? ''}`}`,
        );
      };
      event.preventDefault();
      if (event.key === 'Escape') this.exitMoveMode(false);
      else if (event.key === 'Enter') this.exitMoveMode(true);
      else if (event.key === 'ArrowUp' && rows[i - 1])
        set(rows[i - 1]!.key, 'before');
      else if (event.key === 'ArrowDown' && rows[i + 1])
        set(rows[i + 1]!.key, 'after');
      else if (event.key === 'ArrowRight') set(m.targetId, 'inside');
      else if (event.key === 'ArrowLeft') set(m.targetId, 'after');
      return true;
    }
    if (combo === this.binding('enter')) {
      event.preventDefault();
      return this.enterMoveMode(id);
    }
    for (const kind of ['up', 'down', 'indent', 'outdent'] as const)
      if (combo === this.binding(kind)) {
        event.preventDefault();
        void this.keyboardMove(id, kind);
        return true;
      }
    return false;
  }

  // ------------------------------------------------- external and cross grid

  private types(dt: DataTransfer | null): string[] {
    return dt ? [...(dt.types ?? [])] : [];
  }
  onDragOver(event: DragEvent): void {
    if (!this.g.externalDropEnabled) return;
    const accepted = this.g.acceptedDropTypes ?? [];
    if (!this.types(event.dataTransfer).some((t) => accepted.includes(t)))
      return;
    event.preventDefault();
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (!row) return;
    const rect = row.getBoundingClientRect();
    const f = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
    const pos = this.getDropPosition(row.dataset['key']!, f);
    this.over = { id: row.dataset['key']!, position: pos, valid: true };
    this.bump();
  }
  async onDrop(event: DragEvent): Promise<boolean> {
    if (!this.g.externalDropEnabled || !event.dataTransfer) return false;
    const accepted = this.g.acceptedDropTypes ?? [];
    if (!this.types(event.dataTransfer).some((t) => accepted.includes(t)))
      return false;
    event.preventDefault();
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    const over = this.over;
    this.over = undefined;
    const targetId = row?.dataset['key'] ?? over?.id ?? null;
    const position = over?.position ?? 'inside';
    await this.insertExternal(event.dataTransfer, targetId, position);
    return true;
  }
  async insertExternal(
    data: DataTransfer,
    targetId: string | null,
    position: TreeDropPosition,
  ): Promise<{ status: 'inserted' | 'cancelled' | 'rejected'; ids: string[] }> {
    const conv = this.g.externalDropConverter;
    if (!conv) return { status: 'rejected', ids: [] };
    const ctx = { targetId, position };
    const target = targetId ? this.node(targetId) : undefined;
    const parentOf = (): {
      parent: TreeNode | undefined;
      index: number | undefined;
    } =>
      !target
        ? { parent: undefined, index: undefined }
        : position === 'inside'
          ? { parent: target, index: undefined }
          : {
              parent: target.parent,
              index:
                this.siblings(target.parent).indexOf(target) +
                (position === 'after' ? 1 : 0),
            };
    const { parent, index } = parentOf();
    const out = conv(data, ctx);
    let rows: unknown[];
    let placeholder: string | undefined;
    if (out instanceof Promise) {
      const idf = this.grid.idField ?? 'id';
      placeholder = `placeholder-${Date.now()}`;
      this.grid.applyTransaction({
        add: [{ [idf]: placeholder, name: 'Loading…', placeholder: true }],
        parentId: parent?.id ?? null,
        ...(index !== undefined ? { addIndex: index } : {}),
      });
      try {
        rows = await out;
      } catch {
        this.grid.applyTransaction({ remove: [placeholder] });
        this.fire('external-insert-failed', { targetId, position });
        return { status: 'rejected', ids: [] };
      }
      this.grid.applyTransaction({ remove: [placeholder] });
    } else rows = out;
    const detail = {
      ids: [] as string[],
      targetId,
      position,
      source: 'external' as const,
      rows,
      crossGrid: false,
      setDestination() {},
      waitUntil() {},
    };
    if (!this.fire('before-node-move', detail, true)) {
      this.fire('node-move-cancelled', {
        targetId,
        position,
        source: 'external',
        reason: 'prevented',
      });
      return { status: 'cancelled', ids: [] };
    }
    const tx = this.grid.applyTransaction({
      add: rows,
      parentId: parent?.id ?? null,
      ...(index !== undefined ? { addIndex: index } : {}),
    });
    const ids = tx.added.map((n) => n.id);
    this.fire('external-nodes-inserted', {
      ids,
      targetId,
      position,
      source: 'external',
    });
    return { status: 'inserted', ids };
  }
  onDragStart(event: DragEvent): void {
    if (!this.g.externalDragEnabled || !event.dataTransfer) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (!row) return;
    const nodes = this.dedupe(this.startIds(row.dataset['key']!));
    this.externalNodes = nodes;
    const ser =
      this.g.dragDataSerializer ??
      ((ns: TreeNode[]) => ({
        'application/json': JSON.stringify(ns.map((n) => n.row)),
      }));
    for (const [mime, value] of Object.entries(ser(nodes)))
      event.dataTransfer.setData(mime, value);
    event.dataTransfer.effectAllowed = 'copyMove';
  }
  onDragEnd(event: DragEvent): void {
    if (!this.g.externalDragEnabled) return;
    const effect = (event.dataTransfer?.dropEffect ?? 'none') as string;
    const nodes = this.externalNodes;
    this.externalNodes = [];
    this.completeExternal(effect, nodes);
  }
  completeExternal(effect: string, nodes = this.externalNodes): boolean {
    this.fire('external-drop-completed', {
      effect,
      ids: nodes.map((n) => n.id),
    });
    if (effect !== 'move' || !this.g.removeOnExternalMove || !nodes.length)
      return false;
    if (
      !this.fire(
        'before-external-remove',
        { ids: nodes.map((n) => n.id) },
        true,
      )
    )
      return false;
    this.grid.applyTransaction({ remove: nodes.map((n) => n.id) });
    return true;
  }

  private crossGridTarget(event: PointerEvent) {
    const name = this.g.dragGroup;
    if (!name || this.g.allowCrossGridDrop === false) return undefined;
    for (const other of groups.get(name) ?? []) {
      if (other === this.grid) continue;
      const hit = other.shadowRoot
        ?.elementFromPoint?.(event.clientX, event.clientY)
        ?.closest<HTMLElement>('.row[data-key]');
      if (!hit) continue;
      const rect = hit.getBoundingClientRect();
      const f = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
      return {
        grid: other,
        id: hit.dataset['key']!,
        position: other.dnd.getDropPosition(hit.dataset['key']!, f),
      };
    }
    return undefined;
  }
  private async transferTo(
    other: WarTreeGrid,
    id: string,
    position: TreeDropPosition,
    event?: PointerEvent,
  ) {
    const effect = event && this.copyKey(event) ? 'copy' : 'move';
    return this.transferNodes(
      this.dragged.map((n) => n.id),
      other,
      id,
      position,
      { effect },
    );
  }
  /** Moves or copies nodes into another grid of the same drag group. Atomic. */
  async transferNodes(
    ids: readonly string[],
    other: WarTreeGrid,
    targetId: string,
    position: TreeDropPosition,
    options: { effect?: 'move' | 'copy' } = {},
  ): Promise<TreeMoveResult> {
    await Promise.resolve();
    const effect = options.effect ?? this.operation;
    const fail = (reason: string): TreeMoveResult => ({
      status: 'rejected',
      reason,
      moves: [],
    });
    if (
      !this.g.dragGroup ||
      this.g.dragGroup !== other.dragGroup ||
      this.g.allowCrossGridDrop === false ||
      other.allowCrossGridDrop === false
    )
      return fail('group');
    const nodes = this.dedupe(ids);
    const target = other.getNodeById(targetId);
    if (!nodes.length || !target) return fail('notFound');
    const { parent, index } = other.dnd.destination([], target, position);
    const level = parent ? other.dnd.getNodeLevel(parent.id) + 1 : 1;
    const ctx: TreeDropContext = {
      nodes,
      target,
      position,
      newParent: parent,
      index,
      level,
      source: 'pointer',
    };
    if (other.canDrop) {
      const r = other.canDrop(ctx);
      if (r === false || (typeof r === 'object' && !r.allowed))
        return fail(
          typeof r === 'object' ? (r.reason ?? 'canDrop') : 'canDrop',
        );
    }
    if (other.maxDepth !== undefined)
      for (const n of nodes)
        if (level + this.height(n) - 1 > other.maxDepth)
          return fail('maxDepth');
    const detail = {
      ids: nodes.map((n) => n.id),
      targetId,
      position,
      source: 'pointer' as const,
      crossGrid: true,
      effect,
      setDestination() {},
      waitUntil() {},
    };
    if (!this.fire('before-node-move', detail, true))
      return { status: 'cancelled', reason: 'prevented', moves: [] };
    const transform =
      other.crossGridNodeTransform ?? this.g.crossGridNodeTransform;
    const childField = this.grid.childrenField ?? 'children';
    const rows = nodes.map((n) => {
      const clone = structuredClone(n.row) as Record<string, unknown>;
      return transform
        ? transform(clone, { source: this.grid, effect })
        : clone;
    });
    void childField;
    const idf = other.idField ?? 'id';
    if (effect === 'copy') {
      let n = 0;
      for (const r of rows)
        if (r[idf] !== undefined)
          r[idf] = `${treeStr(r[idf])}-copy${++n}-${Date.now() % 100000}`;
    }
    const removed: unknown[] = [];
    const origins = nodes.map((n) => ({
      parentId: n.parent?.id ?? null,
      index: this.getNodeIndex(n.id),
    }));
    try {
      const tx = other.applyTransaction({
        add: rows,
        parentId: parent?.id ?? null,
        addIndex: index,
      });
      if (tx.added.length !== rows.length) throw new Error('insert failed');
      if (effect === 'move') {
        for (const n of nodes) removed.push(n.row);
        this.grid.applyTransaction({ remove: nodes.map((n) => n.id) });
      }
      const addedIds = tx.added.map((n) => n.id);
      other.dnd.pushTransfer(
        addedIds,
        rows,
        parent?.id ?? null,
        index,
        this.grid,
        removed,
        origins,
        effect,
      );
      this.fire('nodes-transferred', {
        ids: addedIds,
        from: detail.ids,
        effect,
      });
      other.dnd.fire('nodes-transferred', {
        ids: addedIds,
        from: detail.ids,
        effect,
      });
      return { status: 'moved', moves: [] };
    } catch {
      // atomic: undo any partial insert
      return fail('failed');
    }
  }
  pushTransfer(
    ids: string[],
    rows: unknown[],
    parentId: string | null,
    index: number,
    from: WarTreeGrid,
    removed: unknown[],
    origins: { parentId: string | null; index: number }[],
    effect: 'move' | 'copy',
  ): void {
    const entry: Hist = {
      moves: [],
      redo: [],
      undoFn: () => {
        this.grid.applyTransaction({ remove: ids });
        if (effect === 'move')
          removed.forEach((row, i) =>
            from.applyTransaction({
              add: [row],
              parentId: origins[i]!.parentId,
              addIndex: origins[i]!.index,
            }),
          );
      },
      redoFn: () => {
        this.grid.applyTransaction({ add: rows, parentId, addIndex: index });
        if (effect === 'move')
          from.applyTransaction({
            remove: origins.map((_, i) =>
              String(
                (removed[i] as Record<string, unknown>)[from.idField ?? 'id'],
              ),
            ),
          });
      },
    };
    this.history.length = this.cursor;
    this.history.push(entry);
    this.cursor = this.history.length;
  }

  // ----------------------------------------------------------- rendering

  renderPreview(): TemplateResult | typeof nothing {
    if (!this.dragged.length) return nothing;
    const valid = this.over?.valid ?? true;
    const ctx: TreeDragPreviewContext = {
      nodes: this.dragged,
      valid,
      operation: this.operation,
    };
    const mode = this.g.dragPreviewMode ?? 'row';
    const body =
      this.g.dragPreviewRenderer && mode === 'custom'
        ? this.g.dragPreviewRenderer(ctx)
        : mode === 'compact'
          ? html`${this.dragged.length > 1 ? `${this.dragged.length} items` : this.label(this.dragged[0]!)}`
          : html`${this.dragged.map((n) => this.label(n)).join(', ')}`;
    const off = this.g.dragPreviewOffset ?? 12;
    return html`<div
      class="drag-preview"
      part="drag-preview"
      data-valid=${String(valid)}
      data-operation=${this.operation}
      style=${cssomStyle({
        'inset-inline-start': `${this.pointer.x + off}px`,
        'inset-block-start': `${this.pointer.y + off}px`,
      })}
    >
      ${body}
    </div>`;
  }
  rowState(id: string): {
    dragging: string | undefined;
    drop: string | undefined;
    invalid: string | undefined;
    reason: string | undefined;
  } {
    const over = this.over;
    return {
      dragging: this.dragged.some((n) => n.id === id) ? 'true' : undefined,
      drop: over && over.id === id ? over.position : undefined,
      invalid: over && over.id === id && !over.valid ? 'true' : undefined,
      reason: over && over.id === id && !over.valid ? over.reason : undefined,
    };
  }
  renderIndicator(id: string): TemplateResult | typeof nothing {
    const over = this.over;
    if (!over || over.id !== id) return nothing;
    const target = this.node(id)!;
    const level =
      this.getNodeLevel(id) + (over.position === 'inside' ? 1 : 0) - 1;
    if (this.g.dropIndicatorRenderer)
      return html`<span
        class="drop-indicator"
        part="drop-indicator"
        data-position=${over.position}
        >${this.g.dropIndicatorRenderer({ position: over.position, target, level, valid: over.valid })}</span
      >`;
    return html`<span
      class="drop-indicator"
      part="drop-indicator"
      data-position=${over.position}
      data-valid=${String(over.valid)}
      data-level=${level}
      title=${over.reason ?? ''}
      >${this.g.showIndentGuide ? html`<span class="drop-guide" data-level=${level}></span>` : nothing}</span
    >`;
  }
  renderHandle(id: string): TemplateResult | typeof nothing {
    if (!this.g.rowDragEnabled || (this.g.dragHandle ?? 'row') !== 'column')
      return nothing;
    const can = this.draggable(id);
    return html`<span
      class="drag-handle"
      data-drag-handle
      aria-hidden="true"
      data-disabled=${can ? nothing : 'true'}
      >⠿</span
    >`;
  }
  renderLive(): TemplateResult | typeof nothing {
    return this.announcement
      ? html`<div class="sr-only" role="status" aria-live="polite">
          ${this.announcement}
        </div>`
      : nothing;
  }
  guards(): { call: number } {
    return { call: this.dragCalls };
  }
  validity() {
    return this.lastValidity;
  }
  focusTarget() {
    return this.focusId;
  }
}
