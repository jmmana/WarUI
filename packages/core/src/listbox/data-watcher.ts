/** How a new `data` array is compared with the previous one. */
export type ChangeDetection = 'reference' | 'shallow' | 'manual';

export interface DataWatcherOptions<T> {
  /**
   * `reference`: a new array identity is a change. `shallow`: same length and same item
   * references is no change. `manual`: only {@link DataWatcher.refresh} applies changes.
   */
  changeDetection?: ChangeDetection;
  /** Fires once per detected change with the new items. */
  onDataChange?: (items: readonly T[]) => void;
}

/** Detects changes of a data array and reports each one exactly once. */
export class DataWatcher<T> {
  private applied: readonly T[];
  private pending: readonly T[] | undefined;

  constructor(
    initial: readonly T[],
    private readonly options: DataWatcherOptions<T> = {},
  ) {
    this.applied = initial;
  }

  /** The items currently in effect. */
  get items(): readonly T[] {
    return this.applied;
  }

  /** Offers new data. Returns `true` when it was applied as a change. */
  set(next: readonly T[]): boolean {
    if (this.options.changeDetection === 'manual') {
      this.pending = next;
      return false;
    }
    return this.apply(next);
  }

  /** Applies data held back by `manual` mode, or the given data. Returns `true` on a change. */
  refresh(next?: readonly T[]): boolean {
    const data = next ?? this.pending ?? this.applied;
    this.pending = undefined;
    return this.apply(data);
  }

  private apply(next: readonly T[]): boolean {
    const mode = this.options.changeDetection ?? 'reference';
    const same =
      next === this.applied ||
      (mode === 'shallow' &&
        next.length === this.applied.length &&
        next.every((item, index) => Object.is(item, this.applied[index])));
    if (same) return false;
    this.applied = next;
    this.options.onDataChange?.(next);
    return true;
  }
}
