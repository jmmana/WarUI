import type { OptionItem } from './options.js';

export interface ActiveTrackerOptions<T> {
  /** Identity of two options, normally `model.sameOption`. */
  same: (a: OptionItem<T>, b: OptionItem<T>) => boolean;
  /** Track the active option by identity (default) or fall back to its index. */
  preserveActiveOnUpdate?: boolean;
  /** Fires when the active option disappears, with the option that was removed. */
  onActiveRemoved?: (removed: OptionItem<T>) => void;
}

export interface ActiveUpdate<T> {
  active: OptionItem<T> | undefined;
  /** Index of the active option in the new list, or `-1`. */
  index: number;
  /** The previous active option no longer exists. */
  removed: boolean;
}

/**
 * Keeps the active (highlighted) option stable while the list changes underneath it. With
 * preservation on the active option is followed by identity, not by index. If it is removed the
 * next surviving option becomes active, or the previous one if it was last.
 */
export class ActiveTracker<T> {
  private list: readonly OptionItem<T>[] = [];
  private activeIndex = -1;

  constructor(private readonly options: ActiveTrackerOptions<T>) {}

  get active(): OptionItem<T> | undefined {
    return this.list[this.activeIndex];
  }

  get index(): number {
    return this.activeIndex;
  }

  /** Sets the initial list and the active index. */
  reset(options: readonly OptionItem<T>[], index = -1): void {
    this.list = options;
    this.activeIndex = index >= 0 && index < options.length ? index : -1;
  }

  setActiveIndex(index: number): void {
    this.activeIndex = index >= 0 && index < this.list.length ? index : -1;
  }

  /** Applies a new list and returns where the active option ended up. */
  update(next: readonly OptionItem<T>[]): ActiveUpdate<T> {
    const previous = this.active;
    const previousIndex = this.activeIndex;
    const oldList = this.list;
    this.list = next;
    if (!previous) {
      this.activeIndex = -1;
      return { active: undefined, index: -1, removed: false };
    }
    if (this.options.preserveActiveOnUpdate === false) {
      this.activeIndex = Math.min(previousIndex, next.length - 1);
      return { active: this.active, index: this.activeIndex, removed: false };
    }
    const found = next.findIndex((option) =>
      this.options.same(option, previous),
    );
    if (found >= 0) {
      this.activeIndex = found;
      return { active: next[found], index: found, removed: false };
    }
    this.options.onActiveRemoved?.(previous);
    this.activeIndex = this.successor(oldList, previousIndex, next);
    return { active: this.active, index: this.activeIndex, removed: true };
  }

  /** The first surviving option after the removed one; otherwise the closest one before it. */
  private successor(
    oldList: readonly OptionItem<T>[],
    removedIndex: number,
    next: readonly OptionItem<T>[],
  ): number {
    for (let i = removedIndex + 1; i < oldList.length; i++) {
      const candidate = oldList[i];
      const at = candidate
        ? next.findIndex((o) => this.options.same(o, candidate))
        : -1;
      if (at >= 0) return at;
    }
    for (let i = removedIndex - 1; i >= 0; i--) {
      const candidate = oldList[i];
      const at = candidate
        ? next.findIndex((o) => this.options.same(o, candidate))
        : -1;
      if (at >= 0) return at;
    }
    return next.length > 0 ? Math.min(removedIndex, next.length - 1) : -1;
  }
}

/**
 * How much to add to `scrollTop` so the active option stays where it was on screen after its
 * index moved. The residual shift is at most one row.
 */
export function scrollAdjustment(
  previousIndex: number,
  nextIndex: number,
  rowHeight: number,
): number {
  if (previousIndex < 0 || nextIndex < 0) return 0;
  return (nextIndex - previousIndex) * rowHeight;
}
