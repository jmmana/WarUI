/** The JSON export: the same text in one go or in slices. */
import { formatJsonText, type WarDataViewJsonText } from './exportjsontext.js';
import { createMappedSteps, handleSteps, slicedExporters, STEP_ROWS, type WarDataViewSteps } from './exportsteps.js';
import type { ExportTable, WarDataViewExporter } from './exportdata-csv.js';

type Row = Record<string, unknown>;

/** The rows under the value of one field. */
function getGroupedRows(records: Row[], by: string): Record<string, Row[]> {
  const out: Record<string, Row[]> = {};
  for (const record of records) (out[String(record[by])] ??= []).push(record);
  return out;
}

/** The metadata envelope of a JSON export. */
function getJsonMeta(table: ExportTable, records: Row[], by?: string) {
  const groupCounts = by
    ? Object.fromEntries(Object.entries(getGroupedRows(records, by)).map(([key, rows]) => [key, rows.length]))
    : undefined;
  return {
    count: records.length,
    exportedAt: new Date().toISOString(),
    columns: table.columns.map((c) => c.field),
    state: table.state,
    groupCounts,
  };
}

/** One list of rows as JSON text, indented to sit after `pad`. */
function* formatListSteps(rows: Row[], pad: string, table: ExportTable): WarDataViewSteps<WarDataViewJsonText> {
  const { space, dateFormat } = table.options.jsonOptions ?? {};
  const parts: string[] = [];
  let isCircular = false;
  let isPretty = false;
  for (let start = 0; start < rows.length; start += STEP_ROWS) {
    const part = formatJsonText(rows.slice(start, start + STEP_ROWS), space, dateFormat);
    isCircular ||= part.isCircular;
    isPretty = part.content.startsWith('[\n');
    const inner = part.content.slice(isPretty ? 2 : 1, isPretty ? -2 : -1);
    parts.push(isPretty ? `${pad}${inner.replaceAll('\n', `\n${pad}`)}` : inner);
    yield;
  }
  const content = isPretty ? `[\n${parts.join(`,\n${pad}`)}\n${pad}]` : `[${parts.join(',')}]`;
  return { content, isCircular };
}

/** `formatJsonText` for a body whose lists of rows are long: the frame first, then each list in slices. */
function* formatBodySteps(
  frame: (hold: (rows: Row[]) => string) => unknown,
  table: ExportTable,
): WarDataViewSteps<WarDataViewJsonText> {
  const { space, dateFormat } = table.options.jsonOptions ?? {};
  const token = `war-rows-${Math.random().toString(36).slice(2)}-`;
  const lists: Row[][] = [];
  const outline = formatJsonText(frame((rows) => `${token}${lists.push(rows) - 1}`), space, dateFormat);
  const pieces = outline.content.split(new RegExp(`"${token}(\\d+)"`));
  let content = pieces[0]!;
  let isCircular = outline.isCircular;
  for (let at = 1; at < pieces.length; at += 2) {
    const line = content.slice(content.lastIndexOf('\n') + 1);
    const list = yield* formatListSteps(lists[Number(pieces[at])]!, /^\s*/.exec(line)![0], table);
    isCircular ||= list.isCircular;
    content += list.content + pieces[at + 1]!;
  }
  return { content, isCircular };
}

/** The table as JSON text, flat or keyed by group. */
export function* createJsonSteps(table: ExportTable): WarDataViewSteps<ReturnType<WarDataViewExporter>> {
  const json = table.options.jsonOptions ?? {};
  const records = yield* createMappedSteps(table.rows, (row) =>
    Object.fromEntries(row.map((cell, index) => [table.columns[index]!.field, cell])),
  );
  const by = json.shape === 'grouped' ? (table.options.groupBy as string | undefined) : undefined;
  const groups = json.shape === 'grouped' ? (by ? getGroupedRows(records, by) : { all: records }) : undefined;
  const meta = json.includeMeta ? getJsonMeta(table, records, by) : undefined;
  yield;
  const { content, isCircular } = yield* formatBodySteps((hold) => {
    const data = groups
      ? Object.fromEntries(Object.entries(groups).map(([key, rows]) => [key, hold(rows)]))
      : hold(records);
    return meta ? { meta, data } : data;
  }, table);
  return {
    content,
    mimeType: 'application/json',
    extension: 'json',
    ...(isCircular ? { warnings: ['a circular reference was written as "[Circular]"'] } : {}),
  };
}

/** The whole JSON export at once. */
export const formatJson: WarDataViewExporter = (table) => handleSteps(createJsonSteps(table));
slicedExporters.set(formatJson, createJsonSteps);
