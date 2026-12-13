export interface GridGroupSortSpec {
  readonly level: number;
  readonly by: string;
  readonly direction: 'asc' | 'desc';
}

export interface GridSortableGroup {
  readonly key: string;
  readonly count: number;
  readonly aggregates: Readonly<Record<string, number>>;
}

/** Orders groups at one level by key, size or an aggregate id; inner row sorting is untouched. */
export function gridSortGroups(
  groups: readonly GridSortableGroup[],
  spec: GridGroupSortSpec,
): GridSortableGroup[] {
  const dir = spec.direction === 'desc' ? -1 : 1;
  const val = (g: GridSortableGroup): number | string =>
    spec.by === 'key'
      ? g.key
      : spec.by === 'count'
        ? g.count
        : (g.aggregates[spec.by] ?? 0);
  return [...groups].sort((a, b) => {
    const x = val(a);
    const y = val(b);
    return (
      (typeof x === 'string' ? x.localeCompare(String(y)) : x - Number(y)) * dir
    );
  });
}
