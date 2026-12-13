import type {
  WarDataListGridOptions,
  WarDataListLayoutName,
  WarDataListLayoutStrategy,
  WarDataListMasonryOptions,
  WarDataListResponsiveLayout,
} from './types.js';

const registry = new Map<string, WarDataListLayoutStrategy>();
export function registerLayout(
  name: string,
  strategy: WarDataListLayoutStrategy,
): void {
  if (name === 'list' || name === 'grid' || name === 'masonry')
    throw new Error(`Layout "${name}" is built in`);
  registry.set(name, strategy);
}
export function getLayoutStrategy(
  name: string,
): WarDataListLayoutStrategy | undefined {
  return registry.get(name);
}
export function unregisterLayout(name: string): void {
  registry.delete(name);
}

/** Resolves the column count for grid tiles. */
export function gridColumns(
  width: number,
  options: WarDataListGridOptions,
): number {
  if (options.columns && options.columns > 0)
    return Math.floor(options.columns);
  const gap = options.gap ?? 8;
  const min = options.minTileWidth ?? 160;
  if (width <= 0) return 1;
  return Math.max(1, Math.floor((width + gap) / (min + gap)));
}
export function masonryColumns(
  width: number,
  options: WarDataListMasonryOptions,
): number {
  return gridColumns(width, {
    columns: options.columns,
    gap: options.gap,
    minTileWidth: options.minColumnWidth ?? 160,
  });
}
/** Assigns items to columns; `shortest` balances by accumulated height. */
export function masonryPlace(
  heights: number[],
  columns: number,
  placement: 'shortest' | 'sequential' = 'shortest',
): number[][] {
  const result: number[][] = Array.from({ length: columns }, () => []);
  const totals = new Array<number>(columns).fill(0);
  heights.forEach((height, index) => {
    let column = index % columns;
    if (placement === 'shortest') column = totals.indexOf(Math.min(...totals));
    result[column]!.push(index);
    totals[column] = (totals[column] ?? 0) + (height || 1);
  });
  return result;
}
export function responsiveLayoutFor(
  width: number,
  config: WarDataListResponsiveLayout,
  fallback: WarDataListLayoutName,
): WarDataListLayoutName {
  let chosen = fallback;
  let best = -1;
  for (const point of config.breakpoints)
    if (width >= point.minWidth && point.minWidth > best) {
      best = point.minWidth;
      chosen = point.layout;
    }
  return chosen;
}
/** Computes the next focus index for a key press; undefined when not handled. */
export function navigateIndex(
  index: number,
  key: string,
  columns: number,
  count: number,
  wrap: boolean,
  rtl: boolean,
): number | undefined {
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  let next: number;
  if (key === 'Home') next = 0;
  else if (key === 'End') next = count - 1;
  else if (key === 'ArrowDown') next = index + columns;
  else if (key === 'ArrowUp') next = index - columns;
  else if (columns > 1 && key === forward) next = index + 1;
  else if (columns > 1 && key === back) next = index - 1;
  else return undefined;
  if (next < 0 || next >= count) {
    if (!wrap || key === 'Home' || key === 'End')
      return Math.max(0, Math.min(count - 1, next));
    return next < 0 ? count - 1 : 0;
  }
  return next;
}
