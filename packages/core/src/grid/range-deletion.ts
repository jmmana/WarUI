export interface DeletionRange {
  readonly rowIds: readonly string[];
  readonly columnIds: readonly string[];
}

export interface DeletionOptions {
  readonly readOnlyColumns?: ReadonlySet<string> | readonly string[];
  readonly readOnlyRows?: ReadonlySet<string> | readonly string[];
  /** Columns that cannot be empty. Their cells are skipped. */
  readonly requiredColumns?: ReadonlySet<string> | readonly string[];
  /** Value a cleared cell gets per column. Defaults to null. */
  readonly emptyValue?: (columnId: string) => unknown;
}

export interface DeletionPlan {
  readonly changes: {
    readonly rowId: string;
    readonly columnId: string;
    readonly oldValue: unknown;
    readonly newValue: unknown;
  }[];
  readonly skipped: {
    readonly rowId: string;
    readonly columnId: string;
    readonly reason:
      'read-only-column' | 'read-only-row' | 'required' | 'already-empty';
  }[];
}

const asSet = (v: ReadonlySet<string> | readonly string[] | undefined) =>
  v instanceof Set ? v : new Set(v ?? []);

/**
 * Plans the clearing of a range as one atomic change set (one undo step). Read-only, required and
 * already empty cells are skipped and reported, never failed.
 */
export function planRangeDeletion(
  range: DeletionRange,
  getValue: (rowId: string, columnId: string) => unknown,
  options: DeletionOptions = {},
): DeletionPlan {
  const roColumns = asSet(options.readOnlyColumns);
  const roRows = asSet(options.readOnlyRows);
  const required = asSet(options.requiredColumns);
  const changes: DeletionPlan['changes'] = [];
  const skipped: DeletionPlan['skipped'] = [];
  for (const rowId of range.rowIds) {
    for (const columnId of range.columnIds) {
      const reason = roRows.has(rowId)
        ? 'read-only-row'
        : roColumns.has(columnId)
          ? 'read-only-column'
          : required.has(columnId)
            ? 'required'
            : undefined;
      if (reason) {
        skipped.push({ rowId, columnId, reason });
        continue;
      }
      const oldValue = getValue(rowId, columnId);
      const newValue = options.emptyValue ? options.emptyValue(columnId) : null;
      if (oldValue === newValue || oldValue === undefined || oldValue === '') {
        skipped.push({ rowId, columnId, reason: 'already-empty' });
        continue;
      }
      changes.push({ rowId, columnId, oldValue, newValue });
    }
  }
  return { changes, skipped };
}

/** The reverse of a plan, for undo. */
export function invertDeletion(plan: DeletionPlan): DeletionPlan['changes'] {
  return plan.changes.map((c) => ({
    rowId: c.rowId,
    columnId: c.columnId,
    oldValue: c.newValue,
    newValue: c.oldValue,
  }));
}
