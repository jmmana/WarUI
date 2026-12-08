/** GRID-A20-F10: multi-level header construction shared by every export format. */

export type ExportHeaderGroupMode = 'merge' | 'repeat' | 'flatten' | 'omit';

export interface ExportHeaderGroup {
  readonly label: string;
  /** Column ids and nested groups, in display order. */
  readonly children: readonly (string | ExportHeaderGroup)[];
}

export interface ExportHeaderMerge {
  readonly firstRow: number;
  readonly lastRow: number;
  readonly firstColumn: number;
  readonly lastColumn: number;
}

export interface ExportHeaderMatrix {
  /** One array of labels per header row; `''` marks an empty or merged-away cell. */
  readonly rows: readonly (readonly string[])[];
  /** Zero-based merge ranges; empty unless the mode is `merge` and the target supports it. */
  readonly merges: readonly ExportHeaderMerge[];
  /** Mode actually applied after format fallbacks. */
  readonly mode: ExportHeaderGroupMode;
}

export interface ExportHeaderColumn {
  readonly id: string;
  readonly label: string;
}

export interface ExportHeaderOptions {
  readonly headerGroups?: readonly ExportHeaderGroup[];
  readonly headerGroupMode?: ExportHeaderGroupMode;
  /** Joins labels in `flatten` mode. Labels are not escaped. Default ` / `. */
  readonly flattenSeparator?: string;
}

function chains(
  groups: readonly ExportHeaderGroup[],
): Map<string, readonly ExportHeaderGroup[]> {
  const result = new Map<string, readonly ExportHeaderGroup[]>();
  const visit = (
    group: ExportHeaderGroup,
    path: readonly ExportHeaderGroup[],
  ) => {
    const next = [...path, group];
    for (const child of group.children) {
      if (typeof child === 'string') {
        if (!result.has(child)) result.set(child, next);
      } else visit(child, next);
    }
  };
  for (const group of groups) visit(group, []);
  return result;
}

/**
 * Builds the header matrix. Only groups that still have at least one
 * exported child take part, so excluded children never leave empty groups.
 * `supportsMerge` is false for CSV, which falls back from `merge` to `repeat`.
 */
export function buildHeaderMatrix(
  columns: readonly ExportHeaderColumn[],
  options: ExportHeaderOptions,
  supportsMerge: boolean,
): ExportHeaderMatrix {
  const requested = options.headerGroupMode ?? 'merge';
  const groups = options.headerGroups ?? [];
  const leaf = columns.map(({ label }) => label);
  if (!groups.length || requested === 'omit') {
    return { rows: [leaf], merges: [], mode: requested };
  }
  const byColumn = chains(groups);
  const paths = columns.map(({ id }) => byColumn.get(id) ?? []);
  if (requested === 'flatten') {
    const separator = options.flattenSeparator ?? ' / ';
    return {
      rows: [
        columns.map(({ label }, index) =>
          [...(paths[index] ?? []).map((group) => group.label), label].join(
            separator,
          ),
        ),
      ],
      merges: [],
      mode: 'flatten',
    };
  }
  const depth = Math.max(0, ...paths.map((path) => path.length));
  if (depth === 0) return { rows: [leaf], merges: [], mode: requested };
  const mode: ExportHeaderGroupMode =
    requested === 'merge' && !supportsMerge ? 'repeat' : requested;
  const rows = Array.from({ length: depth + 1 }, () =>
    columns.map(() => ''),
  );
  const merges: ExportHeaderMerge[] = [];
  for (let level = 0; level < depth; level++) {
    let index = 0;
    while (index < columns.length) {
      const group = paths[index]?.[level];
      if (!group) {
        index++;
        continue;
      }
      let end = index;
      while (
        end + 1 < columns.length &&
        paths[end + 1]?.[level] === group &&
        // A run only continues while every outer group is the same instance.
        (paths[end + 1] ?? []).slice(0, level).every(
          (outer, position) => outer === paths[index]?.[position],
        )
      )
        end++;
      for (let column = index; column <= end; column++) {
        if (mode === 'repeat') rows[level]![column] = group.label;
        else if (column === index) rows[level]![column] = group.label;
      }
      if (mode === 'merge' && end > index) {
        merges.push({
          firstRow: level,
          lastRow: level,
          firstColumn: index,
          lastColumn: end,
        });
      }
      index = end + 1;
    }
  }
  columns.forEach(({ label }, index) => {
    const own = (paths[index] ?? []).length;
    rows[mode === 'merge' ? own : depth]![index] = label;
    if (mode === 'merge' && own < depth) {
      merges.push({
        firstRow: own,
        lastRow: depth,
        firstColumn: index,
        lastColumn: index,
      });
    }
  });
  return { rows, merges, mode };
}
