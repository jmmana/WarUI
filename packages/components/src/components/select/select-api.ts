import type { PropertyDeclarations, PropertyValues } from 'lit';
import type { WarSelectResult } from './select-types.js';
import { without, add, toList } from './select-multi.js';
import { applyParts } from './select-parts.js';
import { SelectApiState } from './select-api-state.js';


/** Imperative methods, listeners and lifecycle events. */
export abstract class SelectApi extends SelectApiState {
  static override properties: PropertyDeclarations = {
    hasMore: { type: Boolean, attribute: 'has-more' },
    scrollEndThreshold: { type: Number, attribute: 'scroll-end-threshold' },
  };


  /** Sets the paging properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, { hasMore: false, scrollEndThreshold: 40 });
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


  /** Aborts any handoff in progress when the element disconnects. */
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.emit('destroy', {});
  }


  /** Applies `classNames` and `partStyles` to the parts after a render. */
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

