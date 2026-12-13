/** Three-valued all/any: nulls are ignored; empty input gives null. */
export function gridBooleanAggregate(
  values: readonly (boolean | null | undefined)[],
  fn: 'all' | 'any',
): boolean | null {
  const list = values.filter((v): v is boolean => typeof v === 'boolean');
  if (list.length === 0) return null;
  return fn === 'all' ? list.every(Boolean) : list.some(Boolean);
}

export interface GridBooleanAggState {
  trues: number;
  falses: number;
}

/** Incremental state so adds and removes do not rescan. */
export function gridBooleanAggUpdate(
  state: GridBooleanAggState,
  value: boolean | null | undefined,
  delta: 1 | -1,
): void {
  if (value === true) state.trues += delta;
  else if (value === false) state.falses += delta;
}

export function gridBooleanAggResult(
  state: GridBooleanAggState,
  fn: 'all' | 'any',
): boolean | null {
  if (state.trues + state.falses === 0) return null;
  return fn === 'all' ? state.falses === 0 : state.trues > 0;
}

/** Boolean renderer text for the result. */
export function gridBooleanAggDisplay(v: boolean | null): string {
  return v === null ? '' : v ? '✓' : '✗';
}
