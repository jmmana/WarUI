/**
 * Headless layout engine (DASH-A01-F24).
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
}

export interface LayoutApplyResult<T extends LayoutItem = LayoutItem> {
  layout: T[];
  rejected?: ChangeRejected;
}

export interface LayoutEngine<T extends LayoutItem = LayoutItem> {
  apply(operation: LayoutOperation<T>): LayoutApplyResult<T>;
  /**
   * Atomic transaction (F25). Operations run in order against a working copy.
   * If one throws, the engine state is restored and the error is rethrown.
   * Rejected move/resize operations do not abort the batch; their indexes are
   * returned in `rejected`. Listeners fire once per setColumns, after commit.
   */
  batch(operations: readonly LayoutOperation<T>[]): {
    layout: T[];
    rejected: { index: number; rejected: ChangeRejected }[];
  };
  getLayout(): T[];
  getColumns(): number;
  validate(layout: readonly LayoutItem[]): LayoutValidation;
  on(event: 'columnsChange', listener: (change: ColumnsChange) => void): () => void;
}

export function createLayoutEngine<T extends LayoutItem = LayoutItem>(
  options: LayoutEngineOptions<T>,
): LayoutEngine<T> {
  const { layout: initial = [], reflowStrategy = 'scale', ...config } = options;
  let cfg: CollisionConfig = config;
  let layout = resolveLayout(initial, cfg);
  const listeners = new Set<(change: ColumnsChange) => void>();
  const snapshot = (): T[] => layout.map((item) => ({ ...item }));
  const requireId = (id: string) => {
    if (!layout.some((item) => item.id === id))
      throw new RangeError(`Unknown item: ${id}`);
  };

  return {
    apply(operation) {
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
          if (operation.columns === cfg.columns) break;
          const change: ColumnsChange = {
            from: cfg.columns,
            to: operation.columns,
            strategy: operation.strategy ?? reflowStrategy,
          };
          layout = reflowLayout(layout, change, cfg);
          cfg = { ...cfg, columns: operation.columns };
          for (const listener of [...listeners]) listener(change);
          break;
        }
      }
      return { layout: snapshot() };
    },
    batch(operations) {
      const savedLayout = layout;
      const savedCfg = cfg;
      const pending: ColumnsChange[] = [];
      const hold = new Set(listeners);
      listeners.clear();
      const stop = this.on('columnsChange', (c) => pending.push(c));
      const rejected: { index: number; rejected: ChangeRejected }[] = [];
      try {
        operations.forEach((op, index) => {
          const r = this.apply(op);
          if (r.rejected) rejected.push({ index, rejected: r.rejected });
        });
      } catch (error) {
        layout = savedLayout;
        cfg = savedCfg;
        throw error;
      } finally {
        stop();
        for (const l of hold) listeners.add(l);
      }
      for (const change of pending)
        for (const listener of [...listeners]) listener(change);
      return { layout: snapshot(), rejected };
    },
    getLayout: snapshot,
    getColumns: () => cfg.columns,
    validate: (candidate) => validateLayout(candidate, cfg),
    on(_event, listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}