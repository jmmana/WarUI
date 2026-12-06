/** Pure diff for import commit modes (append, replace, upsert). No grid state is touched here. */

export type ImportCommitMode = 'append' | 'replace' | 'upsert';
/**
 * How keys are compared. `'string'` (default) compares `String(value)`, so
 * `'001'` and `1` differ but `1` and `'1'` match. `'number'` compares numeric
 * values, so `'001'` matches `1` (non-numeric keys fall back to the string).
 * `'strict'` compares type and value (dates by time).
 */
export type ImportKeyMatch =
  'strict' | 'string' | 'number' | ((value: unknown) => unknown);

export interface ImportCommitOptions {
  readonly mode: ImportCommitMode;
  /** Column field used to match rows. Required for `upsert`; optional for `replace`. */
  readonly keyField?: string;
  /** Limits which fields an upsert (or keyed replace) writes onto a matched row. */
  readonly upsertFields?: readonly string[];
  readonly keyMatch?: ImportKeyMatch;
}

export interface ImportCommitCounts {
  readonly inserted: number;
  readonly updated: number;
  readonly unchanged: number;
  readonly deleted: number;
}
export interface ImportCommitSummary extends ImportCommitCounts {
  readonly mode: ImportCommitMode;
  readonly insertedIds: readonly string[];
  readonly updatedIds: readonly string[];
  readonly deletedIds: readonly string[];
  /** Inserted, updated and deleted ids, in that order. */
  readonly changedRowIds: readonly string[];
}

export type ImportCommitErrorCode =
  'missing-key-field' | 'duplicate-keys' | 'missing-keys' | 'invalid-mode';

export class ImportCommitError extends Error {
  constructor(
    readonly code: ImportCommitErrorCode,
    message: string,
    readonly keys: readonly string[] = [],
  ) {
    super(message);
    this.name = 'ImportCommitError';
  }
}

export interface ImportCommitPlan<TRow extends object> {
  readonly counts: ImportCommitCounts & { readonly mode: ImportCommitMode };
  /** Existing ids that are updated, deleted or unchanged. */
  readonly updated: readonly {
    readonly id: string;
    readonly before: TRow;
    readonly after: TRow;
  }[];
  readonly unchangedIds: readonly string[];
  readonly deleted: readonly { readonly id: string; readonly row: TRow }[];
  readonly inserted: readonly TRow[];
  /** Rows after the commit, in order. */
  readonly nextRows: readonly TRow[];
}

const same = (a: unknown, b: unknown) =>
  a instanceof Date && b instanceof Date
    ? a.getTime() === b.getTime()
    : Object.is(a, b);

const keyText = (value: unknown): string =>
  value === undefined || value === null
    ? ''
    : typeof value === 'string'
      ? value
      : value instanceof Date
        ? String(value.getTime())
        : typeof value === 'bigint'
          ? value.toString()
          : (JSON.stringify(value) ?? '');

export function normalizeImportKey(
  value: unknown,
  match: ImportKeyMatch = 'string',
): unknown {
  if (typeof match === 'function') return match(value);
  if (match === 'strict')
    return value instanceof Date
      ? `date:${value.getTime()}`
      : `${typeof value}:${String(value)}`;
  if (match === 'number') {
    const text = keyText(value).trim();
    const n = text === '' ? Number.NaN : Number(text);
    return Number.isFinite(n) ? `n:${n}` : `s:${text}`;
  }
  return keyText(value);
}

const isBlank = (value: unknown) =>
  value === undefined || value === null || value === '';

export function planImportCommit<TRow extends object>(
  current: readonly { readonly id: string; readonly row: TRow }[],
  incoming: readonly TRow[],
  options: ImportCommitOptions,
): ImportCommitPlan<TRow> {
  const { mode, keyField } = options;
  if (mode !== 'append' && mode !== 'replace' && mode !== 'upsert')
    throw new ImportCommitError(
      'invalid-mode',
      `Unknown import mode "${String(mode)}".`,
    );
  if (mode === 'upsert' && !keyField)
    throw new ImportCommitError(
      'missing-key-field',
      'Upsert requires keyField.',
    );
  const keyed = keyField !== undefined && keyField !== '' && mode !== 'append';
  const read = (row: TRow) =>
    (row as Record<string, unknown>)[keyField as string];
  const norm = (row: TRow) => normalizeImportKey(read(row), options.keyMatch);

  if (!keyed) {
    const rows = incoming.map((row) => ({ ...row }));
    const deleted =
      mode === 'replace' ? current.map(({ id, row }) => ({ id, row })) : [];
    return {
      counts: {
        mode,
        inserted: rows.length,
        updated: 0,
        unchanged: 0,
        deleted: deleted.length,
      },
      updated: [],
      unchangedIds: [],
      deleted,
      inserted: rows,
      nextRows:
        mode === 'replace' ? rows : [...current.map((c) => c.row), ...rows],
    };
  }

  const seen = new Map<unknown, number>();
  const duplicates = new Set<string>();
  let blanks = 0;
  for (const row of incoming) {
    if (isBlank(read(row))) {
      blanks++;
      continue;
    }
    const key = norm(row);
    if (seen.has(key)) duplicates.add(String(read(row)));
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  if (duplicates.size)
    throw new ImportCommitError(
      'duplicate-keys',
      `The file has duplicate values in "${keyField}": ${[...duplicates].join(', ')}.`,
      [...duplicates],
    );
  if (blanks)
    throw new ImportCommitError(
      'missing-keys',
      `${blanks} row${blanks === 1 ? ' has' : 's have'} no value in "${keyField}".`,
    );

  const byKey = new Map<unknown, { id: string; row: TRow }>();
  for (const entry of current)
    if (!isBlank(read(entry.row)) && !byKey.has(norm(entry.row)))
      byKey.set(norm(entry.row), entry);
  const fields = options.upsertFields
    ? new Set(options.upsertFields)
    : undefined;
  const updatedById = new Map<string, TRow>();
  const updated: { id: string; before: TRow; after: TRow }[] = [];
  const unchangedIds: string[] = [];
  const inserted: TRow[] = [];
  const matched = new Set<string>();
  for (const row of incoming) {
    const hit = byKey.get(norm(row));
    if (!hit) {
      inserted.push({ ...row });
      continue;
    }
    matched.add(hit.id);
    const patch = Object.entries(row).filter(
      ([field]) => !fields || fields.has(field),
    );
    const changed = patch.some(
      ([field, value]) =>
        !same((hit.row as Record<string, unknown>)[field], value),
    );
    if (!changed) {
      unchangedIds.push(hit.id);
      continue;
    }
    const after = { ...hit.row, ...Object.fromEntries(patch) } as TRow;
    updated.push({ id: hit.id, before: hit.row, after });
    updatedById.set(hit.id, after);
  }
  const deleted =
    mode === 'replace'
      ? current
          .filter(({ id }) => !matched.has(id))
          .map(({ id, row }) => ({ id, row }))
      : [];
  const gone = new Set(deleted.map((d) => d.id));
  const kept = current
    .filter(({ id }) => !gone.has(id))
    .map(({ id, row }) => updatedById.get(id) ?? row);
  return {
    counts: {
      mode,
      inserted: inserted.length,
      updated: updated.length,
      unchanged: unchangedIds.length,
      deleted: deleted.length,
    },
    updated,
    unchangedIds,
    deleted,
    inserted,
    nextRows: [...kept, ...inserted],
  };
}

/** Payload of the `importCommitted` event. */
export interface ImportCommittedEvent extends ImportCommitSummary {
  /** True when rows were handed to `onBatchChange` instead of mutated locally. */
  readonly remote: boolean;
}
export interface ImportBatchChange<TRow extends object> {
  readonly mode: ImportCommitMode;
  readonly inserted: readonly TRow[];
  readonly updated: readonly {
    readonly id: string;
    readonly before: TRow;
    readonly after: TRow;
  }[];
  readonly deleted: readonly { readonly id: string; readonly row: TRow }[];
}
export interface ImportUndoState {
  readonly available: boolean;
  readonly reason?: string;
}

export interface ImportCommitContext<TRow extends object> {
  rows(): readonly { readonly id: string; readonly row: TRow }[];
  selection(): readonly string[];
  setRows(rows: readonly TRow[]): void;
  setSelection(ids: readonly string[]): void;
  /** Runs `work` as one batch (one history entry when history is on). */
  batch(work: () => void): void;
  /** Records the history command; returns false without history. */
  record(payload: unknown): boolean;
  isRemote(): boolean;
  onBatchChange?: ((request: ImportBatchChange<TRow>) => void) | undefined;
  emit(event: ImportCommittedEvent): void;
}

interface Committed<TRow extends object> {
  readonly beforeIds: readonly string[];
  readonly beforeRows: readonly TRow[];
  readonly beforeSelection: readonly string[];
  readonly afterRows: readonly TRow[];
  /** Touched ids with the copy of the row as the import left it. */
  readonly touched: ReadonlyMap<string, object>;
  readonly deletedIds: readonly string[];
  readonly restore: ReadonlyMap<string, TRow>;
  undone: boolean;
}

const shallowEqual = (a: object, b: object) => {
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(x), ...Object.keys(y)]);
  for (const key of keys) if (!same(x[key], y[key])) return false;
  return true;
};

export function createImportCommit<TRow extends object>(
  ctx: ImportCommitContext<TRow>,
) {
  let last: Committed<TRow> | undefined;

  const summarize = (
    plan: ImportCommitPlan<TRow>,
    insertedIds: readonly string[],
  ): ImportCommitSummary => {
    const updatedIds = plan.updated.map((u) => u.id);
    const deletedIds = plan.deleted.map((d) => d.id);
    const { mode, ...counts } = plan.counts;
    return {
      mode,
      ...counts,
      insertedIds,
      updatedIds,
      deletedIds,
      changedRowIds: [...insertedIds, ...updatedIds, ...deletedIds],
    };
  };

  const undoState = (): ImportUndoState => {
    if (!last)
      return { available: false, reason: 'There is no import to undo.' };
    if (last.undone)
      return {
        available: false,
        reason: 'The last import was already undone.',
      };
    const current = new Map(ctx.rows().map((entry) => [entry.id, entry.row]));
    for (const [id, stored] of last.touched) {
      const row = current.get(id);
      if (!row)
        return {
          available: false,
          reason: `Row "${id}" was removed after the import, so it cannot be undone.`,
        };
      if (!shallowEqual(row, stored))
        return {
          available: false,
          reason: `Row "${id}" was edited after the import, so it cannot be undone.`,
        };
    }
    for (const id of last.deletedIds)
      if (!last.touched.has(id) && current.has(id))
        return {
          available: false,
          reason: `Row "${id}" was added again after the import, so it cannot be undone.`,
        };
    return { available: true };
  };

  const restore = (): boolean => {
    if (!undoState().available || !last) return false;
    const state = last;
    const current = ctx.rows();
    const currentById = new Map(current.map((entry) => [entry.id, entry.row]));
    const known = new Set(state.beforeIds);
    const next: TRow[] = [];
    state.beforeIds.forEach((id, i) => {
      const restored = state.restore.get(id);
      if (restored) next.push(restored);
      else {
        const row = currentById.get(id);
        if (row) next.push(row);
        else if (!state.touched.has(id)) return;
        else next.push(state.beforeRows[i] as TRow);
      }
    });
    const inserted = new Set(
      [...state.touched.keys()].filter((id) => !state.restore.has(id)),
    );
    for (const { id, row } of current)
      if (!known.has(id) && !inserted.has(id)) next.push(row);
    ctx.setRows(next);
    ctx.setSelection(state.beforeSelection);
    state.undone = true;
    return true;
  };

  const reapply = (): boolean => {
    if (!last || !last.undone) return false;
    ctx.setRows(last.afterRows);
    last.undone = false;
    return true;
  };

  return {
    preview(
      rows: readonly TRow[],
      options: ImportCommitOptions,
    ): ImportCommitSummary {
      const plan = planImportCommit(ctx.rows(), rows, options);
      return summarize(
        plan,
        plan.inserted.map((_row, i) => `new:${i}`),
      );
    },
    commit(
      rows: readonly TRow[],
      options: ImportCommitOptions,
    ): ImportCommitSummary {
      const before = ctx.rows();
      const plan = planImportCommit(before, rows, options);
      if (ctx.isRemote()) {
        const summary = summarize(plan, []);
        ctx.onBatchChange?.({
          mode: options.mode,
          inserted: plan.inserted,
          updated: plan.updated,
          deleted: plan.deleted,
        });
        ctx.emit({ ...summary, remote: true });
        return summary;
      }
      const beforeSelection = [...ctx.selection()];
      let insertedIds: string[] = [];
      const touched = new Map<string, object>();
      const restoreRows = new Map<string, TRow>();
      ctx.batch(() => {
        ctx.setRows(plan.nextRows);
        ctx.record({ kind: 'import' });
      });
      const after = ctx.rows();
      insertedIds = after
        .slice(plan.nextRows.length - plan.inserted.length)
        .map((e) => e.id);
      const byId = new Map(after.map((e) => [e.id, e.row]));
      for (const u of plan.updated) {
        const row = byId.get(u.id);
        if (row) touched.set(u.id, { ...row });
        restoreRows.set(u.id, u.before);
      }
      for (const d of plan.deleted) restoreRows.set(d.id, d.row);
      for (const id of insertedIds) {
        const row = byId.get(id);
        if (row) touched.set(id, { ...row });
      }
      last = {
        beforeIds: before.map((e) => e.id),
        beforeRows: before.map((e) => e.row),
        beforeSelection,
        afterRows: plan.nextRows,
        touched,
        deletedIds: plan.deleted.map((d) => d.id),
        restore: restoreRows,
        undone: false,
      };
      const summary = summarize(plan, insertedIds);
      ctx.emit({ ...summary, remote: false });
      return summary;
    },
    undo: restore,
    redo: reapply,
    undoState,
  };
}
