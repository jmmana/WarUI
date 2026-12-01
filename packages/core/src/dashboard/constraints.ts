/**
 * Item size constraints (DASH-A01-F05, issue #263).
 *
 * Precedence and clamping order, per axis:
 * 1. Missing or invalid values fall back to defaults (min 1, max unbounded).
 *    Non-finite minimums are ignored. Values are floored to integers.
 * 2. minW is capped at `columns`; maxW is capped at `columns`.
 * 3. When min > max, min wins (max is raised to min) and a warning is logged.
 * 4. A requested size is clamped to [min, max].
 *
 * Initial layouts and constraint changes always clamp (`constrainItems`).
 * Programmatic changes use `requestSize`, in 'clamp' or 'strict' mode. In
 * strict mode a violating change is rejected and the item stays unchanged.
 */
import type { DashboardItem } from './types.js';

export interface ItemConstraints {
  minW: number;
  maxW: number;
  minH: number;
  maxH: number;
}

export interface ConstraintInput {
  readonly id?: unknown;
  readonly minW?: unknown;
  readonly maxW?: unknown;
  readonly minH?: unknown;
  readonly maxH?: unknown;
}

export type ConstraintMode = 'clamp' | 'strict';

/** Payload of the `constraintViolation` event. */
export interface ConstraintViolation {
  itemId: string | undefined;
  property: 'w' | 'h';
  constraint: keyof ItemConstraints;
  /** The value that was asked for. */
  requested: number;
  /** The value now in effect (the unchanged current value when rejected). */
  applied: number;
  action: 'clamped' | 'rejected';
}

export type ConstraintWarn = (message: string) => void;

export interface SizeRequestOptions {
  columns: number;
  mode?: ConstraintMode;
  onViolation?: (violation: ConstraintViolation) => void;
  warn?: ConstraintWarn;
}

export interface SizeRequestResult {
  item: DashboardItem;
  rejected: boolean;
  violations: ConstraintViolation[];
}

/** Converts numbers and numeric strings; returns undefined for anything else. */
export function toNumber(value: unknown): number | undefined {
  if (typeof value === 'number') return Number.isNaN(value) ? undefined : value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isNaN(parsed) ? undefined : parsed;
  }
  return undefined;
}

export function assertColumns(columns: number): void {
  if (!Number.isInteger(columns) || columns < 1) {
    throw new RangeError('columns must be a positive integer');
  }
}

function defaultWarn(message: string): void {
  (
    globalThis as unknown as {
      console?: { warn?: (message: string) => void };
    }
  ).console?.warn?.(`[warui] ${message}`);
}

function minimum(value: unknown): number {
  const n = toNumber(value);
  return Math.max(1, Math.floor(n !== undefined && Number.isFinite(n) ? n : 1));
}

/** Resolves effective, conflict-free constraints for an item. */
export function resolveConstraints(
  item: ConstraintInput,
  columns: number,
  warn: ConstraintWarn = defaultWarn,
): ItemConstraints {
  assertColumns(columns);
  const label = typeof item.id === 'string' ? `Item "${item.id}"` : 'Item';

  let minW = minimum(item.minW);
  if (minW > columns) {
    warn(`${label}: minW (${minW}) exceeds columns (${columns}); using ${columns}.`);
    minW = columns;
  }
  let maxW = Math.min(Math.floor(toNumber(item.maxW) ?? Infinity), columns);
  if (maxW < minW) {
    warn(`${label}: minW (${minW}) is greater than maxW (${maxW}); minW wins.`);
    maxW = minW;
  }

  const minH = minimum(item.minH);
  let maxH = Math.floor(toNumber(item.maxH) ?? Infinity);
  if (maxH < minH) {
    warn(`${label}: minH (${minH}) is greater than maxH (${maxH}); minH wins.`);
    maxH = minH;
  }
  return { minW, maxW, minH, maxH };
}

type Found = Omit<ConstraintViolation, 'itemId' | 'action'>;

function bound(
  property: 'w' | 'h',
  requested: number,
  min: number,
  max: number,
  minName: keyof ItemConstraints,
  maxName: keyof ItemConstraints,
): Found | undefined {
  if (requested < min) {
    return { property, constraint: minName, requested, applied: min };
  }
  if (requested > max) {
    return { property, constraint: maxName, requested, applied: max };
  }
  return undefined;
}

/**
 * Applies a size change to an item. Unspecified or invalid dimensions keep the
 * current value. Emits one `constraintViolation` per violated dimension.
 */
export function requestSize(
  item: DashboardItem,
  size: { w?: number; h?: number },
  options: SizeRequestOptions,
): SizeRequestResult {
  const strict = options.mode === 'strict';
  const c = resolveConstraints(item, options.columns, options.warn);
  const w = Math.floor(toNumber(size.w) ?? item.w);
  const h = Math.floor(toNumber(size.h) ?? item.h);
  const found = [
    bound('w', w, c.minW, c.maxW, 'minW', 'maxW'),
    bound('h', h, c.minH, c.maxH, 'minH', 'maxH'),
  ].filter((v): v is Found => v !== undefined);
  if (found.length === 0) {
    return { item: { ...item, w, h }, rejected: false, violations: [] };
  }
  const itemId = typeof item.id === 'string' ? item.id : undefined;
  const action: ConstraintViolation['action'] = strict ? 'rejected' : 'clamped';
  const violations = found.map(
    (v): ConstraintViolation => ({
      itemId,
      ...v,
      applied: strict ? item[v.property] : v.applied,
      action,
    }),
  );
  for (const violation of violations) options.onViolation?.(violation);
  if (strict) return { item, rejected: true, violations };
  return {
    item: {
      ...item,
      w: Math.min(Math.max(w, c.minW), c.maxW),
      h: Math.min(Math.max(h, c.minH), c.maxH),
    },
    rejected: false,
    violations,
  };
}

/**
 * Clamps the current size of every item to its constraints. Use for initial
 * layouts and when constraints change on items that are already out of range.
 * It does not move items; run `normalizeLayout` to also fix overflow.
 */
export function constrainItems(
  items: readonly DashboardItem[],
  options: Omit<SizeRequestOptions, 'mode'>,
): DashboardItem[] {
  return items.map(
    (item) =>
      requestSize(item, { w: item.w, h: item.h }, { ...options, mode: 'clamp' })
        .item,
  );
}