/**
 * Split sizing for WarDockManager (DOCK-A02-F04..F06, issue #290).
 *
 * Framework-free and DOM-free. Resolves pane sizes of one split in whole
 * pixels from a per-pane configuration, and offers a small stateful
 * controller for container resizes and splitter drags.
 *
 * Size grammar (`pane.size`, `pane.sizeUnit`):
 * - `'240px'` or `size: 240, sizeUnit: 'px'`: absolute pixels;
 * - `'30%'` or `size: 30, sizeUnit: '%'`: proportional share;
 * - `size: 2` (default unit `'weight'`): proportional share;
 * - a missing `size` means weight 1.
 *
 * Percent and weight values are both relative shares of the space that is
 * left after pixel panes and splitters. They are normalised (divided by their
 * sum), so percentages that do not add up to 100 still fill the split.
 *
 * `minSize` and `maxSize` accept a number (pixels), `'180px'` or `'50%'`.
 * Percent limits resolve against the container size of the split.
 */
import { DockLayoutError } from './document-area.js';

export type SplitSizeUnit = 'px' | '%' | 'weight';
export type SplitSizeValue = number | string;

export interface SplitPane {
  size?: SplitSizeValue | undefined;
  sizeUnit?: SplitSizeUnit | undefined;
  minSize?: SplitSizeValue | undefined;
  maxSize?: SplitSizeValue | undefined;
}

export interface ParsedSplitSize {
  value: number;
  unit: SplitSizeUnit;
}

export interface ResolvedSplitPane {
  /** The configured value with its unit. */
  configured: ParsedSplitSize;
  /** Resolved size in whole pixels. */
  size: number;
  /** Effective minimum in pixels. */
  minSize: number;
  /** Effective maximum in pixels (Infinity when unbounded). */
  maxSize: number;
}

export interface SplitSizeWarning {
  code:
    | 'invalid-size'
    | 'invalid-constraint'
    | 'min-exceeds-max'
    | 'zero-weights'
    | 'overflow';
  paneIndex: number | undefined;
  message: string;
}

export interface ResolveSplitOptions {
  /** Thickness of each splitter in pixels. Default: 0. */
  splitterSize?: number | undefined;
  /** What a UI does when panes cannot fit. Default: 'scroll'. */
  overflow?: 'scroll' | 'clip' | undefined;
}

export interface SplitSizes {
  panes: ResolvedSplitPane[];
  /** Container size in whole pixels. */
  container: number;
  /** Container size minus splitters. */
  available: number;
  splitterSize: number;
  /** Pixels by which the panes exceed the available space (0 when they fit). */
  overflow: number;
  overflowMode: 'scroll' | 'clip';
  /** Pixels left empty because every pane reached its maxSize. */
  unused: number;
  warnings: SplitSizeWarning[];
}

const EPSILON = 1e-9;
const UNITS: readonly string[] = ['px', '%', 'weight'];
const SIZE_PATTERN = /^\s*(\d+(?:\.\d+)?|\.\d+)\s*(px|%)?\s*$/;

function isUnit(value: unknown): value is SplitSizeUnit {
  return typeof value === 'string' && UNITS.includes(value);
}

const sum = (values: readonly number[]): number =>
  values.reduce((a, b) => a + b, 0);

function wholePx(value: number | undefined): number {
  return value !== undefined && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : 0;
}

/**
 * Parses a size. A number takes `defaultUnit`; a string may carry a `px` or
 * `%` suffix that overrides it. Negative, NaN or malformed input returns
 * undefined.
 */
export function parseSplitSize(
  value: unknown,
  defaultUnit: SplitSizeUnit = 'weight',
): ParsedSplitSize | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0
      ? { value, unit: defaultUnit }
      : undefined;
  }
  if (typeof value === 'string') {
    const match = SIZE_PATTERN.exec(value);
    if (!match) return undefined;
    const unit = (match[2] as SplitSizeUnit | undefined) ?? defaultUnit;
    return { value: Number(match[1]), unit };
  }
  return undefined;
}

interface Item {
  index: number;
  value: number;
  unit: SplitSizeUnit;
  min: number;
  max: number;
  size: number;
}

const clampItem = (value: number, item: Item): number =>
  Math.min(Math.max(value, item.min), item.max);

/**
 * Flex-style distribution of `space` over proportional items by weight.
 * Items that hit a limit are frozen and the rest is redistributed. When all
 * remaining weights are zero the space is shared equally.
 */
function distribute(items: Item[], space: number): void {
  let active = [...items];
  let remaining = Math.max(0, space);
  while (active.length > 0) {
    const weight = sum(active.map((item) => item.value));
    const rows = active.map((item) => {
      const share =
        weight > 0 ? (remaining * item.value) / weight : remaining / active.length;
      return { item, share, size: clampItem(share, item) };
    });
    const violation = sum(rows.map((row) => row.size - row.share));
    let frozen = rows.filter((row) =>
      violation === 0
        ? true
        : violation > 0
          ? row.size > row.share
          : row.size < row.share,
    );
    if (frozen.length === 0) frozen = rows;
    for (const row of frozen) {
      row.item.size = row.size;
      remaining = Math.max(0, remaining - row.size);
    }
    active = active.filter((item) => !frozen.some((row) => row.item === item));
  }
}

/**
 * Rounds sizes to whole pixels with the largest-remainder method. The total
 * is preserved; ties go to the lower index, so the result is deterministic.
 */
function roundSizes(items: Item[]): void {
  const rows = items.map((item) => {
    const base = Math.floor(item.size + EPSILON);
    return {
      item,
      base,
      frac: Math.round(Math.max(0, item.size - base) * 1e6) / 1e6,
    };
  });
  let remainder = Math.max(
    0,
    Math.round(sum(items.map((item) => item.size))) -
      sum(rows.map((row) => row.base)),
  );
  const order = [...rows].sort(
    (a, b) => b.frac - a.frac || a.item.index - b.item.index,
  );
  for (const row of order) {
    row.item.size = row.base + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
  }
}

/**
 * Resolves the pixel size of every pane.
 *
 * Algorithm: (1) pixel panes take their configured size clamped to their
 * limits; (2) if pixel panes plus the minimums of proportional panes exceed
 * the available space, pixel panes shrink proportionally to their shrinkable
 * amount (size - minSize), proportional panes sit at their minimum, and if
 * even that does not fit every pane sits at its minimum and `overflow` is
 * reported; (3) otherwise proportional panes share the remaining space by
 * normalised weight, honouring limits; (4) space that nobody can take (all
 * panes at maxSize, or only pixel panes) goes to the last pane that can grow,
 * scanning from the end, and what is still left is reported as `unused`;
 * (5) sizes are rounded to whole pixels without gap or overflow.
 */
export function resolveSplitSizes(
  panes: readonly SplitPane[],
  containerSize: number,
  options: ResolveSplitOptions = {},
): SplitSizes {
  const warnings: SplitSizeWarning[] = [];
  const warn = (
    code: SplitSizeWarning['code'],
    paneIndex: number | undefined,
    message: string,
  ): void => {
    warnings.push({ code, paneIndex, message });
  };
  const splitterSize = wholePx(options.splitterSize);
  const container = wholePx(containerSize);
  const available = Math.max(
    0,
    container - splitterSize * Math.max(0, panes.length - 1),
  );
  const overflowMode = options.overflow ?? 'scroll';

  const limit = (
    value: SplitSizeValue | undefined,
    index: number,
    name: string,
  ): number | undefined => {
    if (value === undefined) return undefined;
    const parsed = parseSplitSize(value, 'px');
    if (!parsed || parsed.unit === 'weight') {
      warn('invalid-constraint', index, `Invalid ${name}; ignored.`);
      return undefined;
    }
    return parsed.unit === '%' ? (parsed.value * container) / 100 : parsed.value;
  };

  const items: Item[] = panes.map((pane, index) => {
    if (pane.sizeUnit !== undefined && !isUnit(pane.sizeUnit)) {
      warn(
        'invalid-size',
        index,
        `Unknown sizeUnit "${String(pane.sizeUnit)}"; using "weight".`,
      );
    }
    const fallback = isUnit(pane.sizeUnit) ? pane.sizeUnit : 'weight';
    let configured: ParsedSplitSize = { value: 1, unit: 'weight' };
    if (pane.size !== undefined) {
      const parsed = parseSplitSize(pane.size, fallback);
      if (parsed) {
        configured = parsed;
      } else {
        warn('invalid-size', index, 'Invalid size; treated as 0.');
        configured = { value: 0, unit: fallback };
      }
    }
    const rawMin = limit(pane.minSize, index, 'minSize');
    const rawMax = limit(pane.maxSize, index, 'maxSize');
    const min = Math.ceil((rawMin ?? 0) - EPSILON);
    let max = rawMax === undefined ? Infinity : Math.floor(rawMax + EPSILON);
    if (min > max) {
      warn('min-exceeds-max', index, 'minSize is greater than maxSize; minSize wins.');
      max = min;
    }
    return { index, value: configured.value, unit: configured.unit, min, max, size: 0 };
  });

  const fixed = items.filter((item) => item.unit === 'px');
  const flexible = items.filter((item) => item.unit !== 'px');
  for (const item of fixed) item.size = clampItem(item.value, item);
  for (const item of flexible) item.size = item.min;

  const need = sum(items.map((item) => item.size));
  let overflow = 0;
  if (need > available) {
    const deficit = need - available;
    const shrinkable = sum(fixed.map((item) => item.size - item.min));
    if (shrinkable >= deficit) {
      const factor = shrinkable > 0 ? deficit / shrinkable : 0;
      for (const item of fixed) item.size -= (item.size - item.min) * factor;
    } else {
      for (const item of fixed) item.size = item.min;
      overflow = Math.round(need - shrinkable - available);
      warn('overflow', undefined, `Panes exceed the available space by ${overflow}px.`);
    }
  } else {
    if (flexible.length > 0 && flexible.every((item) => item.value === 0)) {
      warn('zero-weights', undefined, 'All weights are zero; sharing space equally.');
    }
    const fixedTotal = sum(fixed.map((item) => item.size));
    distribute(flexible, available - fixedTotal);
    let leftover = available - sum(items.map((item) => item.size));
    for (const item of [...items].reverse()) {
      if (leftover <= EPSILON) break;
      const grow = Math.min(leftover, item.max - item.size);
      if (grow > 0) {
        item.size += grow;
        leftover -= grow;
      }
    }
  }

  roundSizes(items);
  const unused = overflow > 0 ? 0 : Math.max(0, available - sum(items.map((i) => i.size)));

  return {
    panes: items.map((item) => ({
      configured: { value: item.value, unit: item.unit },
      size: item.size,
      minSize: item.min,
      maxSize: item.max,
    })),
    container,
    available,
    splitterSize,
    overflow,
    overflowMode,
    unused,
    warnings,
  };
}

export interface SplitSizingOptions extends ResolveSplitOptions {
  containerSize: number;
}

export interface SplitterState {
  /** Size of the primary pane as a percentage (0-100) of the parent split. */
  valueNow: number;
  valueMin: number;
  valueMax: number;
  /** e.g. '240 pixels' for a pixel pane, '33%' otherwise. */
  valueText: string;
  /** Reachable size range of the primary pane in pixels. */
  rangeMin: number;
  rangeMax: number;
}

export interface SplitSizingEventMap {
  containerResize: { containerSize: number; sizes: SplitSizes };
  resize: { splitterIndex: number; sizes: SplitSizes };
}

export interface SplitSizing {
  /** Configured and resolved sizes of all panes. */
  getSizes(): SplitSizes;
  /** Copies of the current pane configuration. */
  getPanes(): SplitPane[];
  /** Emits containerResize when the size changed. */
  setContainerSize(px: number): void;
  /** Merges `patch` into a pane. Limits are enforced on the next layout. */
  updatePane(index: number, patch: SplitPane): void;
  /** Switches the unit of a pane, keeping its current visual size. */
  setPaneUnit(index: number, unit: SplitSizeUnit): void;
  /**
   * Moves the splitter after pane `index` so that pane gets `size` pixels,
   * clamped to the limits of both neighbours. Returns false (and does not
   * move) when nothing changes. On success the configuration is rewritten so
   * the new layout survives later container resizes, and 'resize' fires.
   */
  dragSplitter(index: number, size: number): boolean;
  /** Values for the splitter's aria-valuenow/min/max/text. */
  getSplitterState(index: number): SplitterState | undefined;
  on<K extends keyof SplitSizingEventMap>(
    type: K,
    listener: (event: SplitSizingEventMap[K]) => void,
  ): () => void;
}

export function createSplitSizing(
  panes: readonly SplitPane[],
  options: SplitSizingOptions,
): SplitSizing {
  const config: SplitPane[] = panes.map((pane) => ({ ...pane }));
  let container = wholePx(options.containerSize);
  const listeners = new Map<keyof SplitSizingEventMap, Set<(e: unknown) => void>>();

  const emit = <K extends keyof SplitSizingEventMap>(
    type: K,
    event: SplitSizingEventMap[K],
  ): void => {
    for (const listener of [...(listeners.get(type) ?? [])]) listener(event);
  };
  const sizes = (): SplitSizes => resolveSplitSizes(config, container, options);
  const pane = (index: number): SplitPane => {
    const found = config[index];
    if (!found) throw new DockLayoutError(`No split pane at index ${index}.`);
    return found;
  };
  const range = (a: ResolvedSplitPane, b: ResolvedSplitPane) => {
    const total = a.size + b.size;
    return {
      total,
      lo: Math.max(a.minSize, total - b.maxSize),
      hi: Math.min(a.maxSize, total - b.minSize),
    };
  };

  return {
    getSizes: sizes,
    getPanes: () => config.map((item) => ({ ...item })),

    setContainerSize(px) {
      const next = wholePx(px);
      if (next === container) return;
      container = next;
      emit('containerResize', { containerSize: container, sizes: sizes() });
    },

    updatePane(index, patch) {
      config[index] = { ...pane(index), ...patch };
    },

    setPaneUnit(index, unit) {
      const current = pane(index);
      const current_ = sizes().panes[index];
      if (!current_ || current_.configured.unit === unit) return;
      let value: number;
      if (unit === 'px') {
        value = current_.size;
      } else if (current_.configured.unit === 'px') {
        const others = sizes().panes.filter(
          (p, i) => i !== index && p.configured.unit !== 'px',
        );
        const px = sum(others.map((p) => p.size));
        const weight = sum(others.map((p) => p.configured.value));
        value = px > 0 && weight > 0 ? (current_.size / px) * weight : unit === '%' ? 100 : 1;
      } else {
        value = current_.configured.value;
      }
      config[index] = { ...current, size: value, sizeUnit: unit };
    },

    dragSplitter(index, size) {
      const current = sizes();
      const a = current.panes[index];
      const b = current.panes[index + 1];
      if (!a || !b || !Number.isFinite(size)) return false;
      const { total, lo, hi } = range(a, b);
      if (lo > hi) return false;
      const next = Math.min(Math.max(Math.round(size), lo), hi);
      if (next === a.size) return false;

      const px = current.panes.map((p, i) =>
        i === index ? next : i === index + 1 ? total - next : p.size,
      );
      let flexPx = 0;
      let weightSum = 0;
      let flexCount = 0;
      current.panes.forEach((p, i) => {
        if (p.configured.unit === 'px') return;
        flexPx += px[i] ?? 0;
        weightSum += p.configured.value;
        flexCount += 1;
      });
      const scale = weightSum > 0 ? weightSum : flexCount;
      const rewriteFlex =
        flexPx > 0 && (a.configured.unit !== 'px' || b.configured.unit !== 'px');
      current.panes.forEach((p, i) => {
        const target = px[i] ?? p.size;
        if (p.configured.unit === 'px') {
          if (i === index || i === index + 1) {
            config[i] = { ...pane(i), size: target, sizeUnit: 'px' };
          }
        } else if (rewriteFlex) {
          config[i] = {
            ...pane(i),
            size: (target / flexPx) * scale,
            sizeUnit: p.configured.unit,
          };
        }
      });
      emit('resize', { splitterIndex: index, sizes: sizes() });
      return true;
    },

    getSplitterState(index) {
      const current = sizes();
      const a = current.panes[index];
      const b = current.panes[index + 1];
      if (!a || !b) return undefined;
      let { lo, hi } = range(a, b);
      if (lo > hi) {
        lo = a.size;
        hi = a.size;
      }
      const percent = (value: number): number =>
        current.available > 0 ? Math.round((value / current.available) * 100) : 0;
      const valueMin = percent(lo);
      const valueMax = percent(hi);
      const valueNow = Math.min(Math.max(percent(a.size), valueMin), valueMax);
      return {
        valueNow,
        valueMin,
        valueMax,
        valueText: a.configured.unit === 'px' ? `${a.size} pixels` : `${valueNow}%`,
        rangeMin: lo,
        rangeMax: hi,
      };
    },

    on(type, listener) {
      const set = listeners.get(type) ?? new Set<(e: unknown) => void>();
      listeners.set(type, set);
      const fn = listener as (e: unknown) => void;
      set.add(fn);
      return () => {
        set.delete(fn);
      };
    },
  };
}