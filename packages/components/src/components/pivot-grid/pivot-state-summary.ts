import type { WarPivotGridStatePayload } from './pivot-state-types.js';

// summary

export interface WarPivotGridSummaryOptions {
  verbosity?: 'short' | 'full';
  format?: 'text' | 'structured';
  labels?: Readonly<Record<string, string>>;
  maxItems?: number;
}


type SummaryItem = { slice: string; text: string };
type Labeler = (field: string) => string;
type Lister = (items: string[]) => string;

/** Summary lines for rows, columns and values. */
function describeFields(
  payload: WarPivotGridStatePayload,
  label: Labeler,
  list: Lister,
): SummaryItem[] {
  const out: SummaryItem[] = [];
  const f = payload.fields as
    | {
        rows?: unknown[];
        columns?: unknown[];
        values?: { field?: string; aggregate?: string }[];
      }
    | undefined;
  const name = (x: unknown) =>
    label(
      typeof x === 'string'
        ? x
        : String((x as { field?: string })?.field ?? ''),
    );
  if (f?.rows?.length)
    out.push({ slice: 'fields', text: `Rows: ${list(f.rows.map(name))}` });
  if (f?.columns?.length)
    out.push({
      slice: 'fields',
      text: `Columns: ${list(f.columns.map(name))}`,
    });
  if (f?.values?.length)
    out.push({
      slice: 'fields',
      text: `Values: ${list(f.values.map((v) => `${v.aggregate ?? 'sum'} of ${label(v.field ?? '')}`))}`,
    });
  return out;
}

/** Summary line for the filtered fields. */
function describeFilters(
  payload: WarPivotGridStatePayload,
  label: Labeler,
  list: Lister,
): SummaryItem[] {
  const filters =
    (payload.filters as { filters?: Record<string, unknown> } | undefined)
      ?.filters ?? {};
  const fl = Object.keys(filters).map((k) => `${label(k)} filtered`);
  return fl.length ? [{ slice: 'filters', text: `Filters: ${list(fl)}` }] : [];
}

/** Summary line for the sorted fields. */
function describeSorts(
  payload: WarPivotGridStatePayload,
  label: Labeler,
  list: Lister,
): SummaryItem[] {
  const sorts =
    (
      payload.sorts as
        { fields?: Record<string, { order?: string }> } | undefined
    )?.fields ?? {};
  const sl = Object.entries(sorts).map(
    ([k, v]) =>
      `${label(k)} ${v?.order === 'desc' ? 'descending' : 'ascending'}`,
  );
  return sl.length ? [{ slice: 'sorts', text: `Sorted by ${list(sl)}` }] : [];
}

export function describeState(
  payload: WarPivotGridStatePayload,
  o: WarPivotGridSummaryOptions = {},
): { slice: string; text: string }[] {
  const label = (f: string) => o.labels?.[f] ?? f;
  const short = o.verbosity === 'short';
  const max = o.maxItems ?? 3;
  const list = (items: string[]) =>
    short && items.length > max
      ? `${items.slice(0, max).join(', ')} and ${items.length - max} more`
      : items.join(', ');
  return [
    ...describeFields(payload, label, list),
    ...describeFilters(payload, label, list),
    ...describeSorts(payload, label, list),
  ];
}


export function summaryText(
  items: readonly { slice: string; text: string }[],
): string {
  return items.map((i) => i.text).join('. ');
}
