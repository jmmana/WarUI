import { WarAccordionVirtual } from './accordion-list-virtual.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type {
  WarAccordionSource,
  WarAccordionErrorCode,
  WarAccordionBulkResult,
  WarAccordionChangeDetail,
  WarAccordionExpandedDetail,
  WarAccordionResult,
} from './accordion-list-types.js';
import type { WarAccordion } from './war-accordion.js';
import type { Persist } from './accordion-list-types.js';

/** Runs one open or close request with its limits and guards. */
export abstract class WarAccordionRequests extends WarAccordionVirtual {
  protected abstract emitStateAnnouncement(
    item: WarAccordionItem,
    open: boolean,
    source: WarAccordionSource,
  ): void;
  declare protected appliedOrder: string[];
  abstract collapseAll(options?: {
    includeDisabled?: boolean;
    deep?: boolean;
    source?: WarAccordionSource;
  }): WarAccordionBulkResult & PromiseLike<WarAccordionBulkResult>;
  abstract queue<T>(task: () => T): Promise<T>;
  abstract flush(): void;
  protected abstract updateRememberedState(): void;
  protected abstract updateLockedState(): void;
  /** Runs a task now, or queues it while an event lifecycle is dispatching. */
  #emitLifecycle<T>(run: () => T): T {
    this.busy++;
    try {
      return run();
    } finally {
      this.busy--;
      if (this.busy === 0) this.flush();
    }
  }
  protected handleRequest(
    item: WarAccordionItem,
    open: boolean,
    source: WarAccordionSource,
    silent = false,
  ): WarAccordionResult {
    if (this.busy > 0 && source !== 'search') {
      const done = this.queue(() =>
        this.handleRequest(item, open, source, silent),
      );
      return { status: 'queued', done };
    }
    return this.#emitLifecycle(() =>
      this.#applyRequest(item, open, source, silent),
    );
  }
  #applyRequest(
    item: WarAccordionItem,
    open: boolean,
    source: WarAccordionSource,
    silent = false,
  ): WarAccordionResult {
    if (item.expanded === open) return { status: 'unchanged' };
    if (source === 'user' && this.snapshot) this.touched.add(item.value);
    const current = this.getExpanded();
    const next = this.#getNextExpanded(item, open, current);
    if (typeof next === 'string') {
      this.emit('error', { code: next, value: item.value, message: next });
      return { status: 'blocked', code: next };
    }
    const detail: WarAccordionChangeDetail = {
      value: item.value,
      index: this.getItems().indexOf(item),
      expanded: open,
      source,
    };
    const waits: Array<Promise<unknown>> = [];
    if (!silent && !this.#emitBefore(detail, waits))
      return { status: 'blocked' };
    const commit = () => this.#applyChange(item, detail, next, current);
    const guarded = silent ? undefined : this.guard?.(detail);
    const verdict =
      waits.length > 0
        ? Promise.all(waits).then(
            () => guarded ?? true,
            () => false,
          )
        : guarded;
    if (verdict instanceof Promise)
      return this.#handleGuard(item, verdict, commit);
    if (verdict === false) return { status: 'blocked' };
    commit();
    return { status: open ? 'opened' : 'closed' };
  }
  /** The values open after the change, or why it is refused. */
  #getNextExpanded(
    item: WarAccordionItem,
    open: boolean,
    current: string[],
  ): string[] | WarAccordionErrorCode {
    if (!open) {
      const rest = current.filter((value) => value !== item.value);
      return !this.collapsible && rest.length === 0 ? 'not-collapsible' : rest;
    }
    if (this.expandMode !== 'multiple') return [item.value];
    const max = this.maxExpanded;
    if (max > 0 && current.length >= max) {
      if (this.overflowPolicy === 'block') return 'blocked-by-limit';
      const oldest = this.appliedOrder.filter((value) =>
        current.includes(value),
      );
      const kept =
        this.overflowPolicy === 'close-newest'
          ? oldest.slice(0, max - 1)
          : oldest.slice(oldest.length - max + 1);
      return [...kept, item.value];
    }
    return [...current, item.value];
  }
  /** Emits the cancelable before event; false when a listener cancelled it. */
  #emitBefore(
    detail: WarAccordionChangeDetail,
    waits: Array<Promise<unknown>>,
  ): boolean {
    return this.emit(
      detail.expanded ? 'before-expand' : 'before-collapse',
      {
        ...detail,
        waitUntil: (task: Promise<unknown>) => {
          waits.push(Promise.resolve(task));
        },
      },
      { cancelable: true },
    );
  }
  /** Applies a change that passed its guards and announces it. */
  #applyChange(
    item: WarAccordionItem,
    detail: WarAccordionChangeDetail,
    next: string[],
    current: string[],
  ): void {
    const { source, expanded: open } = detail;
    const values = this.getItems()
      .filter((other) => next.includes(other.value))
      .map((other) => other.value);
    this.#emitLifecycle(() => {
      if (!this.expanded) this.applyExpanded(next, source);
      this.emit<WarAccordionExpandedDetail>('expanded-change', {
        ...detail,
        reason: source,
        values,
      });
      this.emit('value-change', {
        value: this.expandMode === 'multiple' ? values : (values[0] ?? null),
        previousValue:
          this.expandMode === 'multiple' ? current : (current[0] ?? null),
        source: source === 'user' ? 'user' : 'api',
      });
      this.emit('item-toggle', { itemId: item.value, expanded: open });
    });
  }
  /** Holds an item pending while an asynchronous guard decides. */
  #handleGuard(
    item: WarAccordionItem,
    verdict: Promise<boolean>,
    commit: () => void,
  ): WarAccordionResult {
    item.pending = true;
    const version = (this.guardVersions.get(item) ?? 0) + 1;
    this.guardVersions.set(item, version);
    const task = verdict.then(
      (allowed) => {
        if (this.guardVersions.get(item) !== version) return;
        item.pending = false;
        if (allowed) commit();
      },
      () => {
        item.pending = false;
        this.emit('error', {
          code: 'guard-failed' satisfies WarAccordionErrorCode,
          value: item.value,
          message: 'The guard rejected.',
        });
      },
    );
    this.pendingGuards.set(item, task);
    return { status: 'pending' };
  }
  protected applyExpanded(
    values: readonly string[],
    source: WarAccordionSource,
  ): void {
    const items = this.getItems();
    if (this.virtualize) {
      for (const item of items) {
        if (values.includes(item.value)) this.virtualOpen.add(item.value);
        else this.virtualOpen.delete(item.value);
      }
    }
    const closing = items.some(
      (other) => other.expanded && !values.includes(other.value),
    );
    items.forEach((item, index) => {
      const open = values.includes(item.value);
      if (item.expanded === open) return;
      item.animationStrategy = this.animationStrategy;
      item.scrollIntoViewOnExpand = this.scrollIntoViewOnExpand;
      item.expanded = open;
      if (
        open &&
        source !== 'search' &&
        this.scrollIntoViewOnOpen !== 'never'
      ) {
        const previous = closing && this.expandMode === 'single';
        const wait = previous ? (this.collapseDuration ?? this.duration) : 0;
        setTimeout(() => void this.applyOpenedScroll(item), wait);
      }
      this.emitStateAnnouncement(item, open, source);
      this.requestUpdate();
      if (!open && (this.closeChildrenOnCollapse || this.collapseDescendants)) {
        if (item.contains(this.ownerDocument.activeElement)) item.focus();
        for (const nested of item.querySelectorAll<WarAccordion>(
          'war-accordion-list',
        ))
          void nested.collapseAll({ deep: true, source: 'parentCollapse' });
      }

      this.emit<WarAccordionChangeDetail>(
        open ? 'item-expand' : 'item-collapse',
        { value: item.value, index, expanded: open, source },
      );
    });
    this.updateRememberedState();
    this.updateLockedState();
    if (source === 'user' || source === 'api')
      this.#emitExpandedChange(values, source);
  }
  /** Writes the open values to the hash and to storage. */
  #emitExpandedChange(
    values: readonly string[],
    source: WarAccordionSource,
  ): void {
    const open = [...values];
    if (
      (this.hashSync || this.hashLinking) &&
      typeof location !== 'undefined'
    ) {
      const hash = (this.hashFormat === 'first' ? open.slice(0, 1) : open)
        .map((value) =>
          [...this.getItemPath(), value].map(encodeURIComponent).join('/'),
        )
        .join(',');
      try {
        const url = hash ? `#${hash}` : location.pathname + location.search;
        const push =
          this.historyMode === 'auto'
            ? source === 'user'
            : this.historyMode === 'push' && source === 'user';
        if (push) history.pushState(null, '', url);
        else history.replaceState(null, '', url);
      } catch {
        // Sandboxed frames may forbid history changes.
      }
    }
    if (this.persistence) void this.persistence.save(open);
    else if (this.persistKey)
      this.feature<Persist>('persist')?.save(
        this.persistStorage,
        this.getStorageKey(),
        open,
      );
  }
}
