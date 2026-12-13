export interface WarGridConfigIssue {
  readonly code: string;
  readonly path: string;
  readonly message: string;
  readonly suggestion?: string;
}

const KNOWN = [
  'rowData',
  'columns',
  'pageSize',
  'sortable',
  'filterable',
  'height',
  'label',
];

/** Validates a grid config and suggests the closest known option for typos. */
export function validateGridConfig(
  config: Record<string, unknown>,
  options: { partial?: boolean } = {},
): WarGridConfigIssue[] {
  const issues: WarGridConfigIssue[] = [];
  const dist = (a: string, b: string) => {
    const d = Array.from(
      { length: a.length + 1 },
      (_, i) => [i, ...new Array<number>(b.length).fill(0)] as number[],
    );
    for (let j = 1; j <= b.length; j++) d[0]![j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i]![j] = Math.min(
          d[i - 1]![j]! + 1,
          d[i]![j - 1]! + 1,
          d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
        );
    return d[a.length]![b.length]!;
  };
  for (const k of Object.keys(config)) {
    if (KNOWN.includes(k)) continue;
    const near = KNOWN.find((n) => dist(k.toLowerCase(), n.toLowerCase()) <= 2);
    issues.push({
      code: 'WG-CFG-UNKNOWN',
      path: k,
      message: `Unknown option ${k}`,
      suggestion: near,
    });
  }
  if (!options.partial && !Array.isArray(config.columns))
    issues.push({
      code: 'WG-CFG-COLUMNS',
      path: 'columns',
      message: 'columns must be an array',
    });
  if (
    'pageSize' in config &&
    !(typeof config.pageSize === 'number' && config.pageSize > 0)
  )
    issues.push({
      code: 'WG-CFG-PAGESIZE',
      path: 'pageSize',
      message: 'pageSize must be a positive number',
    });
  return issues;
}
