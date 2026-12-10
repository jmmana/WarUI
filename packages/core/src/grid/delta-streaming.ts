export type StreamDelta<T> =
  | { readonly type: 'add'; readonly row: T; readonly index?: number }
  | {
      readonly type: 'update';
      readonly id: string;
      readonly changes: Partial<T>;
    }
  | { readonly type: 'remove'; readonly id: string };

export interface StreamDeltaResult<T> {
  readonly rows: T[];
  readonly added: string[];
  readonly updated: string[];
  readonly removed: string[];
  /** Deltas that could not apply: updating or removing an unknown id, adding a duplicate. */
  readonly rejected: {
    readonly delta: StreamDelta<T>;
    readonly reason: string;
  }[];
}

/** Applies add, update and remove deltas to a row array without mutating it. */
export function applyRowDeltas<T extends object>(
  rows: readonly T[],
  deltas: readonly StreamDelta<T>[],
  getId: (row: T) => string,
): StreamDeltaResult<T> {
  const out = [...rows];
  const index = new Map(out.map((r, i) => [getId(r), i]));
  const result: StreamDeltaResult<T> = {
    rows: out,
    added: [],
    updated: [],
    removed: [],
    rejected: [],
  };
  const reindex = () => {
    index.clear();
    out.forEach((r, i) => index.set(getId(r), i));
  };
  for (const delta of deltas) {
    if (delta.type === 'add') {
      const id = getId(delta.row);
      if (index.has(id)) {
        result.rejected.push({ delta, reason: `Row ${id} already exists` });
        continue;
      }
      const at =
        delta.index === undefined
          ? out.length
          : Math.min(out.length, Math.max(0, delta.index));
      out.splice(at, 0, delta.row);
      reindex();
      result.added.push(id);
    } else if (delta.type === 'update') {
      const i = index.get(delta.id);
      if (i === undefined) {
        result.rejected.push({ delta, reason: `Row ${delta.id} not found` });
        continue;
      }
      out[i] = { ...out[i]!, ...delta.changes };
      result.updated.push(delta.id);
    } else {
      const i = index.get(delta.id);
      if (i === undefined) {
        result.rejected.push({ delta, reason: `Row ${delta.id} not found` });
        continue;
      }
      out.splice(i, 1);
      reindex();
      result.removed.push(delta.id);
    }
  }
  return result;
}
