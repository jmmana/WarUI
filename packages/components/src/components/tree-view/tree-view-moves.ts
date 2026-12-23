import { getFeatureController } from '../../base/features.js';
import type { MoveFeature } from './tree-view-host.js';
import { TreeViewInteraction } from './tree-view-interaction.js';
import type { WarTreeMovePlace } from './tree-view-types.js';

/** The methods that move nodes without dragging; their code loads on use. */
export class TreeViewMoves extends TreeViewInteraction {
  /**
   * Picks a node up, the current one by default, or the whole selection when it
   * is part of it. Nothing moves until `completeMove`.
   */
  async beginMove(key?: string): Promise<boolean> {
    return (await this.#getMove())?.begin(key) ?? false;
  }

  /** Drops the picked nodes at a target: the chosen one by default. */
  async completeMove(
    targetKey?: string,
    place?: WarTreeMovePlace,
  ): Promise<boolean> {
    return (await this.#getMove())?.complete(targetKey, place) ?? false;
  }

  /** Lets go of the picked nodes without moving them. */
  cancelMove(): void {
    getFeatureController<MoveFeature>(this, 'move')?.cancel();
  }

  async #getMove(): Promise<MoveFeature | undefined> {
    if (!(await this.need('move'))) return undefined;
    return getFeatureController<MoveFeature>(this, 'move');
  }
}
