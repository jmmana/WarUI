export interface GridCellValidation {
  readonly state: 'valid' | 'invalid';
  readonly message?: string;
  readonly describedBy?: string;
}

export type GridRowValidator = (
  row: Readonly<Record<string, unknown>>,
) => Promise<Record<string, string>> | Record<string, string>;

/** Validation runs in the host (.NET) via the supplied validator; the grid only renders the result. */
export async function gridValidateRow(
  row: Readonly<Record<string, unknown>>,
  validators: readonly GridRowValidator[],
): Promise<Record<string, GridCellValidation>> {
  const errors: Record<string, string> = {};
  for (const v of validators) Object.assign(errors, await v(row));
  const out: Record<string, GridCellValidation> = {};
  for (const k of Object.keys(row))
    out[k] = errors[k]
      ? { state: 'invalid', message: errors[k], describedBy: `err-${k}` }
      : { state: 'valid' };
  return out;
}

/** Row commit runs cross-field (IValidatableObject-style) rules and reports committed or rejected. */
export async function gridCommitRow(
  row: Readonly<Record<string, unknown>>,
  fieldRules: GridRowValidator,
  crossFieldRules: GridRowValidator,
  events: {
    onRowValidating: () => void;
    onRowCommitted: (row: Readonly<Record<string, unknown>>) => void;
  },
): Promise<{ committed: boolean; cells: Record<string, GridCellValidation> }> {
  events.onRowValidating();
  const cells = await gridValidateRow(row, [fieldRules, crossFieldRules]);
  const committed = Object.values(cells).every((c) => c.state === 'valid');
  if (committed) events.onRowCommitted(row);
  return { committed, cells };
}
