/** Confirmed, cancelable and async bulk commands for WarMultiSelect. */
export interface MsBulkTarget {
  selectedValues: readonly unknown[];
  select(value: unknown): boolean;
  deselect(value: unknown): boolean;
}

export interface MsBulkOptions {
  /** Ask before a destructive change; resolve false to cancel. */
  confirm?: (info: {
    action: string;
    count: number;
  }) => boolean | Promise<boolean>;
  /** Called before the change; return false (or call preventDefault) to cancel. */
  onBefore?: (info: {
    action: string;
    values: readonly unknown[];
  }) => boolean | void;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
  /** Values processed between progress ticks and yields to the event loop. */
  batch?: number;
}

export interface MsBulkResult {
  action: string;
  status: 'done' | 'cancelled' | 'declined' | 'aborted';
  processed: number;
}

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

/** Runs a bulk select/deselect with confirmation, lifecycle cancel, progress and abort. */
export async function msBulk(
  target: MsBulkTarget,
  action: 'select' | 'deselect',
  values: readonly unknown[],
  options: MsBulkOptions = {},
): Promise<MsBulkResult> {
  if (options.onBefore?.({ action, values }) === false)
    return { action, status: 'cancelled', processed: 0 };
  const destructive = action === 'deselect';
  if (destructive && options.confirm) {
    const ok = await options.confirm({ action, count: values.length });
    if (!ok) return { action, status: 'declined', processed: 0 };
  }
  const batch = options.batch ?? 50;
  let processed = 0;
  for (const value of values) {
    if (options.signal?.aborted)
      return { action, status: 'aborted', processed };
    if (action === 'select') target.select(value);
    else target.deselect(value);
    processed++;
    if (processed % batch === 0) {
      options.onProgress?.(processed, values.length);
      await tick();
    }
  }
  options.onProgress?.(processed, values.length);
  return { action, status: 'done', processed };
}

/** Select-all over remote data: known loaded values plus the server total and exclusions. */
export class MsRemoteSelection {
  private all = false;
  private readonly excluded = new Set<unknown>();
  constructor(
    readonly total: number,
    readonly loaded: () => readonly unknown[],
  ) {}

  /** True when only part of the matching data has been loaded. */
  get partial(): boolean {
    return this.loaded().length < this.total;
  }

  /** Prompt text offering to extend select-all past the loaded page. */
  escalationPrompt(): string | undefined {
    return this.partial
      ? `Only ${this.loaded().length} of ${this.total} are loaded. Select all ${this.total}?`
      : undefined;
  }

  selectAllMatching(): void {
    this.all = true;
    this.excluded.clear();
  }

  exclude(value: unknown): void {
    if (this.all) this.excluded.add(value);
  }

  include(value: unknown): void {
    this.excluded.delete(value);
  }

  get count(): number {
    return this.all ? this.total - this.excluded.size : 0;
  }

  get exclusions(): readonly unknown[] {
    return [...this.excluded];
  }

  isSelected(value: unknown): boolean {
    return this.all && !this.excluded.has(value);
  }
}
