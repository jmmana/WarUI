/** Pure geometry for `war-window`: lengths, limits, snapping and arranging. */

export interface WarWindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WarWindowSize {
  width: number;
  height: number;
}

export type WarWindowZone =
  | 'left'
  | 'right'
  | 'top'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export type WarWindowEdge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export interface WarWindowLimits {
  minWidth: number;
  minHeight: number;
  maxWidth: number;
  maxHeight: number;
}

/** Pixels, `50%`, or `center`/`start`/`end` for a position. */
export function resolveLength(
  value: string | number | undefined,
  total: number,
  size: number,
  fallback: number,
): number {
  if (value === undefined || value === '') return fallback;
  if (value === 'start') return 0;
  if (value === 'center') return Math.round((total - size) / 2);
  if (value === 'end') return total - size;
  const text = String(value).trim();
  const number = parseFloat(text);
  if (!Number.isFinite(number)) return fallback;
  return text.endsWith('%') ? Math.round((total * number) / 100) : number;
}

export const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(value, max));

/** Applies size limits, then keeps at least `visible` pixels inside the area. */
export function contain(
  bounds: WarWindowBounds,
  area: WarWindowSize,
  limits: WarWindowLimits,
  visible = Number.POSITIVE_INFINITY,
): WarWindowBounds {
  const width = clamp(
    bounds.width,
    limits.minWidth,
    Math.max(limits.minWidth, Math.min(limits.maxWidth, area.width)),
  );
  const height = clamp(
    bounds.height,
    limits.minHeight,
    Math.max(limits.minHeight, Math.min(limits.maxHeight, area.height)),
  );
  const keepX = Math.min(visible, width);
  const keepY = Math.min(visible, height);
  return {
    x: Math.round(
      clamp(bounds.x, keepX - width, Math.max(0, area.width - keepX)),
    ),
    // The title bar must never leave the top of the area.
    y: Math.round(clamp(bounds.y, 0, Math.max(0, area.height - keepY))),
    width: Math.round(width),
    height: Math.round(height),
  };
}

export function resizeBounds(
  start: WarWindowBounds,
  edge: WarWindowEdge,
  dx: number,
  dy: number,
  limits: WarWindowLimits,
  ratio = 0,
): WarWindowBounds {
  const west = edge.includes('w');
  const north = edge.includes('n');
  let width = start.width + (edge.includes('e') ? dx : west ? -dx : 0);
  let height = start.height + (edge.includes('s') ? dy : north ? -dy : 0);
  width = clamp(width, limits.minWidth, limits.maxWidth);
  height = clamp(height, limits.minHeight, limits.maxHeight);
  if (ratio > 0) {
    if (edge === 'n' || edge === 's') width = height * ratio;
    else height = width / ratio;
  }
  return {
    x: Math.round(west ? start.x + start.width - width : start.x),
    y: Math.round(north ? start.y + start.height - height : start.y),
    width: Math.round(width),
    height: Math.round(height),
  };
}

/** The zone under a pointer that is close to an edge of the area. */
export function zoneAt(
  px: number,
  py: number,
  area: WarWindowSize,
  distance: number,
  zones: readonly WarWindowZone[],
): WarWindowZone | null {
  const left = px <= distance;
  const right = px >= area.width - distance;
  const top = py <= distance;
  const bottom = py >= area.height - distance;
  let zone: WarWindowZone | null = null;
  if (top && left) zone = 'top-left';
  else if (top && right) zone = 'top-right';
  else if (bottom && left) zone = 'bottom-left';
  else if (bottom && right) zone = 'bottom-right';
  else if (left) zone = 'left';
  else if (right) zone = 'right';
  else if (top) zone = 'top';
  return zone && zones.includes(zone) ? zone : null;
}

export function zoneBounds(
  zone: WarWindowZone,
  area: WarWindowSize,
): WarWindowBounds {
  const width = zone === 'top' ? area.width : Math.floor(area.width / 2);
  const height = zone.includes('-') ? Math.floor(area.height / 2) : area.height;
  return {
    x: zone.endsWith('right') ? area.width - width : 0,
    y: zone.startsWith('bottom') ? area.height - height : 0,
    width,
    height,
  };
}

export interface WarWindowGuide {
  axis: 'x' | 'y';
  at: number;
}

/** Aligns a moving box to a grid and to the edges of other boxes. */
export function snapMove(
  bounds: WarWindowBounds,
  others: readonly WarWindowBounds[],
  grid: number,
  distance: number,
): { bounds: WarWindowBounds; guides: WarWindowGuide[] } {
  const next = { ...bounds };
  if (grid > 0) {
    next.x = Math.round(next.x / grid) * grid;
    next.y = Math.round(next.y / grid) * grid;
  }
  const guides: WarWindowGuide[] = [];
  for (const axis of ['x', 'y'] as const) {
    const size = axis === 'x' ? 'width' : 'height';
    let best = distance + 1;
    let at = 0;
    let value = next[axis];
    for (const other of others) {
      for (const line of [other[axis], other[axis] + other[size]]) {
        for (const offset of [0, bounds[size]]) {
          const gap = Math.abs(bounds[axis] + offset - line);
          if (gap < best) {
            best = gap;
            at = line;
            value = line - offset;
          }
        }
      }
    }
    if (best <= distance) {
      next[axis] = value;
      guides.push({ axis, at });
    }
  }
  return { bounds: next, guides };
}

export function tileBounds(
  count: number,
  area: WarWindowSize,
): WarWindowBounds[] {
  if (count < 1) return [];
  const columns = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, index) => {
    const row = Math.floor(index / columns);
    // The last row stretches so no cell is left empty.
    const inRow = row === rows - 1 ? count - columns * row : columns;
    const width = Math.floor(area.width / inRow);
    const height = Math.floor(area.height / rows);
    return {
      x: (index - columns * row) * width,
      y: row * height,
      width,
      height,
    };
  });
}

export function cascadeBounds(
  count: number,
  area: WarWindowSize,
  step = 32,
): WarWindowBounds[] {
  const width = Math.round(area.width * 0.6);
  const height = Math.round(area.height * 0.6);
  const room = Math.max(
    1,
    Math.floor(Math.min(area.width - width, area.height - height) / step) + 1,
  );
  return Array.from({ length: count }, (_, index) => ({
    x: (index % room) * step,
    y: (index % room) * step,
    width,
    height,
  }));
}
