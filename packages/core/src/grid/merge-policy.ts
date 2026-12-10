export type MergeValuePolicy = 'keep-top-left' | 'join' | 'refuse-if-non-empty';

export interface MergeValuePlan {
  readonly ok: boolean;
  readonly reason?: 'non-empty-cells';
  /** Value of the merged cell. */
  readonly value?: unknown;
  /** Covered cells whose values are cleared by the merge. */
  readonly clears: { row: number; column: number; oldValue: unknown }[];
}

const empty = (v: unknown) => v === null || v === undefined || v === '';

/** Reads row by row, left to right. The top-left cell is the anchor. */
export function planMergeValues(
  range: { top: number; left: number; bottom: number; right: number },
  getValue: (row: number, column: number) => unknown,
  policy: MergeValuePolicy = 'keep-top-left',
  separator = ' ',
): MergeValuePlan {
  const anchor = getValue(range.top, range.left);
  const others: { row: number; column: number; oldValue: unknown }[] = [];
  for (let r = range.top; r <= range.bottom; r++)
    for (let c = range.left; c <= range.right; c++) {
      if (r === range.top && c === range.left) continue;
      others.push({ row: r, column: c, oldValue: getValue(r, c) });
    }
  const hidden = others.filter((o) => !empty(o.oldValue));
  if (policy === 'refuse-if-non-empty' && hidden.length > 0)
    return { ok: false, reason: 'non-empty-cells', clears: [] };
  const clears = hidden;
  if (policy === 'join')
    return {
      ok: true,
      value: [anchor, ...hidden.map((o) => o.oldValue)]
        .filter((v) => !empty(v))
        .map(String)
        .join(separator),
      clears,
    };
  return { ok: true, value: anchor, clears };
}
