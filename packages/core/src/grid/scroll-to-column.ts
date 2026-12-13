import { GridScrollError, type GridScrollAlign } from './scroll-to-row.js';

export interface GridScrollColumn {
  readonly id: string;
  readonly left: number;
  readonly width: number;
  readonly hidden?: boolean;
}

/** Target scrollLeft for a center-pane column. Pinned panes are excluded; RTL mirrors logical start/end. */
export function gridScrollLeftForColumn(
  col: GridScrollColumn,
  o: {
    scrollLeft: number;
    centerWidth: number;
    align?: GridScrollAlign;
    rtl?: boolean;
  },
): number {
  if (col.hidden)
    throw new GridScrollError('hidden-column', `column ${col.id} is hidden`);
  const align = o.align ?? 'auto';
  const startEdge = col.left;
  const endEdge = col.left + col.width - o.centerWidth;
  const wide = col.width > o.centerWidth;
  const fix = (v: number) => Math.max(0, v);
  if (align === 'start' || wide) return fix(startEdge);
  if (align === 'end') return fix(endEdge);
  if (align === 'center')
    return fix(col.left - (o.centerWidth - col.width) / 2);
  if (col.left < o.scrollLeft) return fix(startEdge);
  if (col.left + col.width > o.scrollLeft + o.centerWidth) return fix(endEdge);
  return o.scrollLeft;
}
