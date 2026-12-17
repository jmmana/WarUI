import type { TreeNode } from './tree-model.js';
import type {
  TreeDropPosition,
  Hist,
  TreeMoveRecord,
  TreeMoveSource,
  TreeDndProps,
} from './tree-dnd-types.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { PropertyValues } from 'lit';
import { groups } from './tree-dnd-registry.js';

/** State, wiring and lifecycle of the drag and drop controller. */
export abstract class TreeDndState {
  abstract stopScroll(): void;
  protected abstract winUp: (event: PointerEvent) => void;
  protected abstract cleanup(): void;
  abstract cancelDrag(
    reason?: 'escape' | 'outside' | 'blur' | 'dataChange' | 'api',
  ): boolean;
  protected abstract record(moves: TreeMoveRecord[]): void;
  protected abstract label(n: TreeNode): string;
  protected abstract emitMoved(
    moves: TreeMoveRecord[],
    source: TreeMoveSource,
  ): void;
  protected abstract restore(moves: TreeMoveRecord[]): void;
  protected abstract crossGridTarget(
    event: PointerEvent,
  ): { grid: WarTreeGrid; id: string; position: TreeDropPosition } | undefined;
  protected abstract transferTo(
    other: WarTreeGrid,
    id: string,
    position: TreeDropPosition,
    event?: PointerEvent,
  ): Promise<unknown>;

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

  protected history: Hist[] = [];

  protected cursor = 0;

  protected batchDepth = 0;

  protected batchMoves_: TreeMoveRecord[] = [];

  protected candidate:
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

  protected autoOpened = new Set<string>();

  protected expandTimer: ReturnType<typeof setTimeout> | undefined;

  protected expandFor = '';

  protected scrollTimer: ReturnType<typeof setInterval> | undefined;

  protected scrollSpeed = 0;

  protected dragCalls = 0;

  protected lastKey = '';

  protected lastValidity: { reason?: string; ok: boolean } = { ok: true };

  protected focusId: string | undefined;

  protected externalNodes: TreeNode[] = [];

  readonly canDropCalls = { count: 0 };

  constructor(protected readonly grid: WarTreeGrid) {}

  protected get g(): WarTreeGrid & TreeDndProps {
    return this.grid;
  }

  protected fire(name: string, detail: unknown, cancelable = false): boolean {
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

  protected bump(): void {
    this.grid.requestUpdate();
  }
}
