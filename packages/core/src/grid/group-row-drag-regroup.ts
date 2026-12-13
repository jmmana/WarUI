export interface GridRegroupOptions {
  readonly levels: readonly string[];
  readonly removeEmptyGroups?: boolean;
  readonly beforeRegroup?: (
    row: Record<string, unknown>,
    target: Readonly<Record<string, unknown>>,
  ) => boolean;
}

export interface GridRegroupResult {
  readonly rows: readonly Record<string, unknown>[];
  readonly cancelled: boolean;
  readonly emptiedGroups: readonly string[];
}

/** Moves a row to a target group by copying the target's group field values for every level. */
export function gridRegroupRow(
  rows: readonly Record<string, unknown>[],
  index: number,
  target: Readonly<Record<string, unknown>>,
  opts: GridRegroupOptions,
): GridRegroupResult {
  const row = rows[index];
  if (!row) return { rows, cancelled: true, emptiedGroups: [] };
  if (opts.beforeRegroup && opts.beforeRegroup(row, target) === false)
    return { rows, cancelled: true, emptiedGroups: [] };
  const moved: Record<string, unknown> = { ...row };
  for (const l of opts.levels) if (l in target) moved[l] = target[l];
  const next = rows.map((r, i) => (i === index ? moved : r));
  const label = (r: Record<string, unknown>) =>
    opts.levels.map((l) => String(r[l])).join('/');
  const oldKey = label(row);
  const emptied = next.some((r) => label(r) === oldKey) ? [] : [oldKey];
  return {
    rows: next,
    cancelled: false,
    emptiedGroups: opts.removeEmptyGroups === false ? [] : emptied,
  };
}
