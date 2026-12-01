/**
 * Out-of-bounds normalization (DASH-A01-F06, issue #263).
 *
 * Rules, applied per item in this order (items are processed in input order):
 * 1. coerce: x, y default to 0 and w, h to 1 when missing, NaN, non-finite or
 *    not numeric; numeric strings such as '3' are converted;
 * 2. fraction: values are floored;
 * 3. negative: x and y are clamped to >= 0, w and h to >= 1 (w=0, h=0 -> 1);
 * 4. columns: w is clamped to `columns`;
 * 5. size-constraint: w and h are clamped to the item's min/max constraints
 *    (see `resolveConstraints`);
 * 6. overflow: when x + w > columns, `overflowStrategy` applies:
 *    - 'shift' (default): x = columns - w;
 *    - 'shrink': w = max(columns - x, minW), then x is shifted left if needed;
 *    - 'wrap': x = 0 and y moves to the first row below the original y where
 *      the item does not overlap any already normalized item.
 *
 * The result has no negative or fractional values and nothing beyond the right
 * edge, and normalization is idempotent. Unknown item properties are kept.
 *
 * Correction log schema: one `NormalizationCorrection` per changed value, with
 * `itemId`, `index`, `property`, `from` (the value before the step), `to` and
 * the `rule` that changed it.
 *
 * Migration guidance for column count changes: a layout saved for N columns
 * and loaded into M < N columns is corrected by this function. Prefer 'shift'
 * to keep widths, 'shrink' to keep items on their row, and 'wrap' to avoid
 * squeezing items. Store the column count with saved layouts and run
 * `normalizeLayout` after every column count change. Increasing the column
 * count never needs corrections.
 */
import {
  assertColumns,
  resolveConstraints,
  toNumber,
  type ConstraintWarn,
} from './constraints.js';
import type { DashboardItem, RawDashboardItem } from './types.js';

export type OverflowStrategy = 'shift' | 'shrink' | 'wrap';

export type CorrectionRule =
  | 'coerce'
  | 'fraction'
  | 'negative'
  | 'min-size'
  | 'columns'
  | 'size-constraint'
  | 'overflow-shift'
  | 'overflow-shrink'
  | 'overflow-wrap';

export interface NormalizationCorrection {
  itemId: string | undefined;
  index: number;
  property: 'x' | 'y' | 'w' | 'h';
  from: unknown;
  to: number;
  rule: CorrectionRule;
}

export interface NormalizeResult {
  layout: DashboardItem[];
  corrections: NormalizationCorrection[];
}

/** Payload of the `layoutNormalized` event. */
export type LayoutNormalizedEvent = NormalizeResult;

export interface NormalizeOptions {
  columns: number;
  overflowStrategy?: OverflowStrategy;
  /** Called once, only when at least one correction occurred. */
  onLayoutNormalized?: (event: LayoutNormalizedEvent) => void;
  warn?: ConstraintWarn;
}

type Prop = 'x' | 'y' | 'w' | 'h';

const props: readonly Prop[] = ['x', 'y', 'w', 'h'];
const defaults: Record<Prop, number> = { x: 0, y: 0, w: 1, h: 1 };

function overlaps(
  a: { x: number; y: number; w: number; h: number },
  b: { x: number; y: number; w: number; h: number },
): boolean {
  return (
    a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  );
}

/** Corrects invalid item geometry without mutating the input. */
export function normalizeLayout(
  layout: readonly RawDashboardItem[],
  options: NormalizeOptions,
): NormalizeResult {
  const { columns } = options;
  assertColumns(columns);
  const strategy = options.overflowStrategy ?? 'shift';
  const corrections: NormalizationCorrection[] = [];
  const out: DashboardItem[] = [];

  layout.forEach((raw, index) => {
    const itemId = typeof raw.id === 'string' ? raw.id : undefined;
    const current: Record<Prop, unknown> = {
      x: raw.x,
      y: raw.y,
      w: raw.w,
      h: raw.h,
    };
    const set = (property: Prop, to: number, rule: CorrectionRule): void => {
      if (current[property] !== to) {
        corrections.push({
          itemId,
          index,
          property,
          from: current[property],
          to,
          rule,
        });
      }
      current[property] = to;
    };
    const get = (property: Prop): number => current[property] as number;

    for (const p of props) {
      const n = toNumber(current[p]);
      set(p, n !== undefined && Number.isFinite(n) ? n : defaults[p], 'coerce');
    }
    for (const p of props) set(p, Math.floor(get(p)), 'fraction');
    set('x', Math.max(0, get('x')), 'negative');
    set('y', Math.max(0, get('y')), 'negative');
    set('w', Math.max(1, get('w')), 'min-size');
    set('h', Math.max(1, get('h')), 'min-size');
    set('w', Math.min(get('w'), columns), 'columns');

    const c = resolveConstraints(
      { ...raw, w: get('w'), h: get('h') },
      columns,
      options.warn,
    );
    set('w', Math.min(Math.max(get('w'), c.minW), c.maxW), 'size-constraint');
    set('h', Math.min(Math.max(get('h'), c.minH), c.maxH), 'size-constraint');

    if (get('x') + get('w') > columns) {
      if (strategy === 'shift') {
        set('x', columns - get('w'), 'overflow-shift');
      } else if (strategy === 'shrink') {
        set('w', Math.max(columns - get('x'), c.minW), 'overflow-shrink');
        set('x', Math.min(get('x'), columns - get('w')), 'overflow-shrink');
      } else {
        let y = get('y') + 1;
        const w = get('w');
        const h = get('h');
        while (out.some((placed) => overlaps({ x: 0, y, w, h }, placed))) y++;
        set('x', 0, 'overflow-wrap');
        set('y', y, 'overflow-wrap');
      }
    }

    out.push({
      ...raw,
      x: get('x'),
      y: get('y'),
      w: get('w'),
      h: get('h'),
    } as DashboardItem);
  });

  const result: NormalizeResult = { layout: out, corrections };
  if (corrections.length > 0) options.onLayoutNormalized?.(result);
  return result;
}