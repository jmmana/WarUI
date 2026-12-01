/**
 * Headless layout engine (DASH-A01-F24) with batched transactions
 * (DASH-A01-F25).
 *
 * Module boundary. This module and the modules it imports
 * (`collision-modes`, `layout-resolve`, `layout-reflow`) use no DOM or
 * browser API. They run in Node, Web Workers and during SSR. Layouts are
 * plain JSON-compatible data, safe for `structuredClone` and `postMessage`.
 * Extra user fields on items are preserved untouched. Measurement-dependent
 * fields such as `autoHeight` are ignored: the item keeps its fixed `h`.
 *
 * Operation schema (`LayoutOperation`):
 *   { type: 'move', id, x, y }
 *   { type: 'resize', id, w, h }
 *   { type: 'add', item }              resolves the whole layout; ties by id
 *   { type: 'remove', id }
 *   { type: 'setColumns', columns, strategy? }   fires `columnsChange`
 * Move and resize use the configured collision mode and may be rejected
 * (`result.rejected`); a rejected operation leaves the layout unchanged.
 * Unknown ids throw a `RangeError`.
 *
 * Events.
 *   'layoutChange'   { layout, operations }. Fired after every applied
 *                    operation, or once per committed transaction. Rejected
 *                    operations and no-op `setColumns` calls are not applied
 *                    and fire nothing.
 *   'columnsChange'  { from, to, strategy }. Fired before `layoutChange`.
 *
 * Transactions (F25). `batch(fn)` or `beginTransaction()` ... `commit()`
 * groups operations. Inside a transaction operations are applied in order to
 * a working layout (so `apply` still reports rejections and throws for bad
 * ids), but no event is published. `commit()` publishes one `layoutChange`
 * (and the deferred `columnsChange` events). A transaction with no applied
 * operation publishes nothing.
 *   - Nesting flattens: only the outermost commit publishes.
 *   - `rollback()` restores the exact pre-transaction layout and column
 *     count, discards deferred events, and ends the whole transaction, even
 *     when called from a nested level.
 *   - An exception thrown inside `batch(fn)` rolls back the whole
 *     transaction and is rethrown.
 *   - Because operations are applied in order, the batched final layout is
 *     identical to the unbatched one in every collision mode, including
 *     block mode. Resolution runs per operation on the working layout; what
 *     is coalesced is the publication of the result.
 *   - A transaction does not span an async boundary. If `fn` returns a
 *     promise, the transaction is committed when `fn` returns, and a warning
 *     is sent to `onWarning` (default: `console.warn`).
 *
 * Validation error codes (`validateLayout`):
 *   'invalid-columns'   options.columns is not a positive safe integer.
 *   'duplicate-id'      ids = [the duplicated id]; one error per id.
 *   'invalid-geometry'  ids = items with non-integer, negative or empty size.
 *   'out-of-bounds'     ids = items with x + w > columns.
 *   'overlap'           ids = [a, b], in reading order, one error per pair.
 * Errors are ordered by the list above, then by reading order. Validation
 * never modifies its input.
 *
 * SSR recipe: call `createLayoutEngine({ columns, layout })` on the server,
 * send `engine.getLayout()` as JSON, and render it. Validate user-submitted
 * layouts with `engine.validate(layout)` before saving them.
 */

import {
  collides,
  moveLayoutItem,
  resizeLayoutItem,
  type ChangeRejected,
  type CollisionConfig,
  type LayoutItem,
} from './collision-modes.js';
import {
  byReadingOrder,
  compareIds,
  resolveLayout,
} from './layout-resolve.js';
import {
  reflowLayout,
  type ColumnsChange,
  type ReflowStrategy,
} from './layout-reflow.js';

export const layoutErrorCodes = [
  'invalid-columns',
  'duplicate-id',
  'invalid-geometry',
  'out-of-bounds',
  'overlap',
] as const;
export type LayoutErrorCode = (typeof layoutErrorCodes)[number];

export interface LayoutValidationError {
  code: LayoutErrorCode;
  ids: string[];
}

export interface LayoutValidation {
  valid: boolean;
  errors: LayoutValidationError[];
}

const isSound = (i: LayoutItem): boolean =>
  [i.x, i.y, i.w, i.h].every((v) => Number.isSafeInteger(v)) &&
  i.x >= 0 &&
  i.y >= 0 &&
  i.w >= 1 &&
  i.h >= 1 &&
  Number.isSafeInteger(i.x + i.w) &&
  Number.isSafeInteger(i.y + i.h);

export function validateLayout(
  layout: readonly LayoutItem[],
  options: CollisionConfig,
): LayoutValidation {
  const errors: LayoutValidationError[] = [];
  const done = (): LayoutValidation => ({ valid: errors.length === 0, errors });
  if (!Number.isSafeInteger(options.columns) || options.columns < 1) {
    errors.push({ code: 'invalid-columns', ids: [] });
    return done();
  }
  const counts = new Map<string, number>();
  for (const item of layout) {
    const id = String(item.id);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  for (const id of [...counts]
    .filter(([, n]) => n > 1)
    .map(([key]) => key)
    .sort(compareIds))
    errors.push({ code: 'duplicate-id', ids: [id] });
  const broken = layout
    .filter((item) => !isSound(item))
    .map((item) => String(item.id))
    .sort(compareIds);
  if (broken.length > 0) errors.push({ code: 'invalid-geometry', ids: broken });
  const sound = layout.filter(isSound).sort(byReadingOrder);
  const outside = sound
    .filter((item) => item.x + item.w > options.columns)
    .map((item) => String(item.id));
  if (outside.length > 0) errors.push({ code: 'out-of-bounds', ids: outside });
  sound.forEach((a, index) => {
    for (const b of sound.slice(index + 1))
      if (collides(a, b, options))
        errors.push({ code: 'overlap', ids: [String(a.id), String(b.id)] });
  });
  return done();
}

export type LayoutOperation<T extends LayoutItem = LayoutItem> =
  | { type: 'move'; id: string; x: number; y: number }
  | { type: 'resize'; id: string; w: number; h: number }
  | { type: 'add'; item: T }
  | { type: 'remove'; id: string }
  | { type: 'setColumns'; columns: number; strategy?: ReflowStrategy };

export interface LayoutEngineOptions<T extends LayoutItem = LayoutItem>
  extends CollisionConfig {
  layout?: readonly T[];
  /** Default 'scale'. */
  reflowStrategy?: ReflowStrategy;
  /** Receives transaction warnings. Default: `console.warn`. */
  onWarning?: (message: string) => void;
}

export interface LayoutApplyResult<T extends LayoutItem = LayoutItem> {
  layout: T[];
  rejected?: ChangeRejected;
}

/** Payload of 'layoutChange'. */
export interface LayoutEngineChange<T extends LayoutItem = LayoutItem> {
  layout: T[];
  /** Number of applied operations this event covers. */
  operations: number;
}

export interface LayoutEngineEvents<T extends LayoutItem = LayoutItem> {
  columnsChange: ColumnsChange;
  layoutChange: LayoutEngineChange<T>;
}

export interface LayoutEngine<T extends LayoutItem = LayoutItem> {
  apply(operation: LayoutOperation<T>): LayoutApplyResult<T>;
  getLayout(): T[];
  getColumns(): number;
  validate(layout: readonly LayoutItem[]): LayoutValidation;
  on<E extends keyof LayoutEngineEvents<T>>(
    event: E,
    listener: (payload: LayoutEngineEvents<T>[E]) => void,
  ): () => void;
  /** Runs `fn` as one transaction. Rolls back and rethrows on exception. */
  batch<R>(fn: () => R): R;
  beginTransaction(): void;
  /** Publishes one 'layoutChange' when the outermost transaction commits. */
  commit(): void;
  /** Restores the pre-transaction state and ends the whole transaction. */
  rollback(): void;
}

const isThenable = (value: unknown): boolean =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as { then?: unknown }).then === 'function';

export function createLayoutEngine<T extends LayoutItem = LayoutItem>(
  options: LayoutEngineOptions<T>,
): LayoutEngine<T> {
  const {
    layout: initial = [],
    reflowStrategy = 'scale',
    onWarning,
    ...config
  } = options;
  let cfg: CollisionConfig = config;
  let layout = resolveLayout(initial, cfg);
  const columnListeners = new Set<(change: ColumnsChange) => void>();
  const changeListeners = new Set<(change: LayoutEngineChange<T>) => void>();
  let depth = 0;
  let transactionId = 0;
  let transactionOps = 0;
  let saved: { layout: T[]; cfg: CollisionConfig } | undefined;
  let pending: ColumnsChange[] = [];

  const snapshot = (): T[] => layout.map((item) => ({ ...item }));
  const requireId = (id: string) => {
    if (!layout.some((item) => item.id === id))
      throw new RangeError(`Unknown item: ${id}`);
  };
  const warn = (message: string) => {
    if (onWarning) onWarning(message);
    else
      (
        globalThis as unknown as { console?: { warn?: (m: string) => void } }
      ).console?.warn?.(message);
  };
  const flush = (operations: number) => {
    const columnChanges = pending;
    pending = [];
    for (const change of columnChanges)
      for (const listener of [...columnListeners]) listener(change);
    const change: LayoutEngineChange<T> = { layout: snapshot(), operations };
    for (const listener of [...changeListeners]) listener(change);
  };

  const begin = () => {
    if (depth === 0) {
      saved = { layout, cfg };
      transactionOps = 0;
      pending = [];
      transactionId += 1;
    }
    depth += 1;
  };
  const commit = () => {
    if (depth === 0) throw new Error('No open transaction');
    depth -= 1;
    if (depth > 0) return;
    saved = undefined;
    const operations = transactionOps;
    transactionOps = 0;
    if (operations > 0) flush(operations);
    else pending = [];
  };
  const rollback = () => {
    if (depth === 0 || !saved) throw new Error('No open transaction');
    layout = saved.layout;
    cfg = saved.cfg;
    saved = undefined;
    depth = 0;
    transactionOps = 0;
    pending = [];
  };

  return {
    apply(operation) {
      let applied = true;
      switch (operation.type) {
        case 'move':
        case 'resize': {
          const result =
            operation.type === 'move'
              ? moveLayoutItem(layout, cfg, operation.id, operation.x, operation.y)
              : resizeLayoutItem(layout, cfg, operation.id, operation.w, operation.h);
          if (result.rejected)
            return { layout: snapshot(), rejected: result.rejected };
          layout = resolveLayout(result.items as T[], { ...cfg, compact: 'none' });
          break;
        }
        case 'add':
          layout = resolveLayout([...layout, operation.item], cfg);
          break;
        case 'remove':
          requireId(operation.id);
          layout = resolveLayout(
            layout.filter((item) => item.id !== operation.id),
            cfg,
          );
          break;
        case 'setColumns': {
          if (operation.columns === cfg.columns) {
            applied = false;
            break;
          }
          const change: ColumnsChange = {
            from: cfg.columns,
            to: operation.columns,
            strategy: operation.strategy ?? reflowStrategy,
          };
          layout = reflowLayout(layout, change, cfg);
          cfg = { ...cfg, columns: operation.columns };
          pending.push(change);
          break;
        }
      }
      if (applied) {
        if (depth > 0) transactionOps += 1;
        else flush(1);
      }
      return { layout: snapshot() };
    },
    getLayout: snapshot,
    getColumns: () => cfg.columns,
    validate: (candidate) => validateLayout(candidate, cfg),
    on(event, listener) {
      const set = (
        event === 'columnsChange' ? columnListeners : changeListeners
      ) as unknown as Set<typeof listener>;
      set.add(listener);
      return () => {
        set.delete(listener);
      };
    },
    batch<R>(fn: () => R): R {
      begin();
      const id = transactionId;
      const open = () => depth > 0 && transactionId === id;
      let result: R;
      try {
        result = fn();
      } catch (error) {
        if (open()) rollback();
        throw error;
      }
      if (isThenable(result))
        warn(
          'batch() callback returned a promise. Transactions do not span async boundaries: the transaction was committed when the callback returned.',
        );
      if (open()) commit();
      return result;
    },
    beginTransaction: begin,
    commit,
    rollback,
  };
}