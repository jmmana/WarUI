import type { MultiValueModel } from './multi-value-model.js';

export type BulkScope = 'all' | 'visible';
export type TriState = 'none' | 'some' | 'all';

export interface BulkOption<T> {
  value: T;
  disabled?: boolean;
  /** Group key for group-level commands. */
  group?: string;
}

export interface BulkResult<T> {
  /** The command changed the selection. */
  applied: boolean;
  added: readonly T[];
  removed: readonly T[];
  skipped: { disabled: number; locked: number; limit: number };
  /** Not all wanted values were selected because of the maximum. */
  truncated: boolean;
  /** A `beforeBulk` handler canceled the command. */
  canceled: boolean;
  message: string;
}

export type BulkCommand =
  | 'selectAll'
  | 'clearAll'
  | 'invert'
  | 'selectGroup'
  | 'deselectGroup'
  | 'undo'
  | 'redo';

export interface BulkConfig<T> {
  model: MultiValueModel<T>;
  /** Every option that is loaded. */
  options: () => readonly BulkOption<T>[];
  /** Options in the current filtered view. Defaults to all options. */
  visible?: () => readonly BulkOption<T>[];
  /** Server total, when options are paged and not all are loaded. */
  total?: () => number | undefined;
  /** Called before a bulk change; return `false` to cancel. */
  beforeBulk?: (event: {
    command: BulkCommand;
    values: readonly T[];
  }) => boolean | void;
  /** Per-group selection limit. */
  groupLimit?: (group: string) => number | undefined;
  /** Undo stack size. Default 20. */
  historySize?: number;
  onAnnounce?: (message: string) => void;
  /** Texts for the announcements. */
  messages?: Partial<{
    selected: (n: number) => string;
    cleared: (n: number) => string;
    limit: (max: number) => string;
  }>;
}

const none = (): BulkResult<never> => ({
  applied: false,
  added: [],
  removed: [],
  skipped: { disabled: 0, locked: 0, limit: 0 },
  truncated: false,
  canceled: false,
  message: '',
});

/**
 * Bulk commands for a multi-select: select all, clear, invert (over all or visible options),
 * group commands, tri-state, "select all matching" over remote data with exclusions, command
 * availability, cancelable lifecycle, announcements and undo/redo of bulk changes. Disabled
 * options are never selected; locked values are never removed; the maximum is respected.
 */
export class BulkSelection<T> {
  private readonly config: BulkConfig<T>;
  private past: (readonly T[])[] = [];
  private future: (readonly T[])[] = [];
  private matching = false;
  private excluded: T[] = [];

  constructor(config: BulkConfig<T>) {
    this.config = config;
  }

  private get model(): MultiValueModel<T> {
    return this.config.model;
  }

  private scoped(scope: BulkScope): readonly BulkOption<T>[] {
    return scope === 'visible' && this.config.visible
      ? this.config.visible()
      : this.config.options();
  }

  /** Tri-state for the select-all control over a scope. Disabled options do not count. */
  state(scope: BulkScope = 'all'): TriState {
    const options = this.scoped(scope).filter(
      (o) => !o.disabled || this.model.has(o.value),
    );
    if (options.length === 0) return 'none';
    const selected = options.filter((o) => this.model.has(o.value)).length;
    return selected === 0
      ? 'none'
      : selected === options.length
        ? 'all'
        : 'some';
  }

  /** Count text parts for a summary such as "3 of 20 selected". */
  get summary(): {
    selected: number;
    total: number | undefined;
    allMatching: boolean;
  } {
    const total = this.config.total?.() ?? this.config.options().length;
    return {
      selected:
        this.matching && total !== undefined
          ? total - this.excluded.length
          : this.model.size,
      total,
      allMatching: this.matching,
    };
  }

  /** Whether a command can run now (for disabling buttons). */
  canRun(command: BulkCommand, scope: BulkScope = 'all'): boolean {
    switch (command) {
      case 'selectAll':
        return (
          this.scoped(scope).some(
            (o) => !o.disabled && !this.model.has(o.value),
          ) && !this.model.atMax
        );
      case 'clearAll':
        return this.model.values.some((v) => !this.model.isLocked(v));
      case 'invert':
        return this.scoped(scope).some((o) => !o.disabled);
      case 'undo':
        return this.past.length > 0;
      case 'redo':
        return this.future.length > 0;
      default:
        return true;
    }
  }

  selectAll(scope: BulkScope = 'all'): BulkResult<T> {
    const wanted = this.scoped(scope);
    const skipped = { disabled: 0, locked: 0, limit: 0 };
    const candidates: T[] = [];
    for (const o of wanted) {
      if (this.model.has(o.value)) continue;
      if (o.disabled) skipped.disabled++;
      else candidates.push(o.value);
    }
    return this.add(candidates, skipped, 'selectAll');
  }

  clearAll(scope: BulkScope = 'all'): BulkResult<T> {
    const inScope = scope === 'visible' ? this.scoped('visible') : undefined;
    const doomed = this.model.values.filter(
      (v) => !inScope || inScope.some((o) => this.same(o.value, v)),
    );
    return this.remove(doomed, 'clearAll');
  }

  /** Selects what is unselected and deselects what is selected, within the scope. */
  invert(scope: BulkScope = 'all'): BulkResult<T> {
    const inScope = this.scoped(scope);
    const skipped = { disabled: 0, locked: 0, limit: 0 };
    const toAdd: T[] = [];
    const toRemove: T[] = [];
    for (const o of inScope) {
      if (this.model.has(o.value)) {
        if (this.model.isLocked(o.value)) skipped.locked++;
        else toRemove.push(o.value);
      } else if (o.disabled) skipped.disabled++;
      else toAdd.push(o.value);
    }
    const kept = this.model.values.filter(
      (v) => !toRemove.some((r) => this.same(r, v)),
    );
    return this.apply(
      'invert',
      [...kept, ...this.cap(kept.length, toAdd, skipped)],
      skipped,
    );
  }

  /** Group state for a tri-state group checkbox. */
  groupState(group: string): TriState {
    const options = this.config
      .options()
      .filter(
        (o) => o.group === group && (!o.disabled || this.model.has(o.value)),
      );
    if (options.length === 0) return 'none';
    const n = options.filter((o) => this.model.has(o.value)).length;
    return n === 0 ? 'none' : n === options.length ? 'all' : 'some';
  }

  /** Selected / selectable counts of a group, for badges. */
  groupCount(group: string): { selected: number; total: number } {
    const options = this.config.options().filter((o) => o.group === group);
    return {
      selected: options.filter((o) => this.model.has(o.value)).length,
      total: options.length,
    };
  }

  selectGroup(group: string): BulkResult<T> {
    const skipped = { disabled: 0, locked: 0, limit: 0 };
    const options = this.config.options().filter((o) => o.group === group);
    const candidates: T[] = [];
    for (const o of options) {
      if (this.model.has(o.value)) continue;
      if (o.disabled) skipped.disabled++;
      else candidates.push(o.value);
    }
    const limit = this.config.groupLimit?.(group);
    let allowed = candidates;
    if (limit !== undefined) {
      const room = Math.max(
        0,
        limit - options.filter((o) => this.model.has(o.value)).length,
      );
      skipped.limit += Math.max(0, candidates.length - room);
      allowed = candidates.slice(0, room);
    }
    return this.add(allowed, skipped, 'selectGroup');
  }

  deselectGroup(group: string): BulkResult<T> {
    const doomed = this.config
      .options()
      .filter((o) => o.group === group && this.model.has(o.value))
      .map((o) => o.value);
    return this.remove(doomed, 'deselectGroup');
  }

  /** The loaded options are only part of the server total: offer "select all N". */
  get needsEscalation(): { loaded: number; total: number } | undefined {
    const total = this.config.total?.();
    const loaded = this.config.options().length;
    return total !== undefined && total > loaded
      ? { loaded, total }
      : undefined;
  }

  /** Switches to "all matching the current query" with no per-item values. */
  selectAllMatching(): void {
    this.matching = true;
    this.excluded = [];
    this.config.onAnnounce?.(
      `All ${this.summary.total ?? ''} selected`.replace('  ', ' '),
    );
  }

  /** In "all matching" mode a deselect becomes an exclusion. */
  exclude(value: T): void {
    if (this.matching && !this.excluded.some((e) => this.same(e, value)))
      this.excluded.push(value);
  }

  include(value: T): void {
    this.excluded = this.excluded.filter((e) => !this.same(e, value));
  }

  get excludedValues(): readonly T[] {
    return this.excluded;
  }

  get allMatching(): boolean {
    return this.matching;
  }

  /** Leaves "all matching" mode (for example when the query changes). */
  resetMatching(): void {
    this.matching = false;
    this.excluded = [];
  }

  undo(): boolean {
    const previous = this.past.pop();
    if (!previous) return false;
    this.future.push(this.model.values);
    this.model.setValue(previous, { force: true, reason: 'api' });
    this.config.onAnnounce?.('Selection restored');
    return true;
  }

  redo(): boolean {
    const next = this.future.pop();
    if (!next) return false;
    this.past.push(this.model.values);
    this.model.setValue(next, { force: true, reason: 'api' });
    return true;
  }

  /**
   * Runs an async action over values with progress and cancellation. Stops at the first
   * abort; failures are collected per value and do not stop the rest.
   */
  async runAsync(
    values: readonly T[],
    action: (value: T, signal: AbortSignal) => Promise<void>,
    options: {
      signal?: AbortSignal;
      onProgress?: (done: number, total: number) => void;
    } = {},
  ): Promise<{
    done: number;
    failed: { value: T; error: unknown }[];
    canceled: boolean;
  }> {
    const failed: { value: T; error: unknown }[] = [];
    let done = 0;
    const signal = options.signal ?? new AbortController().signal;
    for (const value of values) {
      if (signal.aborted) return { done, failed, canceled: true };
      try {
        await action(value, signal);
      } catch (error) {
        if (signal.aborted) return { done, failed, canceled: true };
        failed.push({ value, error });
      }
      done++;
      options.onProgress?.(done, values.length);
    }
    return { done, failed, canceled: false };
  }

  private same(a: T, b: T): boolean {
    return Object.is(a, b);
  }

  private cap(
    currentSize: number,
    candidates: readonly T[],
    skipped: BulkResult<T>['skipped'],
  ): T[] {
    const max = this.model.maxSelected;
    if (max === undefined) return [...candidates];
    const room = Math.max(0, max - currentSize);
    skipped.limit += Math.max(0, candidates.length - room);
    return candidates.slice(0, room);
  }

  private add(
    candidates: readonly T[],
    skipped: BulkResult<T>['skipped'],
    command: BulkCommand,
  ): BulkResult<T> {
    const take = this.cap(this.model.size, candidates, skipped);
    return this.apply(command, [...this.model.values, ...take], skipped);
  }

  private remove(doomed: readonly T[], command: BulkCommand): BulkResult<T> {
    const skipped = { disabled: 0, locked: 0, limit: 0 };
    const removable = doomed.filter((v) => {
      if (this.model.isLocked(v)) {
        skipped.locked++;
        return false;
      }
      return true;
    });
    const next = this.model.values.filter((v) => !removable.includes(v));
    return this.apply(command, next, skipped);
  }

  private apply(
    command: BulkCommand,
    next: readonly T[],
    skipped: BulkResult<T>['skipped'],
  ): BulkResult<T> {
    const before = this.model.values;
    const result: BulkResult<T> = { ...none(), skipped };
    if (this.config.beforeBulk?.({ command, values: next }) === false) {
      return { ...result, canceled: true };
    }
    const changed = this.model.setValue(next, {
      reason:
        command === 'clearAll' || command === 'deselectGroup'
          ? 'clear'
          : command === 'invert'
            ? 'api'
            : 'selectAll',
    });
    if (!changed) return result;
    const after = this.model.values;
    const added = after.filter((v) => !before.includes(v));
    const removed = before.filter((v) => !after.includes(v));
    this.past.push(before);
    if (this.past.length > (this.config.historySize ?? 20)) this.past.shift();
    this.future = [];
    const truncated = skipped.limit > 0;
    const m = this.config.messages;
    const message =
      removed.length > 0 && added.length === 0
        ? (m?.cleared?.(removed.length) ?? `${removed.length} cleared`)
        : (m?.selected?.(added.length) ?? `${added.length} selected`) +
          (truncated
            ? `. ${m?.limit?.(this.model.maxSelected ?? 0) ?? 'Maximum reached'}`
            : '');
    this.config.onAnnounce?.(message);
    return { ...result, applied: true, added, removed, truncated, message };
  }
}
