/** Local usage counters of one field. */
export interface NumericStats {
  changes: number;
  commits: number;
  steps: number;
  pastes: number;
  undos: number;
  rejected: number;
}

export interface WarNumericChangeDetail {
  value: number | null;
  /** Exact decimal text when valueType is string or bigint. */
  exact?: string | null;
}
