import type { BatchOptions, BatchSummary, TreeBeforeEvent, TreeApiProps, TreeGridEvent } from './tree-api-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeApiStateListeners } from './tree-api-state-listeners.js';

/** Batches, before-guards and the event log. */
export abstract class TreeApiStateGuards extends TreeApiStateListeners {
  beginBatch(options: BatchOptions): string {
    if (this.batchDepth++ === 0) {
      this.batchId = `batch-${++this.batchSeq}`;
      this.batchRollback = !!options.rollbackOnError;
      this.batchQueue = new Map();
      this.pendingAnnounce = false;
      this.batchSnapshot = options.rollbackOnError
        ? this.grid.getState([
            'expansion',
            'selection',
            'sort',
            'filters',
            'columns',
          ])
        : undefined;
    } else if (options.rollbackOnError) this.batchRollback = true;
    return this.batchId!;
  }



  endBatch(error?: unknown): void {
    if (this.batchDepth === 0)
      throw new Error('endBatch() called without a matching beginBatch()');
    if (--this.batchDepth > 0) return;
    const id = this.batchId!;
    const summary: BatchSummary = {
      batchId: id,
      events: [],
      rolledBack: false,
    };
    if (error !== undefined && this.batchRollback && this.batchSnapshot) {
      this.rollingBack = true;
      this.batchQueue = new Map();
      this.pendingAnnounce = false;
      this.grid.collapseAll();
      this.grid.api.deselectAll();
      this.grid.viewState.setState(this.batchSnapshot, { silent: true });
      summary.rolledBack = true;
      summary.error = error;
      void this.grid.updateComplete.then(() => {
        this.rollingBack = false;
      });
      setTimeout(() => (this.rollingBack = false), 50);
    } else {
      this.flushing = true;
      for (const [name, entry] of this.batchQueue) {
        summary.events.push(name);
        const d = entry.detail;
        const detail =
          d && typeof d === 'object'
            ? { ...d, batchId: id, batched: entry.count }
            : d;
        this.grid.flushEmit(name, detail);
      }
      this.flushing = false;
      if (this.pendingAnnounce)
        this.grid.a11y.say(this.grid.a11y.messageFor('batchApplied'), 'batch');
    }
    if (error !== undefined) summary.error = error;
    this.batchQueue = new Map();
    this.batchSnapshot = undefined;
    this.batchId = undefined;
    this.grid.middlewareHost.batchEnded(summary.rolledBack);
    this.g.onBatchEnd?.(summary);
  }



  /** Queues non-cancelable events while a batch runs; true when swallowed. */
  intercept(name: string, detail: unknown, cancelable: boolean): boolean {
    if (this.flushing || cancelable) return false;
    if (this.rollingBack) return true;
    if (this.batchDepth === 0) return false;
    const prior = this.batchQueue.get(name);
    this.batchQueue.set(name, { detail, count: (prior?.count ?? 0) + 1 });
    return true;
  }



  /**
   * Runs the onBefore* handler of an action. Returns false when it was
   * prevented, a promise when a handler deferred it with waitUntil.
   */
  guard(
    kind:
      | 'expand'
      | 'collapse'
      | 'select'
      | 'editStart'
      | 'sortChange'
      | 'editCommit',
    detail: unknown,
    key = '*',
  ): boolean | Promise<boolean> {
    if (this.silentDepth > 0) return true;
    const first = this.guardBefore(kind, detail, key);
    const mw = this.grid.middlewareHost;
    if (first instanceof Promise)
      return first.then((ok) => (ok ? mw.run(kind, detail) : false));
    return first ? mw.run(kind, detail) : false;
  }




  /** Runs a before-handler and waits for its promises, honoring the timeout. */
  protected runGuard(
    handler: (e: TreeBeforeEvent) => void,
    detail: unknown,
    prop: keyof TreeApiProps,
  ): boolean | Promise<boolean> {
    let prevented = false;
    const waits: Promise<boolean | void>[] = [];
    const event: TreeBeforeEvent = {
      detail,
      get defaultPrevented() {
        return prevented;
      },
      preventDefault: () => {
        prevented = true;
      },
      waitUntil: (p) => void waits.push(p),
    };
    try {
      handler(event);
    } catch (error) {
      console.error(error);
    }
    if (prevented) return false;
    if (!waits.length) return true;
    const limit = this.g.guardTimeoutMs;
    const all = Promise.all(waits).then(
      (r) => r.every((v) => v !== false),
      () => false,
    );
    if (!limit) return all;
    return Promise.race([
      all,
      new Promise<boolean>((resolve) =>
        setTimeout(() => {
          devWarn(
            'war-tree-grid',
            `${prop} timed out after ${limit} ms; cancelled`,
            true,
          );
          resolve(false);
        }, limit),
      ),
    ]);
  }




  protected guardBefore(
    kind:
      | 'expand'
      | 'collapse'
      | 'select'
      | 'editStart'
      | 'sortChange'
      | 'editCommit',
    detail: unknown,
    key: string,
  ): boolean | Promise<boolean> {
    const prop = (
      {
        expand: 'onBeforeExpand',
        collapse: 'onBeforeCollapse',
        select: 'onBeforeSelect',
        editStart: 'onBeforeEditStart',
        sortChange: 'onBeforeSortChange',
        editCommit: 'onBeforeEditCommitGuard',
      } as const
    )[kind] as keyof TreeApiProps;
    const handler = this.g[prop] as ((e: TreeBeforeEvent) => void) | undefined;
    if (!handler) return true;
    const run = () => this.runGuard(handler, detail, prop);
    const id = `${kind}|${key}`;
    const before = this.pendingGuards.get(id);
    if (!before) {
      const first = run();
      if (first instanceof Promise) {
        const done = first.finally(() => {
          if (this.pendingGuards.get(id) === done)
            this.pendingGuards.delete(id);
        });
        this.pendingGuards.set(id, done);
      }
      return first;
    }
    const next = before.then(run, run);
    const done = next.finally(() => {
      if (this.pendingGuards.get(id) === done) this.pendingGuards.delete(id);
    });
    this.pendingGuards.set(id, done);
    return next;
  }




  readonly log: TreeGridEvent[] = [];



  toEvent(name: string, e: CustomEvent): TreeGridEvent {
    const d = e.detail as { source?: string; batchId?: string } | undefined;
    return {
      ...(d?.batchId || this.batchId
        ? { batchId: d?.batchId ?? this.batchId }
        : {}),
      type: name,
      detail: e.detail,
      source: d?.source ?? (this.api.inApiCall ? 'api' : 'user'),
      timestamp: this.grid.platform.currentTime,
      get defaultPrevented() {
        return e.defaultPrevented;
      },
      preventDefault: () => e.preventDefault(),
    };
  }



  /** Called by the grid for every event it emits. */
  record(name: string, detail: unknown, cancelable: boolean): void {
    const ev: TreeGridEvent = {
      ...(this.batchId ? { batchId: this.batchId } : {}),
      type: name,
      detail,
      source:
        (detail as { source?: string } | undefined)?.source ??
        (this.api.inApiCall ? 'api' : 'user'),
      timestamp: this.grid.platform.currentTime,
      defaultPrevented: false,
      preventDefault: () => undefined,
    };
    void cancelable;
    this.log.push(ev);
    if (this.log.length > 100) this.log.shift();
    try {
      this.g.onAnyEvent?.(ev);
    } catch (error) {
      console.error(error);
    }
  }
}
