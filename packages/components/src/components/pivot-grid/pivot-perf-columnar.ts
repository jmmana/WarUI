// ----------------------------------------------------------------- columnar

export interface WarPivotGridColumnarData {
  rowCount: number;
  columns: Record<string, readonly unknown[]>;
  /** For a dictionary encoded column: codes in `columns`, labels here. */
  dictionaries?: Record<string, readonly unknown[]>;
}


export function toColumnar(records: readonly Record<string, unknown>[]): {
  data: WarPivotGridColumnarData;
  inconsistent: string[];
} {
  const columns: Record<string, unknown[]> = {};
  const types = new Map<string, Set<string>>();
  records.forEach((r, i) => {
    for (const k of Object.keys(r)) {
      const col = (columns[k] ??= new Array<unknown>(records.length).fill(
        null,
      ));
      col[i] = r[k];
      const v = r[k];
      if (v !== null && v !== undefined) {
        const t = v instanceof Date ? 'date' : typeof v;
        (types.get(k) ?? types.set(k, new Set()).get(k))?.add(t);
      }
    }
  });
  return {
    data: { rowCount: records.length, columns },
    inconsistent: [...types].filter(([, t]) => t.size > 1).map(([k]) => k),
  };
}


export function fromColumnar(
  data: WarPivotGridColumnarData,
): Record<string, unknown>[] {
  const keys = Object.keys(data.columns);
  const out: Record<string, unknown>[] = [];
  for (let i = 0; i < data.rowCount; i++) {
    const r: Record<string, unknown> = {};
    for (const k of keys) {
      const raw = data.columns[k]?.[i];
      const dict = data.dictionaries?.[k];
      r[k] = dict && typeof raw === 'number' ? dict[raw] : raw;
    }
    out.push(r);
  }
  return out;
}


/** Transferable buffers of a columnar set (typed arrays only). */
export function transferables(data: WarPivotGridColumnarData): ArrayBuffer[] {
  return Object.values(data.columns)
    .filter((c) => ArrayBuffer.isView(c))
    .map((v) => (v as unknown as ArrayBufferView).buffer as ArrayBuffer);
}
