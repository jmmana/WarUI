export interface WarGridReproBundle {
  readonly schema: 'wargrid-repro/1';
  readonly options: Record<string, unknown>;
  readonly rows: readonly unknown[];
  readonly environment: Readonly<Record<string, string>>;
  readonly notes: string;
}

/** Exports a reproduction bundle capped at maxRows with the environment info. */
export function exportGridRepro(
  options: Record<string, unknown>,
  rows: readonly unknown[],
  environment: Record<string, string>,
  notes = '',
  maxRows = 100,
): WarGridReproBundle {
  return {
    schema: 'wargrid-repro/1',
    options,
    rows: rows.slice(0, maxRows),
    environment,
    notes,
  };
}

/** Validates an imported bundle. */
export function isGridReproBundle(value: unknown): value is WarGridReproBundle {
  const v = value as Partial<WarGridReproBundle> | null;
  return (
    !!v &&
    v.schema === 'wargrid-repro/1' &&
    Array.isArray(v.rows) &&
    typeof v.options === 'object'
  );
}
