/**
 * GRID-A07-F28: development checks for column definitions. Kept in its own
 * module so a production build that does not import it does not ship it.
 */

export interface ColumnProblem {
  readonly columnId: string;
  readonly kind: 'unknown-key' | 'conflict' | 'accessibility' | 'duplicate-id';
  readonly message: string;
}

const knownKeys = [
  'id',
  'type',
  'header',
  'ariaLabel',
  'field',
  'valueGetter',
  'valueFormatter',
  'expression',
  'width',
  'minWidth',
  'maxWidth',
  'hidden',
  'pinned',
  'sort',
  'sortable',
  'sortingOrder',
  'resizable',
  'align',
  'groupable',
  'aggregate',
  'renderMode',
  'editable',
  'parser',
  'cellRenderer',
  'cellRendererParams',
  'rendererSelector',
  'headerRenderer',
  'headerTooltip',
  'tooltip',
  'tooltipMode',
  'footer',
  'footerAggregate',
  'footerRenderer',
  'cellStyle',
  'styleRules',
  'colSpan',
  'rowSpan',
  'mergeIdentical',
  'html',
];

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(
        (next[j - 1] as number) + 1,
        (row[j] as number) + 1,
        (row[j - 1] as number) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    row = next;
  }
  return row[b.length] as number;
}

export function validateColumns(
  columns: ReadonlyArray<Readonly<Record<string, unknown>>>,
  extraKeys: readonly string[] = [],
): ColumnProblem[] {
  const problems: ColumnProblem[] = [];
  const known = [...knownKeys, ...extraKeys];
  const ids = new Set<string>();
  for (const column of columns) {
    const columnId = typeof column.id === 'string' ? column.id : '';
    const add = (kind: ColumnProblem['kind'], message: string) =>
      problems.push({ columnId, kind, message: `${columnId}: ${message}` });
    if (ids.has(columnId)) add('duplicate-id', 'this id is used twice.');
    ids.add(columnId);
    for (const key of Object.keys(column)) {
      if (known.includes(key)) continue;
      const near = known
        .map((name) => [distance(key.toLowerCase(), name.toLowerCase()), name])
        .sort((a, b) => (a[0] as number) - (b[0] as number))[0];
      add(
        'unknown-key',
        near && (near[0] as number) <= 2
          ? `unknown key "${key}". Did you mean "${near[1] as string}"?`
          : `unknown key "${key}".`,
      );
    }
    for (const [a, b] of [
      ['field', 'valueGetter'],
      ['field', 'expression'],
      ['valueGetter', 'expression'],
      ['mergeIdentical', 'rowSpan'],
    ] as const)
      if (column[a] !== undefined && column[b] !== undefined)
        add('conflict', `"${a}" and "${b}" cannot be used together.`);
    const width = column.width as number | undefined;
    if (width !== undefined && width < ((column.minWidth as number) ?? 0))
      add('conflict', '"width" is smaller than "minWidth".');
    if (!column.header && !column.ariaLabel)
      add('accessibility', 'add a "header" or an "ariaLabel".');
  }
  return problems;
}
