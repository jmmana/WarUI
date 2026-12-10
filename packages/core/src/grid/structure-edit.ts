export interface StructureColumn {
  readonly id: string;
  readonly type?: string;
}

export interface StructureResult {
  readonly columns: StructureColumn[];
  readonly added: string[];
  readonly removed: string[];
  readonly vetoed?: boolean;
  readonly protected: string[];
}

export function insertColumns(
  columns: readonly StructureColumn[],
  index: number,
  count = 1,
  options: {
    defaultType?: string;
    veto?: (change: {
      kind: 'insert';
      index: number;
      count: number;
    }) => boolean;
  } = {},
): StructureResult {
  if (options.veto?.({ kind: 'insert', index, count }))
    return {
      columns: [...columns],
      added: [],
      removed: [],
      vetoed: true,
      protected: [],
    };
  const used = new Set(columns.map((c) => c.id));
  const added: string[] = [];
  let n = 1;
  while (added.length < count) {
    const id = `column-${n++}`;
    if (!used.has(id)) {
      used.add(id);
      added.push(id);
    }
  }
  const at = Math.min(Math.max(index, 0), columns.length);
  const created = added.map((id) => ({
    id,
    type: options.defaultType ?? 'text',
  }));
  return {
    columns: [...columns.slice(0, at), ...created, ...columns.slice(at)],
    added,
    removed: [],
    protected: [],
  };
}

export function deleteColumns(
  columns: readonly StructureColumn[],
  ids: readonly string[],
  options: {
    protectedIds?: readonly string[];
    veto?: (change: { kind: 'delete'; ids: readonly string[] }) => boolean;
  } = {},
): StructureResult {
  const blocked = ids.filter((id) => options.protectedIds?.includes(id));
  const removable = ids.filter(
    (id) => !blocked.includes(id) && columns.some((c) => c.id === id),
  );
  if (options.veto?.({ kind: 'delete', ids: removable }))
    return {
      columns: [...columns],
      added: [],
      removed: [],
      vetoed: true,
      protected: blocked,
    };
  return {
    columns: columns.filter((c) => !removable.includes(c.id)),
    added: [],
    removed: removable,
    protected: blocked,
  };
}

const toIndex = (letters: string) =>
  [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
const toLetters = (index: number) => {
  let n = index + 1;
  let out = '';
  while (n > 0) {
    out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
};

/** Moves A1 references after an insert, or after a delete where references into it become #REF!. */
export function shiftColumnReferences(
  formula: string,
  change: { kind: 'insert' | 'delete'; index: number; count: number },
): string {
  return formula.replace(
    /(\$?)([A-Z]{1,3})(\$?)(\d+)/g,
    (_m, d1: string, letters: string, d2: string, row: string) => {
      const col = toIndex(letters);
      if (change.kind === 'insert')
        return `${d1}${toLetters(col >= change.index ? col + change.count : col)}${d2}${row}`;
      if (col >= change.index && col < change.index + change.count)
        return '#REF!';
      return `${d1}${toLetters(col >= change.index + change.count ? col - change.count : col)}${d2}${row}`;
    },
  );
}
