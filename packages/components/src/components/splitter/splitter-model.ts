export interface WarSplitterPane {
  id?: string;
  title?: string;
  text?: string;
  /** `200px`, `30%`, `12rem` or `2fr`; panes without a size share the rest. */
  size?: string;
  min?: string;
  max?: string;
  collapsible?: boolean;
  fixed?: boolean;
  closable?: boolean;
  priority?: number;
}

export interface WarSplitterLimits {
  min: number;
  max: number;
  fixed: boolean;
}

/** A size string in pixels; `fr` and empty sizes return null. */
export function toPixels(
  size: string | number | undefined,
  total: number,
  rem = 16,
): number | null {
  if (typeof size === 'number') return size;
  const match = /^\s*(-?[\d.]+)\s*(px|%|rem|em)?\s*$/.exec(size ?? '');
  if (!match) return null;
  const value = Number(match[1]);
  if (!Number.isFinite(value)) return null;
  if (match[2] === '%') return (value / 100) * total;
  if (match[2] === 'rem' || match[2] === 'em') return value * rem;
  return value;
}

const weight = (size: string | undefined) => {
  const match = /^\s*([\d.]+)fr\s*$/.exec(size ?? '');
  return match ? Number(match[1]) : 1;
};

const clamp = (value: number, limit: WarSplitterLimits) =>
  Math.min(Math.max(value, limit.min), Math.max(limit.min, limit.max));

/** Pixel sizes that fill `total`: fixed lengths first, then shares. */
export function resolveSizes(
  sizes: readonly (string | undefined)[],
  limits: readonly WarSplitterLimits[],
  total: number,
  rem = 16,
): number[] {
  if (!sizes.length) return [];
  const out = sizes.map((size, i) => {
    const px = toPixels(size, total, rem);
    return px === null ? null : clamp(px, limits[i]!);
  });
  const open = out.flatMap((value, i) => (value === null ? [i] : []));
  const used = out.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  const shares = open.reduce((sum, i) => sum + weight(sizes[i]), 0);
  for (const i of open)
    out[i] = clamp(
      (Math.max(0, total - used) * weight(sizes[i])) / (shares || 1),
      limits[i]!,
    );
  return balance(out as number[], limits, total);
}

/** Spreads the difference to `total` over the panes that can still move. */
export function balance(
  sizes: readonly number[],
  limits: readonly WarSplitterLimits[],
  total: number,
): number[] {
  const out = [...sizes];
  for (let pass = 0; pass < 4; pass++) {
    const rest = total - out.reduce((sum, value) => sum + value, 0);
    if (Math.abs(rest) < 0.01) break;
    let open = out.flatMap((value, i) => {
      const limit = limits[i]!;
      const can = rest > 0 ? value < limit.max : value > limit.min;
      return can && !limit.fixed ? [i] : [];
    });
    if (!open.length) open = [out.length - 1];
    const sum = open.reduce((s, i) => s + out[i]!, 0);
    for (const i of open) {
      const share = sum ? out[i]! / sum : 1 / open.length;
      out[i] = clamp(out[i]! + rest * share, limits[i]!);
    }
  }
  return out;
}

/**
 * Moves the divider after pane `index` by `delta` pixels. With `push`, a
 * neighbour at its limit passes the rest of the movement on.
 */
export function moveDivider(
  sizes: readonly number[],
  limits: readonly WarSplitterLimits[],
  index: number,
  delta: number,
  push = true,
): number[] {
  const out = [...sizes];
  const before: number[] = [];
  const after: number[] = [];
  for (let i = index; i >= 0 && (push || i === index); i--) before.push(i);
  for (let i = index + 1; i < out.length && (push || i === index + 1); i++)
    after.push(i);
  const [grow, shrink] = delta > 0 ? [before, after] : [after, before];
  const room = (list: number[], growing: boolean) =>
    list.reduce((sum, i) => {
      const limit = limits[i]!;
      if (limit.fixed) return sum;
      return (
        sum + Math.max(0, growing ? limit.max - out[i]! : out[i]! - limit.min)
      );
    }, 0);
  const amount = Math.min(
    Math.abs(delta),
    room(grow, true),
    room(shrink, false),
  );
  const apply = (list: number[], growing: boolean) => {
    let left = amount;
    for (const i of list) {
      const limit = limits[i]!;
      if (limit.fixed || left <= 0) continue;
      const step = Math.min(
        left,
        Math.max(0, growing ? limit.max - out[i]! : out[i]! - limit.min),
      );
      out[i] = out[i]! + (growing ? step : -step);
      left -= step;
    }
  };
  apply(grow, true);
  apply(shrink, false);
  return out;
}

/** The closest snap position within `range` pixels, else the position. */
export function snapPosition(
  position: number,
  points: readonly (string | number)[],
  total: number,
  range: number,
): number {
  let best = position;
  let distance = range;
  for (const point of points) {
    const px = toPixels(point, total);
    if (px === null) continue;
    const d = Math.abs(px - position);
    if (d <= distance) {
      best = px;
      distance = d;
    }
  }
  return best;
}

/** Turns data rows with any of the common key names into panes. */
export function warSplitterRowsAdapter(rows: unknown): WarSplitterPane[] {
  return (rows as Record<string, unknown>[]).map((row) => {
    const pick = (...keys: string[]) => {
      const value = keys.map((key) => row[key]).find((found) => found != null);
      return typeof value === 'string' || typeof value === 'number'
        ? String(value)
        : '';
    };
    return {
      id: pick('id', 'key', 'name'),
      title: pick('title', 'name', 'heading'),
      text: pick('text', 'body', 'description'),
      size: pick('size') || undefined,
    };
  });
}
