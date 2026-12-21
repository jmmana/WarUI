/** Category axis of `war-bar-chart`: wrapping, staggering, overlap, levels. */
import { readPath } from './bar-chart-layout.js';

import type {
  WarBarChartCategoryAxis,
  WarBarChartRow,
} from './bar-chart-types.js';

import { CHAR, LINE } from './bar-chart-axis-metrics.js';

export { CHAR };
export {
  computeText as cutText,
  computeGraphemes as graphemes,
  formatLabel as wrapLabel,
} from './bar-chart-axis-text.js';
import { computeText, formatLabel } from './bar-chart-axis-text.js';

/** Merges the `responsive` rules that match a width; the narrowest wins. */
export function responsiveAxis(
  axis: WarBarChartCategoryAxis,
  width: number,
): WarBarChartCategoryAxis {
  return [...(axis.responsive ?? [])]
    .sort((a, b) => b.maxWidth - a.maxWidth)
    .filter((rule) => width <= rule.maxWidth)
    .reduce<WarBarChartCategoryAxis>(
      (merged, rule) => ({ ...merged, ...rule.options }),
      axis,
    );
}

export interface AxisPlan {
  /** Lines of every label. */
  lines: string[][];
  rows: number;
  rotation: number;
  hidden: Set<number>;
  /** Strategy of the `overlap` chain that was applied. */
  strategy?: string;
  /** Height of the labels below a vertical chart. */
  height: number;
}

/** Folds the grouped `labels` settings into the flat axis options. */
export function labelOptions(
  axis: WarBarChartCategoryAxis,
): WarBarChartCategoryAxis {
  const l = axis.labels;
  if (!l) return axis;
  const overlap =
    l.strategies ??
    (l.overflow === 'rotate'
      ? ['rotate' as const]
      : l.overflow === 'hide'
        ? ['hide' as const]
        : undefined);
  return {
    ...axis,
    ...(overlap && { overlap }),
    ...(l.overflow === 'wrap' && { wrap: true }),
    ...(l.minGap !== undefined && { minGap: l.minGap }),
    ...(l.maxWidth !== undefined && { maxWidth: l.maxWidth }),
    ...(l.maxLines !== undefined && { maxLines: l.maxLines }),
    ...(l.truncate === false && { maxWidth: undefined }),
  };
}

interface OverlapInput {
  strategies: NonNullable<WarBarChartCategoryAxis['overlap']>;
  texts: readonly string[];
  band: number;
  gap: number;
  longest: number;
  wrapped: () => string[][];
  maxRotation: number;
  hidden: Set<number>;
}

/** Tries the overlap strategies in order and reports the first that fits. */
function applyOverlapStrategies(input: OverlapInput): {
  strategy?: string;
  lines?: string[][];
  rows?: number;
  rotation?: number;
} {
  const { band, gap, longest, hidden } = input;
  let strategy: string | undefined;
  for (const next of input.strategies) {
    strategy = next;
    if (next === 'wrap') {
      const tried = input.wrapped();
      // Wrapping only counts when no word had to be cut.
      if (tried.every((l) => !l.some((line) => line.endsWith('…'))))
        return { strategy, lines: tried };
    } else if (next === 'stagger') {
      if (longest + gap <= band * 2) return { strategy, rows: 2 };
    } else if (next === 'rotate') {
      if (band >= LINE + gap) return { strategy, rotation: -input.maxRotation };
    } else {
      const every = Math.ceil((longest + gap) / Math.max(1, band));
      input.texts.forEach((_, i) => i % every && hidden.add(i));
      return { strategy };
    }
  }
  return { strategy };
}

/** Computes the height of the labels below a vertical chart. */
function computeAxisHeight(
  lines: string[][],
  rows: number,
  rotation: number,
  longest: number,
): number {
  const tallest = Math.max(1, ...lines.map((l) => l.length));
  return rotation
    ? Math.min(120, longest * Math.abs(Math.sin((rotation * Math.PI) / 180))) +
        LINE +
        8
    : 10 + LINE * tallest * rows;
}

/** Decides how the labels are laid out for a band of `band` pixels. */
export function computeAxis(
  texts: readonly string[],
  options: WarBarChartCategoryAxis,
  band: number,
  horizontal: boolean,
): AxisPlan {
  const axis = labelOptions(options);
  const gap = axis.minGap ?? 4;
  const limit = axis.maxWidth
    ? Math.max(1, Math.floor(axis.maxWidth / CHAR))
    : Infinity;
  const room = Math.max(
    2,
    Math.floor((horizontal ? (axis.maxWidth ?? 120) : band - gap) / CHAR),
  );
  const wrapped = () =>
    texts.map((text) =>
      formatLabel(text, Math.min(room, limit), axis.maxLines ?? 3),
    );
  const single = texts.map((text) => [computeText(text, limit)]);
  const longest = Math.max(0, ...single.map(([t]) => t!.length)) * CHAR;
  let lines = axis.wrap ? wrapped() : single;
  let rows = horizontal ? 1 : Math.max(1, axis.staggerRows ?? 1);
  let rotation = horizontal ? 0 : (axis.rotation ?? 0);
  let strategy: string | undefined;
  const hidden = new Set<number>();
  const fits = longest + gap <= band * rows;
  if (axis.overlap?.length && !horizontal && !fits && !rotation) {
    const result = applyOverlapStrategies({
      strategies: axis.overlap,
      texts,
      band,
      gap,
      longest,
      wrapped,
      maxRotation: options.labels?.maxRotation ?? 45,
      hidden,
    });
    strategy = result.strategy;
    lines = result.lines ?? lines;
    rows = result.rows ?? rows;
    rotation = result.rotation ?? rotation;
  }
  if (options.labels?.stickyEdges) {
    hidden.delete(0);
    hidden.delete(texts.length - 1);
  }
  const height = computeAxisHeight(lines, rows, rotation, longest);
  return { lines, rows, rotation, hidden, strategy, height };
}

export interface AxisGroup {
  level: number;
  name: string;
  /** Names from the outermost level, joined with `/`. */
  path: string;
  from: number;
  to: number;
}

/** Runs of consecutive categories that share a parent at each level. */
export function axisGroups(
  rows: readonly WarBarChartRow[],
  levels: NonNullable<WarBarChartCategoryAxis['levels']>,
): AxisGroup[] {
  const groups: AxisGroup[] = [];
  const open: (AxisGroup | undefined)[] = [];
  rows.forEach((row, i) => {
    const path: string[] = [];
    // `levels` is listed from the level closest to the labels outwards.
    for (let level = levels.length - 1; level >= 0; level--) {
      const raw = readPath(row.datum, levels[level]!.field);
      const name =
        typeof raw === 'string' || typeof raw === 'number' ? `${raw}` : '';
      path.push(name);
      const key = path.join('/');
      const current = open[level];
      if (current && current.path === key && current.to === i) current.to += 1;
      else {
        open[level] = { level, name, path: key, from: i, to: i + 1 };
        groups.push(open[level]!);
      }
    }
  });
  return groups;
}

/** One row per collapsed group, with the values added up. */
export function collapseRows(
  rows: readonly WarBarChartRow[],
  levels: NonNullable<WarBarChartCategoryAxis['levels']>,
  collapsed: readonly string[],
): WarBarChartRow[] {
  if (!collapsed.length) return [...rows];
  const drop = new Map<number, WarBarChartRow | null>();
  for (const group of axisGroups(rows, levels)) {
    if (!collapsed.includes(group.path) || drop.has(group.from)) continue;
    const members = rows.slice(group.from, group.to);
    const values = members[0]!.values.map((_, s) => {
      const found = members
        .map((r) => r.values[s])
        .filter((v): v is number => v !== null && v !== undefined);
      return found.length ? found.reduce((a, b) => a + b, 0) : null;
    });
    drop.set(group.from, {
      category: group.name,
      datum: members[0]!.datum,
      values,
    });
    for (let i = group.from + 1; i < group.to; i++) drop.set(i, null);
  }
  return rows.flatMap((row, i) => {
    const next = drop.get(i);
    return next === null ? [] : [next ?? row];
  });
}

export interface AxisContext {
  axis: WarBarChartCategoryAxis;
  plan: AxisPlan;
  names: readonly string[];
  texts: readonly string[];
  horizontal: boolean;
  /** Labels sit above a vertical chart or right of a horizontal one. */
  end: boolean;
  plot: { x: number; y: number; width: number; height: number };
  band: number;
  bandStart: (index: number) => number;
  groups: readonly AxisGroup[];
  collapsed: readonly string[];
  /** Category under the pointer and categories with a selected bar. */
  hovered: number | undefined;
  selected: ReadonlySet<number>;
  /** Index of the label in the tab order. */
  focused: number;
  skip: (index: number) => boolean;
  movable: boolean;
  picked: string | undefined;
  emit: (type: 'click' | 'hover' | 'focus', index: number) => void;
  toggle: (path: string) => void;
  drag: (name: string, event: PointerEvent) => void;
  key: (index: number, event: KeyboardEvent) => void;
}

export { renderCategoryAxis } from './bar-chart-axis-render.js';

export { computeAxis as planAxis };
