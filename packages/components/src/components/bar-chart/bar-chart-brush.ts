/** Range selection by dragging over the plot. */
export interface WarBarChartBrush {
  enabled?: boolean;
  /** Screen axis the brush covers: `x`, `y` or both. Default `x`. */
  mode?: 'x' | 'y' | 'xy';
  /** Report `brush` and update the selection while dragging. Default false. */
  live?: boolean;
  /** Drags shorter than this are clicks. Default 4. */
  minDragPx?: number;
}

export interface BrushRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface BrushRange extends BrushRect {
  /** First and last category the rectangle touches. */
  categories: [number, number] | undefined;
}

/** Rectangle of a drag, limited to the plot and to the brush mode. */
export function brushRect(
  from: { x: number; y: number },
  to: { x: number; y: number },
  plot: { x: number; y: number; width: number; height: number },
  mode: WarBarChartBrush['mode'] = 'x',
): BrushRect {
  const clampX = (v: number) =>
    Math.min(plot.x + plot.width, Math.max(plot.x, v));
  const clampY = (v: number) =>
    Math.min(plot.y + plot.height, Math.max(plot.y, v));
  const x = [clampX(from.x), clampX(to.x)].sort((a, b) => a - b) as [
    number,
    number,
  ];
  const y = [clampY(from.y), clampY(to.y)].sort((a, b) => a - b) as [
    number,
    number,
  ];
  return {
    x0: mode === 'y' ? plot.x : x[0],
    x1: mode === 'y' ? plot.x + plot.width : x[1],
    y0: mode === 'x' ? plot.y : y[0],
    y1: mode === 'x' ? plot.y + plot.height : y[1],
  };
}

export const dragLength = (
  from: { x: number; y: number },
  to: { x: number; y: number },
  mode: WarBarChartBrush['mode'] = 'x',
): number =>
  mode === 'x'
    ? Math.abs(to.x - from.x)
    : mode === 'y'
      ? Math.abs(to.y - from.y)
      : Math.hypot(to.x - from.x, to.y - from.y);

/** Shapes the rectangle touches. */
export function brushed<
  T extends {
    x: number;
    y: number;
    width: number;
    height: number;
    category: number;
  },
>(shapes: readonly T[], rect: BrushRect): { shapes: T[]; range: BrushRange } {
  const hit = shapes.filter(
    (s) =>
      s.x <= rect.x1 &&
      s.x + s.width >= rect.x0 &&
      s.y <= rect.y1 &&
      s.y + s.height >= rect.y0,
  );
  const cats = hit.map((s) => s.category);
  return {
    shapes: hit,
    range: {
      ...rect,
      categories: cats.length
        ? [Math.min(...cats), Math.max(...cats)]
        : undefined,
    },
  };
}
