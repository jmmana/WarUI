export interface GridPivotSummaryInput {
  readonly rowCount: number;
  readonly columnCount: number;
  readonly rowFields: readonly string[];
  readonly valueLabel: string;
  readonly grandTotal: number;
  readonly top?: { readonly label: string; readonly value: number };
}

export const gridPivotSummaryMessages: Readonly<Record<string, string>> = {
  summary:
    'Pivot with {rows} rows grouped by {fields} and {columns} columns. {value} total is {total}.',
  top: 'Highest: {label} with {top}.',
  shortcut: 'Alt+Shift+S',
};

/** Localizable summary text from a template. */
export function gridPivotSummaryText(
  input: GridPivotSummaryInput,
  messages: Readonly<Record<string, string>> = gridPivotSummaryMessages,
): string {
  const base = (messages.summary ?? '')
    .replace('{rows}', String(input.rowCount))
    .replace('{fields}', input.rowFields.join(', '))
    .replace('{columns}', String(input.columnCount))
    .replace('{value}', input.valueLabel)
    .replace('{total}', String(input.grandTotal));
  const top =
    input.top && messages.top
      ? ' ' +
        messages.top
          .replace('{label}', input.top.label)
          .replace('{top}', String(input.top.value))
      : '';
  return base + top;
}

/** Text alternatives exist for every visualization type. */
export const gridVizTextAlternatives: Readonly<
  Record<
    string,
    (series: readonly { name: string; values: readonly number[] }[]) => string
  >
> = {
  bar: (s) => s.map((x) => `${x.name}: ${x.values.join(', ')}`).join('; '),
  line: (s) =>
    s
      .map(
        (x) =>
          `${x.name} trends from ${x.values[0] ?? 0} to ${x.values[x.values.length - 1] ?? 0}`,
      )
      .join('; '),
  pie: (s) =>
    s
      .map((x) => `${x.name}: ${x.values.reduce((a, b) => a + b, 0)}`)
      .join('; '),
};

export function gridMissingTextAlternatives(
  types: readonly string[],
): string[] {
  return types.filter((t) => !(t in gridVizTextAlternatives));
}
