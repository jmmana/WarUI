export const gridPartNames = [
  'header',
  'header-cell',
  'row',
  'row-selected',
  'cell',
  'cell-focused',
  'pinned-left',
  'pinned-right',
  'footer',
  'overlay',
] as const;
export type GridPartName = (typeof gridPartNames)[number];

export interface GridPartState {
  readonly selected?: boolean;
  readonly focused?: boolean;
  readonly pinned?: 'left' | 'right';
}

/** Part attribute value for a cell given its state; state parts toggle with state. */
export function gridCellParts(state: GridPartState): string {
  const parts: GridPartName[] = ['cell'];
  if (state.focused) parts.push('cell-focused');
  if (state.pinned === 'left') parts.push('pinned-left');
  if (state.pinned === 'right') parts.push('pinned-right');
  return parts.join(' ');
}

export function gridRowParts(selected: boolean): string {
  return selected ? 'row row-selected' : 'row';
}

/** exportparts attribute that forwards every grid part through a wrapper element. */
export function gridExportParts(prefix: string): string {
  return gridPartNames.map((p) => `${p}:${prefix}-${p}`).join(', ');
}

export const gridPartsStability =
  'Part names are stable across minor versions; removals require a major release.';
