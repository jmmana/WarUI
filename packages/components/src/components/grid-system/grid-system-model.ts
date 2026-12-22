export type WarGridSystemBreakpoints = Record<string, number>;

export const defaultBreakpoints: WarGridSystemBreakpoints = {
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

/** Name of the widest breakpoint that fits, or "base" for a narrow grid. @exception default-path */
export function breakpointFor(
  width: number,
  breakpoints: WarGridSystemBreakpoints,
): string {
  let name = 'base';
  let at = -1;
  for (const [key, min] of Object.entries(breakpoints))
    if (width >= min && min > at) {
      name = key;
      at = min;
    }
  return name;
}

/**
 * Reads a responsive value such as `12 md:6 lg:4`. The plain value is the
 * base; a breakpoint inherits from the next smaller one that is declared.
  * @exception sync-public-contract
 */
export function responsive(
  value: string | undefined,
  current: string,
  breakpoints: WarGridSystemBreakpoints,
): string | undefined {
  if (value === undefined || value === '') return undefined;
  const parts = value.trim().split(/\s+/);
  const byName = new Map<string, string>();
  for (const part of parts) {
    const at = part.indexOf(':');
    byName.set(
      at < 0 ? 'base' : part.slice(0, at),
      at < 0 ? part : part.slice(at + 1),
    );
  }
  const order = [
    'base',
    ...Object.entries(breakpoints)
      .sort((a, b) => a[1] - b[1])
      .map(([name]) => name),
  ];
  const limit = order.indexOf(current);
  let result: string | undefined;
  for (let i = 0; i <= (limit < 0 ? 0 : limit); i++)
    if (byName.has(order[i]!)) result = byName.get(order[i]!);
  return result;
}

/** Columns for a width: explicit per breakpoint, else the default. @exception default-path */
export function columnsFor(
  current: string,
  fallback: number,
  perBreakpoint: Record<string, number> | null,
  breakpoints: WarGridSystemBreakpoints,
): number {
  if (!perBreakpoint) return fallback;
  const text = Object.entries(perBreakpoint)
    .map(([name, count]) => `${name}:${count}`)
    .join(' ');
  const found = responsive(text, current, breakpoints);
  return found === undefined ? fallback : Number(found) || fallback;
}

export interface WarGridSystemCellSpec {
  span: number;
  rowSpan: number;
  start?: number;
  end?: number;
  offset: number;
  area?: string;
  order?: number;
}

/** CSS placement of a cell inside a grid with `columns` columns. @exception sync-public-contract */
export function placement(
  spec: WarGridSystemCellSpec,
  columns: number,
): { column: string; row: string; area: string; order: string } {
  const span = Math.min(columns, Math.max(1, Math.round(spec.span)));
  let column = `span ${span}`;
  if (spec.start !== undefined && spec.end !== undefined)
    column = `${spec.start} / ${spec.end}`;
  else if (spec.start !== undefined) column = `${spec.start} / span ${span}`;
  else if (spec.end !== undefined) column = `span ${span} / ${spec.end}`;
  else if (spec.offset > 0)
    column = `${Math.min(columns, spec.offset + 1)} / span ${Math.max(1, Math.min(span, columns - spec.offset))}`;
  return {
    column,
    row: spec.rowSpan > 1 ? `span ${Math.round(spec.rowSpan)}` : '',
    area: spec.area ?? '',
    order: spec.order === undefined ? '' : String(spec.order),
  };
}
