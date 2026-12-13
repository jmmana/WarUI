export type GridGroupRollup = 'full' | 'leaves' | 'total';

export interface GridRollupRow {
  readonly kind: 'group' | 'leaf' | 'total';
  readonly label: string;
  readonly level: number;
}

/** Rows shown for each rollup mode: full = groups + leaves + total, leaves = leaves + total, total = grand total only. */
export function gridRollupRows(
  rows: readonly GridRollupRow[],
  mode: GridGroupRollup,
): GridRollupRow[] {
  if (mode === 'full') return [...rows];
  if (mode === 'leaves') return rows.filter((r) => r.kind !== 'group');
  return rows.filter((r) => r.kind === 'total');
}

export interface GridRollupState {
  readonly mode: GridGroupRollup;
  readonly expanded: readonly string[];
  readonly sort: string;
  readonly filter: string;
}

/** Switching modes changes only the mode; filters, sorts and expansion state are kept. */
export function gridSwitchRollup(
  state: GridRollupState,
  mode: GridGroupRollup,
): GridRollupState {
  return { ...state, mode };
}
