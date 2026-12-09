/** Headless editing: parsers, triggers, navigation and an edit store over plain rows. */
export type EditTrigger =
  'typing' | 'enter' | 'f2' | 'doubleClick' | 'singleClick';

export type EditParse =
  | { readonly ok: true; readonly value: unknown }
  | { readonly ok: false; readonly error: string };

const done = (value: unknown): EditParse => ({ ok: true, value });
const fail = (error: string): EditParse => ({ ok: false, error });

export function matchesEditTrigger(
  event: {
    readonly type: string;
    readonly key?: string;
    readonly ctrlKey?: boolean;
    readonly metaKey?: boolean;
    readonly altKey?: boolean;
  },
  triggers: readonly EditTrigger[],
): boolean {
  if (event.type === 'click') return triggers.includes('singleClick');
  if (event.type === 'dblclick') return triggers.includes('doubleClick');
  if (
    event.type !== 'keydown' ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  )
    return false;
  if (event.key === 'Enter') return triggers.includes('enter');
  if (event.key === 'F2') return triggers.includes('f2');
  return (
    event.key?.length === 1 && event.key !== ' ' && triggers.includes('typing')
  );
}

/** Next cell after a commit. Returns undefined past the last cell. */
export function nextEditCell(
  from: { readonly row: number; readonly col: number },
  key: 'Tab' | 'Enter',
  settings: {
    readonly rows: number;
    readonly cols: number;
    readonly backwards?: boolean;
    readonly enter?: 'down' | 'right' | 'none';
    readonly isEditable?: (row: number, col: number) => boolean;
  },
): { row: number; col: number } | undefined {
  const {
    rows,
    cols,
    backwards,
    enter = 'down',
    isEditable = () => true,
  } = settings;
  const step = backwards ? -1 : 1;
  if (key === 'Enter' && enter === 'none') return { ...from };
  if (key === 'Enter' && enter === 'down') {
    const row = from.row + step;
    return row >= 0 && row < rows ? { row, col: from.col } : undefined;
  }
  for (
    let i = from.row * cols + from.col + step;
    i >= 0 && i < rows * cols;
    i += step
  ) {
    const cell = { row: Math.floor(i / cols), col: i % cols };
    if (isEditable(cell.row, cell.col)) return cell;
  }
  return undefined;
}

export function parseTextEdit(
  text: string,
  options: { maxLength?: number; trim?: boolean; uppercase?: boolean } = {},
): string {
  let next = options.trim ? text.trim() : text;
  if (options.maxLength !== undefined) next = next.slice(0, options.maxLength);
  return options.uppercase ? next.toUpperCase() : next;
}

export function currencyMinorDigits(currency: string): number {
  return (
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency,
    }).resolvedOptions().maximumFractionDigits ?? 2
  );
}

export function parseCurrencyEdit(
  text: string,
  currency: string,
  options: { minorUnits?: boolean } = {},
): EditParse {
  const clean = text.replace(/[^\d.-]/g, '');
  const amount = Number(clean);
  if (!clean || !Number.isFinite(amount)) return fail('Enter an amount');
  const factor = 10 ** currencyMinorDigits(currency);
  const minor = Math.round(amount * factor);
  return done(options.minorUnits ? minor : minor / factor);
}

/** Accepts `21:30`, `930p`, `9 am` and returns `HH:mm`. */
export function parseTimeEdit(text: string, minuteStep = 1): EditParse {
  const match = /^\s*(\d{1,2}?)[:h.]?(\d{2})?\s*([ap])?\.?m?\.?\s*$/i.exec(
    text,
  );
  if (!match) return fail('Use a time such as 21:30 or 930p');
  let hour = Number(match[1]);
  let minute = Number(match[2] ?? 0);
  const half = match[3]?.toLowerCase();
  if (half) hour = (hour % 12) + (half === 'p' ? 12 : 0);
  if (hour > 23 || minute > 59) return fail('Time out of range');
  minute = Math.min(59, Math.round(minute / minuteStep) * minuteStep);
  return done(
    `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  );
}

export function parseDateRangeEdit(
  text: string,
  limits: { minDays?: number; maxDays?: number } = {},
): EditParse {
  const dates = text.match(/\d{4}-\d{2}-\d{2}/g);
  if (dates?.length !== 2) return fail('Type two dates as YYYY-MM-DD');
  const [start, end] = dates as [string, string];
  const days = (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1;
  if (!Number.isFinite(days) || days < 1)
    return fail('The end is before the start');
  if (days < (limits.minDays ?? 1))
    return fail(`Pick at least ${limits.minDays} days`);
  if (limits.maxDays !== undefined && days > limits.maxDays)
    return fail(`Pick at most ${limits.maxDays} days`);
  return done({ start, end });
}

/** `9` digit, `a` letter, `*` either; anything else is a literal. */
export function applyEditMask(
  input: string,
  mask: string,
): { masked: string; raw: string; complete: boolean } {
  const tests: Record<string, RegExp> = {
    '9': /\d/,
    a: /[a-z]/i,
    '*': /[a-z\d]/i,
  };
  let masked = '';
  let raw = '';
  let at = 0;
  let slot = 0;
  for (; slot < mask.length; slot++) {
    const test = tests[mask[slot] as string];
    if (!test) {
      if (at >= input.length) break;
      masked += mask[slot];
      if (input[at] === mask[slot]) at++;
      continue;
    }
    while (at < input.length && !test.test(input[at] as string)) at++;
    if (at >= input.length) break;
    masked += input[at];
    raw += input[at++];
  }
  return { masked, raw, complete: slot === mask.length };
}

const UNIT_MINUTES = {
  calendar: { w: 10080, d: 1440, h: 60, m: 1 },
  working: { w: 2400, d: 480, h: 60, m: 1 },
};

export function parseDurationEdit(
  text: string,
  options: { mode?: 'calendar' | 'working'; storeUnit?: 'm' | 'h' | 'd' } = {},
): EditParse {
  const units = UNIT_MINUTES[options.mode ?? 'calendar'];
  if (!/^\s*(\d+(\.\d+)?\s*[wdhm]\s*)+$/i.test(text))
    return fail('Use units such as 1d 4h 30m');
  let minutes = 0;
  for (const [, amount, unit] of text.matchAll(/(\d+(?:\.\d+)?)\s*([wdhm])/gi))
    minutes +=
      Number(amount) *
      units[(unit as string).toLowerCase() as keyof typeof units];
  return done(
    Math.round((minutes / units[options.storeUnit ?? 'm']) * 100) / 100,
  );
}

export function stepEditValue(
  value: number,
  delta: number,
  range: { min?: number; max?: number; step?: number } = {},
): number {
  const { min = -Infinity, max = Infinity, step = 1 } = range;
  const base = Number.isFinite(min) ? min : 0;
  const snapped =
    base + Math.round((value + delta * step - base) / step) * step;
  return Math.min(max, Math.max(min, Number(snapped.toFixed(10))));
}

export function formatColorEdit(
  text: string,
  format: 'hex' | 'rgb' = 'hex',
  palette?: readonly string[],
): EditParse {
  const match = /^#?([\da-f]{6})$/i.exec(text.trim());
  if (!match) return fail('Use a six digit hex colour');
  const hex = `#${(match[1] as string).toLowerCase()}`;
  if (palette && !palette.includes(hex))
    return fail('Pick a colour from the palette');
  if (format === 'hex') return done(hex);
  const n = parseInt(hex.slice(1), 16);
  return done(`rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`);
}

export function resolveEditorType(
  value: unknown,
): 'checkbox' | 'date' | 'number' | 'text' {
  if (typeof value === 'boolean') return 'checkbox';
  if (typeof value === 'number') return 'number';
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? 'date'
    : 'text';
}

export function editOptionsFromValues<TRow>(
  rows: readonly TRow[],
  field: keyof TRow,
): { value: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = String(row[field] ?? '');
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([value, count]) => ({ value, count }));
}

/** Debounced lookup that cancels the previous request. */
export function createSuggestionLoader<T>(
  fetchSuggestions: (
    query: string,
    signal: AbortSignal,
  ) => Promise<readonly T[]>,
  options: {
    debounceMs?: number;
    minChars?: number;
    onState: (state: {
      status: 'idle' | 'loading' | 'done' | 'error';
      items: readonly T[];
    }) => void;
  },
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;
  const cancel = () => {
    clearTimeout(timer);
    controller?.abort();
  };
  return {
    query(text: string) {
      cancel();
      if (text.length < (options.minChars ?? 2))
        return options.onState({ status: 'idle', items: [] });
      const current = (controller = new AbortController());
      timer = setTimeout(() => {
        options.onState({ status: 'loading', items: [] });
        fetchSuggestions(text, current.signal).then(
          (items) =>
            !current.signal.aborted &&
            options.onState({ status: 'done', items }),
          () =>
            !current.signal.aborted &&
            options.onState({ status: 'error', items: [] }),
        );
      }, options.debounceMs ?? 250);
    },
    cancel,
  };
}

export interface EditStoreOptions<TRow extends { id: string }> {
  readonly rows: readonly TRow[];
  readonly isEditable?: (row: TRow, field: string) => boolean;
  /** Return a message to refuse a value. */
  readonly validate?: (
    value: unknown,
    row: TRow,
    field: string,
  ) => string | undefined;
  readonly onChange?: () => void;
}

export interface EditChange {
  readonly id: string;
  readonly field: string;
  readonly oldValue: unknown;
  readonly newValue: unknown;
}

/** Rows plus pending state: dirty cells, added and deleted rows, and one undo stack. */
export function createEditStore<TRow extends { id: string }>(
  options: EditStoreOptions<TRow>,
) {
  let rows: TRow[] = options.rows.map((row) => ({ ...row }));
  let saved = new Map(rows.map((row) => [row.id, { ...row }]));
  const deleted = new Set<string>();
  const undoStack: (() => void)[] = [];
  let serial = 0;
  const changed = () => options.onChange?.();
  const find = (id: string) => rows.find((row) => row.id === id);
  const read = (row: TRow, field: string) =>
    (row as Record<string, unknown>)[field];
  const write = (row: TRow, field: string, value: unknown) => {
    (row as Record<string, unknown>)[field] = value;
  };
  const editable = (id: string, field: string) => {
    const row = find(id);
    return (
      !!row &&
      !deleted.has(id) &&
      field !== 'id' &&
      (options.isEditable?.(row, field) ?? true)
    );
  };

  /** Validates every field first, then writes all of them as one undo step. */
  const update = (
    id: string,
    patch: Readonly<Record<string, unknown>>,
  ): { ok: boolean; error?: string; changes: EditChange[] } => {
    const row = find(id);
    if (!row) return { ok: false, error: `Unknown row ${id}`, changes: [] };
    const changes: EditChange[] = [];
    for (const [field, value] of Object.entries(patch)) {
      if (Object.is(read(row, field), value)) continue;
      if (!editable(id, field))
        return { ok: false, error: `${field} is read only`, changes: [] };
      const error = options.validate?.(value, row, field);
      if (error) return { ok: false, error, changes: [] };
      changes.push({ id, field, oldValue: read(row, field), newValue: value });
    }
    if (changes.length) {
      for (const c of changes) write(row, c.field, c.newValue);
      undoStack.push(() => {
        for (const c of changes) write(row, c.field, c.oldValue);
      });
      changed();
    }
    return { ok: true, changes };
  };

  const add = (data: Partial<TRow>, index = rows.length): TRow => {
    const row = { ...data, id: data.id ?? `new-${++serial}` } as TRow;
    rows.splice(Math.max(0, Math.min(rows.length, index)), 0, row);
    undoStack.push(() => {
      rows = rows.filter((r) => r !== row);
    });
    changed();
    return row;
  };

  const remove = (
    ids: readonly string[],
    settings: { soft?: boolean } = {},
  ) => {
    const targets = ids.filter((id) => find(id) && !deleted.has(id));
    if (!targets.length) return targets;
    const before = [...rows];
    if (settings.soft) for (const id of targets) deleted.add(id);
    else rows = rows.filter((row) => !targets.includes(row.id));
    undoStack.push(() => {
      if (settings.soft) for (const id of targets) deleted.delete(id);
      else rows = before;
    });
    changed();
    return targets;
  };

  const getBatch = () => ({
    added: rows.filter((row) => !saved.has(row.id)),
    updated: rows.filter((row) => {
      const old = saved.get(row.id);
      return (
        !!old &&
        !deleted.has(row.id) &&
        Object.keys(row).some((f) => !Object.is(read(row, f), read(old, f)))
      );
    }),
    deleted: [...saved.keys()].filter((id) => deleted.has(id) || !find(id)),
  });

  const accept = (id: string) => {
    const row = find(id);
    if (!row || deleted.has(id)) {
      saved.delete(id);
      rows = rows.filter((r) => r.id !== id);
      deleted.delete(id);
    } else saved.set(id, { ...row });
  };

  return {
    rows: (): readonly TRow[] => rows,
    find,
    editable,
    update,
    add,
    remove,
    getBatch,
    isDeleted: (id: string) => deleted.has(id),
    isDirty(id: string, field: string) {
      const row = find(id);
      const old = saved.get(id);
      return !!row && (!old || !Object.is(read(row, field), read(old, field)));
    },
    undo() {
      const step = undoStack.pop();
      step?.();
      if (step) changed();
      return !!step;
    },
    discard() {
      rows = [...saved.values()].map((row) => ({ ...row }));
      deleted.clear();
      undoStack.length = 0;
      changed();
    },
    /** `save` returns the ids that failed; those stay dirty. */
    async saveAll(
      save: (batch: ReturnType<typeof getBatch>) => Promise<readonly string[]>,
    ) {
      const batch = getBatch();
      const failed = new Set(await save(batch));
      for (const id of [...batch.added, ...batch.updated]
        .map((r) => r.id)
        .concat(batch.deleted))
        if (!failed.has(id)) accept(id);
      undoStack.length = 0;
      changed();
      return [...failed];
    },
    clone(id: string, exclude: readonly string[] = []) {
      const copy: Record<string, unknown> = { ...find(id) };
      for (const field of ['id', ...exclude]) delete copy[field];
      return copy as Partial<TRow>;
    },
    /** Applies one patch to many rows as a single undo step. */
    massUpdate(
      ids: readonly string[],
      patch: Readonly<Record<string, unknown>>,
      skip?: (row: TRow) => boolean,
    ) {
      const mark = undoStack.length;
      const applied: string[] = [];
      const skipped: string[] = [];
      for (const id of ids) {
        const row = find(id);
        if (row && !skip?.(row) && update(id, patch).ok) applied.push(id);
        else skipped.push(id);
      }
      const steps = undoStack.splice(mark);
      if (steps.length)
        undoStack.push(() => steps.reverse().forEach((step) => step()));
      return { applied, skipped };
    },
    /** Replaces the saved rows, as after a server reload. */
    reload(next: readonly TRow[]) {
      rows = next.map((row) => ({ ...row }));
      saved = new Map(rows.map((row) => [row.id, { ...row }]));
      deleted.clear();
      undoStack.length = 0;
      changed();
    },
  };
}

export type EditStore<TRow extends { id: string }> = ReturnType<
  typeof createEditStore<TRow>
>;

/** Optimistic save of one change with rollback or conflict reporting. */
export async function saveEditChange(
  change: EditChange,
  handler: (change: EditChange) => Promise<{ conflict?: unknown } | void>,
  settings: {
    rollback: (change: EditChange) => void;
    onState: (
      state: 'pending' | 'saved' | 'error' | 'conflict',
      detail?: unknown,
    ) => void;
  },
): Promise<void> {
  settings.onState('pending');
  try {
    const result = await handler(change);
    if (result?.conflict !== undefined)
      settings.onState('conflict', result.conflict);
    else settings.onState('saved');
  } catch (error) {
    settings.rollback(change);
    settings.onState(
      'error',
      error instanceof Error ? error.message : String(error),
    );
  }
}
