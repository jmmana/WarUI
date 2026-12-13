export interface GridContinuationRow {
  readonly kind: 'header' | 'row' | 'continued';
  readonly group: string;
  readonly text: string;
}

export const gridGroupContinuationStrings = {
  groupContinued: '{group} (continued)',
  groupContinues: '{group} continues on next page',
};

/** Splits grouped rows into pages and repeats the group header only for groups that cross a page boundary. */
export function gridPaginateGroups(
  rows: readonly { group: string; label: string }[],
  pageSize: number,
  strings: {
    groupContinued: string;
    groupContinues: string;
  } = gridGroupContinuationStrings,
): GridContinuationRow[][] {
  const pages: GridContinuationRow[][] = [];
  let cur: GridContinuationRow[] = [];
  let count = 0;
  let last = '';
  rows.forEach((r, i) => {
    if (count === pageSize) {
      pages.push(cur);
      cur = [];
      count = 0;
      last = '';
    }
    if (r.group !== last) {
      const crossing = i > 0 && rows[i - 1]?.group === r.group;
      cur.push({
        kind: crossing ? 'continued' : 'header',
        group: r.group,
        text: (crossing ? strings.groupContinued : r.group).replace(
          '{group}',
          r.group,
        ),
      });
      last = r.group;
    }
    cur.push({ kind: 'row', group: r.group, text: r.label });
    count += 1;
  });
  if (cur.length) pages.push(cur);
  return pages;
}
