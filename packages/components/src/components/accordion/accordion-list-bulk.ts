import { WarAccordionRequests } from './accordion-list-requests.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type {
  WarAccordionSource,
  WarAccordionErrorCode,
  WarAccordionBulkResult,
  WarAccordionResult,
  WarAccordionMethodOptions,
} from './accordion-list-types.js';
import type { WarAccordion } from './war-accordion.js';

/** Opens and closes items through the public methods. */
export abstract class WarAccordionBulk extends WarAccordionRequests {
  #isFlushing = false;
  readonly #queued: Array<() => void> = [];
  open(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#applyMethod(value, true, options);
  }
  close(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#applyMethod(value, false, options);
  }
  /** Opens an item by value. */
  expand(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.open(value, options);
  }
  /** Closes an item by value. */
  collapse(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.close(value, options);
  }
  toggle(
    value: string,
    options: WarAccordionMethodOptions = {},
  ): WarAccordionResult {
    return this.#applyMethod(value, !this.isExpanded(value), options);
  }
  /** Opens enabled items; single mode is a no-op. Await for transitions/guards. */
  expandAll(
    options: { includeDisabled?: boolean; deep?: boolean } = {},
  ): WarAccordionBulkResult & PromiseLike<WarAccordionBulkResult> {
    return this.#applyBulkAction(true, options);
  }
  /** Closes enabled items. Deep operations visit each nested owner separately. */
  override collapseAll(
    options: {
      includeDisabled?: boolean;
      deep?: boolean;
      source?: WarAccordionSource;
    } = {},
  ): WarAccordionBulkResult & PromiseLike<WarAccordionBulkResult> {
    return this.#applyBulkAction(false, options);
  }
  #applyBulkAction(
    open: boolean,
    options: {
      includeDisabled?: boolean;
      deep?: boolean;
      source?: WarAccordionSource;
    },
  ): WarAccordionBulkResult & PromiseLike<WarAccordionBulkResult> {
    const result: WarAccordionBulkResult = { changed: [], blocked: [] };
    const generation = ++this.bulkGeneration;
    this.cancelStagger?.();
    for (const item of this.getItems()) {
      this.guardVersions.set(item, (this.guardVersions.get(item) ?? 0) + 1);
      item.pending = false;
    }
    const items =
      open && this.expandMode !== 'multiple'
        ? []
        : this.getItems().filter(
            (item) =>
              (!item.disabled || options.includeDisabled) &&
              item.expanded !== open,
          );
    const completion = this.#applyBulk(
      items,
      open,
      options,
      generation,
      result,
    );
    return Object.defineProperty(result, 'then', {
      value: completion.then.bind(completion),
    }) as WarAccordionBulkResult & PromiseLike<WarAccordionBulkResult>;
  }
  /** The pause between items of a bulk action; none with reduced motion. */
  #getStaggerDelay(count: number): number {
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    return reduced
      ? 0
      : Math.max(
          0,
          Math.min(
            this.staggerDelay,
            this.maxStaggerTotal / Math.max(1, count - 1),
          ),
        );
  }
  async #applyBulk(
    items: WarAccordionItem[],
    open: boolean,
    options: {
      includeDisabled?: boolean;
      deep?: boolean;
      source?: WarAccordionSource;
    },
    generation: number,
    result: WarAccordionBulkResult,
  ): Promise<WarAccordionBulkResult> {
    const delay = this.#getStaggerDelay(items.length);
    const transitions: Promise<void>[] = [];
    for (const [index, item] of items.entries()) {
      if (index && delay)
        await new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, delay);
          this.cancelStagger = () => {
            clearTimeout(timer);
            resolve();
          };
        });
      if (generation !== this.bulkGeneration || !this.isConnected) break;
      const response = this.handleRequest(item, open, options.source ?? 'api');
      if (response.status === 'pending')
        await new Promise<void>((resolve) => {
          this.cancelStagger = resolve;
          void this.pendingGuards.get(item)?.then(resolve);
        });
      if (generation !== this.bulkGeneration) break;
      if (item.expanded === open) result.changed.push(item.value);
      else result.blocked.push(item.value);
      transitions.push(item.updateComplete.then(() => item.transitionEnd()));
    }
    if (options.deep && generation === this.bulkGeneration)
      await this.#applyDeep(open, options);
    await Promise.all(transitions);
    return { changed: result.changed, blocked: result.blocked };
  }
  /** Repeats a bulk action in the accordions nested inside the items. */
  async #applyDeep(
    open: boolean,
    options: { includeDisabled?: boolean; deep?: boolean },
  ): Promise<void> {
    for (const item of this.getItems()) {
      const nested = [
        ...item.querySelectorAll<WarAccordion>('war-accordion-list'),
      ].filter(
        (list) => list.parentElement?.closest('war-accordion-item') === item,
      );
      await Promise.all(
        nested.map((list) =>
          open ? list.expandAll(options) : list.collapseAll(options),
        ),
      );
    }
  }
  #applyMethod(
    value: string,
    open: boolean,
    options: WarAccordionMethodOptions,
  ): WarAccordionResult {
    const item = this.getItemByValue(value);
    if (!item) return this.getMissingResult(value);
    const result = this.handleRequest(item, open, 'api', options.silent);
    void item.updateComplete.then(() => {
      if (options.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
      if (options.focus) item.focus();
    });
    return result;
  }
  /** Runs `task` after the current lifecycle completes, in FIFO order. */
  override queue<T>(task: () => T): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.#queued.push(() => {
        try {
          resolve(task());
        } catch (error) {
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
      if (this.busy === 0) this.flush();
    });
  }
  /** Drains the queue; reports REENTRANCY_LIMIT when chains do not settle. */
  override flush(): void {
    if (this.#isFlushing) return;
    this.#isFlushing = true;
    let ran = 0;
    try {
      while (this.#queued.length > 0) {
        if (++ran > this.reentrancyLimit) {
          this.#queued.length = 0;
          this.emit('error', {
            code: 'REENTRANCY_LIMIT' satisfies WarAccordionErrorCode,
            message: `More than ${this.reentrancyLimit} chained calls.`,
          });
          break;
        }
        this.#queued.shift()!();
      }
    } finally {
      this.#isFlushing = false;
    }
  }
}
