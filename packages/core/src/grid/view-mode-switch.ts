export type GridViewMode = 'grid' | 'bar' | 'line' | 'pie';

export interface GridViewState {
  readonly grouping: readonly string[];
  readonly pivot: boolean;
  readonly filters: Readonly<Record<string, string>>;
  readonly viewMode: GridViewMode;
}

/** Switching views keeps grouping, pivot and filters; a chart that cannot show the config gives a clear message. */
export function gridSwitchViewMode(
  state: GridViewState,
  mode: GridViewMode,
  columns: readonly { field: string; numeric: boolean }[],
): { state: GridViewState; message?: string } {
  if (mode !== 'grid' && !columns.some((c) => c.numeric))
    return {
      state,
      message:
        'This configuration has no numeric column to chart; staying in grid view',
    };
  if (mode === 'pie' && state.grouping.length > 1)
    return {
      state,
      message:
        'Pie charts support a single grouping level; staying in the current view',
    };
  return { state: { ...state, viewMode: mode } };
}

/** The selected view is saved in state. */
export function gridSerializeViewState(state: GridViewState): string {
  return JSON.stringify(state);
}

export function gridRestoreViewState(json: string): GridViewState {
  return JSON.parse(json) as GridViewState;
}
