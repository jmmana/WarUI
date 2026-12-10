export type BulkEditParse =
  | { readonly ok: true; readonly value: unknown }
  | { readonly ok: false; readonly error: string };

export interface BulkEditOptions {
  readonly rowIds: readonly string[];
  readonly columnIds: readonly string[];
  readonly raw: string;
  readonly getValue: (rowId: string, columnId: string) => unknown;
  readonly parse: (columnId: string, raw: string) => BulkEditParse;
  readonly isEditable?: (rowId: string, columnId: string) => boolean;
  /** all-or-nothing commits nothing when any eligible cell is invalid. Defaults to valid-only. */
  readonly policy?: 'valid-only' | 'all-or-nothing';
}

export interface BulkEditPlan {
  readonly changes: {
    rowId: string;
    columnId: string;
    oldValue: unknown;
    newValue: unknown;
  }[];
  readonly rejected: { rowId: string; columnId: string; reason: string }[];
  readonly skipped: { rowId: string; columnId: string }[];
  readonly committed: boolean;
}

export function planBulkEdit(options: BulkEditOptions): BulkEditPlan {
  const changes: BulkEditPlan['changes'] = [];
  const rejected: BulkEditPlan['rejected'] = [];
  const skipped: BulkEditPlan['skipped'] = [];
  for (const rowId of options.rowIds)
    for (const columnId of options.columnIds) {
      if (options.isEditable && !options.isEditable(rowId, columnId)) {
        skipped.push({ rowId, columnId });
        continue;
      }
      const parsed = options.parse(columnId, options.raw);
      if (!parsed.ok) {
        rejected.push({ rowId, columnId, reason: parsed.error });
        continue;
      }
      const oldValue = options.getValue(rowId, columnId);
      if (Object.is(oldValue, parsed.value)) continue;
      changes.push({ rowId, columnId, oldValue, newValue: parsed.value });
    }
  const abort = options.policy === 'all-or-nothing' && rejected.length > 0;
  return {
    changes: abort ? [] : changes,
    rejected,
    skipped,
    committed: !abort && changes.length > 0,
  };
}
