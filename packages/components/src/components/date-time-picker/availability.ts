/** Loads the unavailable days of a month once, ignoring answers that arrive for a cleared cache. */
export class AvailabilityStore {
  readonly days = new Set<string>();
  private readonly months = new Map<string, 'loading' | 'done' | 'error'>();
  private generation = 0;

  constructor(private readonly changed: () => void) {}

  status(key: string): 'loading' | 'done' | 'error' | undefined {
    return this.months.get(key);
  }

  load(
    key: string,
    fetch: () => Promise<readonly string[]>,
    failed: (error: unknown) => void,
  ): void {
    if (this.months.has(key) && this.months.get(key) !== 'error') return;
    const generation = this.generation;
    this.months.set(key, 'loading');
    void Promise.resolve()
      .then(fetch)
      .then(
        (days) => {
          if (generation !== this.generation) return;
          for (const day of days) this.days.add(day);
          this.months.set(key, 'done');
          this.changed();
        },
        (error: unknown) => {
          if (generation !== this.generation) return;
          this.months.set(key, 'error');
          failed(error);
          this.changed();
        },
      );
    this.changed();
  }

  clear(): void {
    this.generation++;
    this.months.clear();
    this.days.clear();
    this.changed();
  }
}
