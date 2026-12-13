export interface WarGridChangelogEntry {
  readonly version: string;
  readonly type: 'breaking' | 'feature' | 'fix';
  readonly summary: string;
}

const parse = (v: string) =>
  v.split('.').map((n) => Number.parseInt(n, 10) || 0);

/** Suggests the next semantic version from the change types. */
export function nextGridVersion(
  current: string,
  entries: readonly Pick<WarGridChangelogEntry, 'type'>[],
): string {
  const [maj = 0, min = 0, pat = 0] = parse(current);
  if (entries.some((e) => e.type === 'breaking')) return `${maj + 1}.0.0`;
  if (entries.some((e) => e.type === 'feature')) return `${maj}.${min + 1}.0`;
  return `${maj}.${min}.${pat + 1}`;
}

/** Filters a changelog by type and version range. */
export function exploreGridChangelog(
  entries: readonly WarGridChangelogEntry[],
  filter: { type?: WarGridChangelogEntry['type']; from?: string; to?: string },
) {
  const cmp = (a: string, b: string) => {
    const [x, y] = [parse(a), parse(b)];
    for (let i = 0; i < 3; i++)
      if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
    return 0;
  };
  return entries.filter(
    (e) =>
      (!filter.type || e.type === filter.type) &&
      (!filter.from || cmp(e.version, filter.from) >= 0) &&
      (!filter.to || cmp(e.version, filter.to) <= 0),
  );
}
