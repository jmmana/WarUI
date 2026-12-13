import type { PropertyDeclarations, PropertyValues } from 'lit';
import type { Item } from './select-model.js';
import { applyParts } from './select-parts.js';
import { add, toList, without } from './select-multi.js';
import { SelectTree } from './select-tree.js';
import { WarSelectError, type WarSelectResult } from './select-types.js';

const requireList = (values: unknown): void => {
  if (!Array.isArray(values))
    throw new WarSelectError('invalid-argument', 'Expected a list of values.');
};

/** Imperative methods, listeners and lifecycle events. */
export abstract class SelectApi extends SelectTree {
  static override properties: PropertyDeclarations = {
    hasMore: { type: Boolean, attribute: 'has-more' },
    scrollEndThreshold: { type: Number, attribute: 'scroll-end-threshold' },
  };

  /** There are more pages to fetch after `war-scroll-end`. */
  declare hasMore: boolean;
  /** Distance to the end, in pixels, that counts as reached. */
  declare scrollEndThreshold: number;

  private pages = 0;
  private reachedAt = -1;
  private highlighted: Item | undefined;
  private readyPromise: Promise<void> | undefined;
  private resolveReady: (() => void) | undefined;
  private ready = false;

  constructor() {
    super();
    Object.assign(this, { hasMore: false, scrollEndThreshold: 40 });
  }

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

  private get blocked(): WarSelectResult | undefined {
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

  private change(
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

  /** Swaps chosen and not chosen among the listed options. */
  invertSelection(): WarSelectResult {
    if (this.blocked) return this.blocked;
    this.computeView();
    const listed = this.scope();
    const current = this.list;
    const kept = without(
      current,
      this.removable(listed.filter((value) => this.chosen(value))),
      this.equal,
    );
    const added = without(listed, current, this.equal);
    return this.change(add(kept, added, this.maxSelected, this.equal));
  }

  /** Scrolls the list to a value and, by default, makes it active. */
  scrollToValue(
    value: unknown,
    options: {
      align?: ScrollLogicalPosition;
      highlight?: boolean;
      behavior?: ScrollBehavior;
    } = {},
  ): boolean {
    const index = this.view.findIndex((item) => this.isSame(item.value, value));
    if (index < 0) return false;
    if (options.highlight !== false) this.active = index;
    const { align = 'nearest', behavior = 'auto' } = options;
    void this.updateComplete.then(() => {
      if (this.virtualised) {
        const list = this.renderRoot.querySelector('[part=listbox]');
        if (list) list.scrollTop = index * this.rowHeight;
        this.scrolled = index * this.rowHeight;
      } else
        this.renderRoot
          .querySelector(`[id$="-option-${index}"]`)
          ?.scrollIntoView?.({ block: align, behavior });
    });
    return true;
  }

  /** Reads the data again and reports chosen values that disappeared. */
  async refresh(
    options: { keepSelection?: boolean } = {},
  ): Promise<{ droppedValues: unknown[] }> {
    this.emit('refresh-start', {});
    if (this.loader) {
      this.requests.clear();
      await new Promise<void>((resolve) => {
        const stop = [
          this.on('load', () => finish()),
          this.on('load-error', () => finish()),
        ];
        const finish = () => {
          stop.forEach((off) => off());
          resolve();
        };
        this.load(this.appliedQuery);
      });
    }
    this.computeView();
    const values = this.multiple ? this.list : toList(this.getValue());
    const droppedValues = values.filter(
      (value) =>
        value !== null && !this.items.some((i) => this.equal(i.value, value)),
    );
    if (droppedValues.length && options.keepSelection === false)
      this.change(
        this.multiple
          ? without(this.list, droppedValues, this.equal)
          : this.clearValue,
      );
    this.requestUpdate();
    this.emit('refresh-end', { droppedValues });
    return { droppedValues };
  }

  getSelectedOptions(): unknown[] {
    this.computeView();
    const values = this.multiple ? this.list : [this.getValue()];
    return values.flatMap((value) => this.itemOf(value)?.option ?? []);
  }

  getQuery(): string {
    return this.typedQuery;
  }

  /** Every option, whatever the query. */
  getOptions(): unknown[] {
    this.computeView();
    return this.items.map((item) => item.option);
  }

  getActiveOption(): unknown {
    return this.shown ? (this.view[this.active]?.option ?? null) : null;
  }

  highlightNext(): void {
    this.active = this.next(this.active, 1);
  }

  highlightPrevious(): void {
    this.active = this.next(this.active, -1);
  }

  highlightFirst(): void {
    this.active = this.edge(1);
  }

  setActiveOption(value: unknown): boolean {
    return this.scrollToValue(value);
  }

  /** Resolves after the first render and any pending load. */
  whenReady(): Promise<void> {
    this.readyPromise ??= this.ready
      ? Promise.resolve()
      : new Promise((resolve) => (this.resolveReady = resolve));
    return this.readyPromise;
  }

  /** Removes the element and cancels its work. */
  destroy(): void {
    this.remove();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.emit('destroy', {});
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (
      this.renderRoot &&
      (this.classNames ||
        this.partStyles ||
        changed.has('classNames') ||
        changed.has('partStyles'))
    )
      applyParts(this.renderRoot, this.classNames, this.partStyles);
    const item = this.shown ? this.view[this.active] : undefined;
    if (item?.key !== this.highlighted?.key) {
      this.highlighted = item;
      if (item && this.isOption(item))
        this.emit('highlight-change', { value: item.value });
    }
    if (!this.ready && !this.pending) {
      this.ready = true;
      this.resolveReady?.();
      this.emit('ready', {});
    }
  }
}
