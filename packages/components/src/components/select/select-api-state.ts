import type { Item } from './select-model.js';
import { type WarSelectResult, WarSelectError } from './select-types.js';
import { add, without } from './select-multi.js';
import { SelectTree } from './select-tree.js';

const requireList = (values: unknown): void => {
  if (!Array.isArray(values))
    throw new WarSelectError('invalid-argument', 'Expected a list of values.');
};

/** Events, readiness, visibility and selection state of the select API. */
export abstract class SelectApiState extends SelectTree {
  /** There are more pages to fetch after `war-scroll-end`. */
  declare hasMore: boolean;

  /** Distance to the end, in pixels, that counts as reached. */
  declare scrollEndThreshold: number;


  protected pages = 0;

  protected reachedAt = -1;

  protected highlighted: Item | undefined;

  protected readyPromise: Promise<void> | undefined;

  protected resolveReady: (() => void) | undefined;

  protected ready = false;


  protected override onListScroll(list: HTMLElement): void {
    if (this.paged && this.loader) {
      const rest = list.scrollHeight - list.scrollTop - list.clientHeight;
      if (rest <= this.loadMoreThreshold * this.rowHeight) this.loadPage();
      return;
    }
    const left = list.scrollHeight - list.scrollTop - list.clientHeight;
    if (!this.hasMore || left > this.scrollEndThreshold) return;
    // One event per page: the list must grow before the next one.
    if (this.reachedAt === this.items.length) return;
    this.reachedAt = this.items.length;
    this.emit('scroll-end', { page: ++this.pages });
  }


  /** Listens to `war-<name>`, or to every event with `*`. */
  on(name: string, handler: (event: CustomEvent) => void): () => void {
    const entry: [string, (event: CustomEvent) => void] = [name, handler];
    this.listeners.add(entry);
    return () => this.listeners.delete(entry);
  }


  off(name: string, handler: (event: CustomEvent) => void): void {
    for (const entry of this.listeners)
      if (entry[0] === name && entry[1] === handler)
        this.listeners.delete(entry);
  }


  once(name: string, handler: (event: CustomEvent) => void): () => void {
    const stop = this.on(name, (event) => {
      stop();
      handler(event);
    });
    return stop;
  }


  protected get blocked(): WarSelectResult | undefined {
    if (this.disabled || this.formDisabled)
      return { ok: false, reason: 'disabled' };
    return this.readonly ? { ok: false, reason: 'readonly' } : undefined;
  }


  /** Opens the list unless disabled, read-only or vetoed. */
  show(): WarSelectResult {
    if (this.blocked) return this.blocked;
    if (this.locked || this.shown) return { ok: this.shown };
    if (!this.emit('before-open', undefined, { cancelable: true })) {
      this.open = false;
      return { ok: false, reason: 'vetoed' };
    }
    this.open = true;
    this.apply(true);
    this.emit('open', undefined);
    return { ok: true };
  }


  isOpen(): boolean {
    return this.shown;
  }


  override focus(options: FocusOptions & { open?: boolean } = {}): void {
    super.focus(options);
    if (options.open) this.show();
  }


  override blur(): void {
    (this.shadowRoot?.activeElement as HTMLElement | null)?.blur();
    super.blur();
  }


  /** Clears the selection; `silent` emits nothing, `force` ignores locks. */
  clear(options: { silent?: boolean; force?: boolean } = {}): WarSelectResult {
    if (this.blocked && !options.force && !this.waitingForParent)
      return this.blocked;
    const next = this.cleared;
    if (this.isSame(next, this.getValue())) return { ok: true };
    if (options.silent) this.value = next;
    else this.commit(next, 'clear', 'programmatic');
    return { ok: this.isSame(this.getValue(), next) };
  }


  protected change(
    next: unknown,
    extra: Partial<WarSelectResult> = {},
  ): WarSelectResult {
    if (!this.isSame(next, this.getValue()))
      this.commit(next, 'api', 'programmatic');
    return {
      ok: this.isSame(this.getValue(), next),
      ...extra,
    };
  }


  /** Adds values, or replaces the selection, up to `maxSelected`. */
  selectValues(
    values: readonly unknown[],
    options: { mode?: 'add' | 'replace'; force?: boolean } = {},
  ): WarSelectResult {
    requireList(values);
    if (this.blocked && !options.force) return this.blocked;
    this.computeView();
    const known = values.filter((value) => this.itemOf(value));
    const notFound = values.filter((value) => !this.itemOf(value));
    if (!this.multiple)
      return known.length
        ? this.change(known[0], { notFound })
        : { ok: false, notFound };
    const base = options.mode === 'replace' ? [] : this.list;
    const next = add(base, known, this.maxSelected, this.equal);
    const overflow = without(add(base, known, 0, this.equal), next, this.equal);
    return this.change(this.arrangeValues(next), { notFound, overflow });
  }


  /** Removes values; locked ones stay. */
  deselectValues(
    values: readonly unknown[],
    options: { force?: boolean } = {},
  ): WarSelectResult {
    requireList(values);
    if (this.blocked && !options.force) return this.blocked;
    const gone = this.removable(values);
    const had = this.list;
    const result = this.change(without(had, gone, this.equal));
    for (const value of without(had, this.list, this.equal))
      this.removed(value, 'api');
    return result;
  }


  /** Selects every listed option that is enabled, in one change. */
  selectAllOptions(): WarSelectResult {
    this.computeView();
    return this.selectValues(this.scope());
  }


  deselectAll(): WarSelectResult {
    return this.deselectValues(this.list);
  }
}
