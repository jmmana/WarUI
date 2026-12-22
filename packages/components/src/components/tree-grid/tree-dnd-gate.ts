import type { PropertyValues } from 'lit';
import { html, nothing, type TemplateResult } from 'lit';
import { loadFeature } from '../../base/features.js';
import { TreeDndRows } from './tree-dnd-rows.js';
import { TreeLazyPart } from './tree-lazy-part.js';
import type { TreeDnd } from './tree-dnd.js';
import type { TreeMoveResult } from './tree-dnd-types.js';

type DragModule = typeof import('./features/drag.js');

/**
 * Programmatic moves and what rows show of a drag, standing in until the drag
 * gestures arrive. The loaded controller then takes over this one's state.
 */
export class TreeDndGate extends TreeDndRows {
  private readonly part = new TreeLazyPart<DragModule>(this.grid, 'drag');

  /** Moves still running here; the state is not handed over meanwhile. */
  private runningMoves = 0;

  /** The full controller once its code is there and this one is idle. */
  getController(): TreeDnd | TreeDndGate {
    const module = this.part.module;
    if (!module || this.runningMoves || this.pendingMoves || this.batchDepth)
      return this;
    return Object.assign(module.createDragController(this.grid), this);
  }

  override async moveNodes(
    ...args: Parameters<TreeDndRows['moveNodes']>
  ): Promise<TreeMoveResult> {
    this.runningMoves++;
    try {
      return await super.moveNodes(...args);
    } finally {
      this.runningMoves--;
    }
  }

  /** True when a property asks for drag gestures. */
  private isWanted(): boolean {
    const g = this.g;
    return !!(
      g.rowDragEnabled ||
      g.externalDropEnabled ||
      g.externalDragEnabled ||
      g.keyboardMoveEnabled ||
      g.dragGroup
    );
  }

  override sync(changed: PropertyValues): void {
    super.sync(changed);
    if (this.isWanted() && !this.part.hasFailed) this.part.load();
  }

  override renderLive(): TemplateResult | typeof nothing {
    return html`${super.renderLive()}${this.part.renderFailure()}`;
  }

  /** Nothing is dragged before the gestures arrive. */
  cancelDrag(): boolean {
    return false;
  }

  protected cleanup(): void {
    this.part.close();
  }

  /** Enters keyboard move mode once the code is there. */
  enterMoveMode(id: string): boolean {
    if (!this.g.keyboardMoveEnabled || !this.node(id)) return false;
    this.part.load(() => void this.grid.dnd.enterMoveMode(id));
    return true;
  }

  /** Drops a move mode still waiting to start. */
  exitMoveMode(): boolean {
    this.part.close();
    return false;
  }

  /** Moves or copies nodes into another grid, once the code is there. */
  async transferNodes(
    ...args: Parameters<TreeDnd['transferNodes']>
  ): Promise<TreeMoveResult> {
    await loadFeature(this.grid, 'drag');
    const controller = this.grid.dnd;
    return controller instanceof TreeDndGate
      ? { status: 'rejected', reason: 'unavailable', moves: [] }
      : controller.transferNodes(...args);
  }

  /** No preview without a drag. */
  renderPreview(): typeof nothing {
    return nothing;
  }

  /** No drop indicator without a drag. */
  renderIndicator(): typeof nothing {
    return nothing;
  }

  /** Gestures made before the code arrives are ignored. */
  onPointerDown(): void {}

  /** Ignored until the code arrives. */
  onPointerMove(): void {}

  /** Ignored until the code arrives. */
  onPointerUp(): void {}

  /** Ignored until the code arrives. */
  onPointerCancel(): void {}

  /** Ignored until the code arrives. */
  onDragStart(): void {}

  /** Ignored until the code arrives. */
  onDragOver(): void {}

  /** Ignored until the code arrives. */
  async onDrop(): Promise<void> {}

  /** Ignored until the code arrives. */
  onDragEnd(): void {}

  /** Ignored until the code arrives. */
  onBlur(): void {}

  /** No move keys until the code arrives. */
  onKeydown(): boolean {
    return false;
  }
}
