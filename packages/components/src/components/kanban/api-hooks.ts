/** Where the board's lazy code asks the programmatic API; empty until `getKanbanApi` is used. */
import type { KanbanDrop } from './kanban-types.js';

export interface KanbanApiHook {
  /** A change was offered: `waits` is null when it was refused. */
  done(
    name: string,
    detail: object,
    waits: readonly PromiseLike<unknown>[] | null,
    retry?: () => void,
  ): void;
  /** Returns the ids to select, which may be fewer than asked. */
  select(next: readonly string[]): readonly string[];
  /** Returns why a target refuses the cards. */
  drop(drop: KanbanDrop): string | undefined;
  /** False stops the drag. */
  dragStart(ids: readonly string[]): boolean;
  dragEnd(ids: readonly string[], isDropped: boolean): void;
  /** True when the API took over the lane button. */
  lane(laneId: string): boolean;
  /** Why a handler of the API refused this change, if one did. */
  getReason(detail: object): string | undefined;
  /** Asks about a quick-add left blank; a reason when a handler refuses it. */
  getBlankReason(columnId: string): string | undefined;
  /** The pointer of a card drag moved. */
  hover(x: number, y: number): void;
}

export const apiHooks = new WeakMap<object, KanbanApiHook>();
