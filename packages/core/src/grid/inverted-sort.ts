export type SortUiState = 'none' | 'asc' | 'desc';

export interface EffectiveSort {
  readonly ui: SortUiState;
  readonly effective: SortUiState;
  readonly inverted: boolean;
  /** Text for assistive technology, with the column label. */
  readonly description: string;
}

export function nextSortState(state: SortUiState): SortUiState {
  return state === 'none' ? 'asc' : state === 'asc' ? 'desc' : 'none';
}

/** `invert` turns the first UI step (asc) into the effective desc, for lower-is-better columns. */
export function getEffectiveSort(
  ui: SortUiState,
  invert = false,
  label = 'column',
): EffectiveSort {
  const effective: SortUiState =
    !invert || ui === 'none' ? ui : ui === 'asc' ? 'desc' : 'asc';
  return {
    ui,
    effective,
    inverted: invert && ui !== 'none',
    description:
      ui === 'none'
        ? `${label} is not sorted.`
        : invert
          ? `${label} sorted best first (${effective === 'asc' ? 'ascending' : 'descending'} values).`
          : `${label} sorted ${effective === 'asc' ? 'ascending' : 'descending'}.`,
  };
}
