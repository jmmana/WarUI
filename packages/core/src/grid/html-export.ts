import type {
  ExportAdapter,
  ExportAdapterContext,
  ExportModelRow,
} from './export-adapters.js';
import type { GridApi } from './create-grid.js';

/**
 * GRID-A20-F48: standalone HTML export. A self-contained document (inline
 * styles, no scripts, no external requests) or a bare `<table>` fragment, with
 * semantic markup: caption, `thead` with scoped, spanning header cells, group
 * and total rows.
 */
export interface HtmlExportOptions {
  /** Inline CSS that mirrors the grid's look (system colors, so dark mode works). Default true. */
  readonly styled?: boolean;
  readonly title?: string;
  readonly lang?: string;
  /** Only the `<table>`, for embedding. Default false. */
  readonly fragment?: boolean;
}

const escape = (text: string | undefined): string =>
  (text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

const css = `
:root{color-scheme:light dark}
body{font:14px/1.4 system-ui,sans-serif;margin:16px;color:CanvasText;background:Canvas}
table{border-collapse:collapse;inline-size:100%}
caption{text-align:start;font-weight:650;padding:8px 0}
th,td{border:1px solid color-mix(in srgb,CanvasText 22%,transparent);padding:4px 8px;text-align:start;vertical-align:top}
th{background:color-mix(in srgb,CanvasText 8%,Canvas);font-weight:650}
td.end{text-align:end;font-variant-numeric:tabular-nums}
tbody tr:nth-child(even){background:color-mix(in srgb,CanvasText 4%,Canvas)}
tr.group th,tr.group td,tr.subtotal td,tr.total td{font-weight:650;background:color-mix(in srgb,CanvasText 10%,Canvas)}
`.replaceAll('\n', '');

export function renderHtmlTable(
  context: Pick<ExportAdapterContext, 'columns' | 'header' | 'title'>,
  rows: readonly ExportModelRow[],
  options: HtmlExportOptions = {},
): string {
  const { columns, header } = context;
  const title = options.title ?? context.title;
  const head: string[] = [];
  const matrix = header?.rows ?? [columns.map((column) => column.label)];
  const merges = header?.merges ?? [];
  const covered = new Set<string>();
  for (const merge of merges)
    for (let r = merge.firstRow; r <= merge.lastRow; r++)
      for (let c = merge.firstColumn; c <= merge.lastColumn; c++)
        if (r !== merge.firstRow || c !== merge.firstColumn) covered.add(`${r}:${c}`);
  matrix.forEach((labels, r) => {
    const cells = labels.flatMap((label, c) => {
      if (covered.has(`${r}:${c}`)) return [];
      const merge = merges.find((m) => m.firstRow === r && m.firstColumn === c);
      const colspan = merge ? merge.lastColumn - merge.firstColumn + 1 : 1;
      const rowspan = merge ? merge.lastRow - merge.firstRow + 1 : 1;
      const bottom = r + rowspan - 1 === matrix.length - 1;
      return [
        `<th scope="${bottom && colspan === 1 ? 'col' : 'colgroup'}"${colspan > 1 ? ` colspan="${colspan}"` : ''}${rowspan > 1 ? ` rowspan="${rowspan}"` : ''}>${escape(label)}</th>`,
      ];
    });
    head.push(`<tr>${cells.join('')}</tr>`);
  });
  const body = rows.map((row) => {
    const cells = columns.map((column, c) => {
      const text = escape(row.text[c] ?? '');
      const indent = c === 0 && row.level > 0 ? ` style="padding-inline-start:${8 + row.level * 14}px"` : '';
      const align = column.align === 'end' ? ' class="end"' : '';
      return row.kind === 'group' && c === 0
        ? `<th scope="row"${indent}>${text}</th>`
        : `<td${align}${indent}>${text}</td>`;
    });
    return `<tr${row.kind === 'leaf' ? '' : ` class="${row.kind}"`} data-level="${row.level}">${cells.join('')}</tr>`;
  });
  return `<table>${title ? `<caption>${escape(title)}</caption>` : ''}${header !== undefined || matrix.length ? `<thead>${head.join('')}</thead>` : ''}<tbody>${body.join('')}</tbody></table>`;
}

export function renderHtmlDocument(table: string, context: Pick<ExportAdapterContext, 'direction' | 'locale' | 'title'>, options: HtmlExportOptions): string {
  const title = options.title ?? context.title ?? 'Export';
  return `<!doctype html><html lang="${escape(options.lang ?? context.locale)}" dir="${context.direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title>${options.styled === false ? '' : `<style>${css}</style>`}</head><body>${table}</body></html>`;
}

export function createHtmlExportAdapter(): ExportAdapter<{ rows: ExportModelRow[] }> {
  return {
    id: 'html',
    label: 'HTML',
    extension: 'html',
    mimeType: 'text/html',
    binary: false,
    capabilities: { groupedHeaders: true, totals: true },
    begin: () => ({ rows: [] }),
    writeRows: (state, rows) => {
      state.rows.push(...rows);
    },
    end: (state, context) => {
      const options = (context.options.html ?? {}) as HtmlExportOptions;
      const table = renderHtmlTable(context, state.rows, options);
      return options.fragment ? table : renderHtmlDocument(table, context, options);
    },
  };
}

/** The current view as an HTML document (`output: 'file'` downloads it) or string. */
export async function exportHtml<TRow extends object>(
  grid: Pick<GridApi<TRow>, 'runExport'>,
  options: HtmlExportOptions & { readonly output?: 'file' | 'string' | 'tab'; readonly fileName?: string } = {},
): Promise<{ readonly text?: string; readonly fileName: string }> {
  const { output = 'string', fileName, ...html } = options;
  const result = await grid.runExport({
    format: 'html',
    output: output === 'file' ? 'download' : output,
    ...(fileName !== undefined && { fileName }),
    html,
  } as never);
  return { ...(result.text !== undefined && { text: result.text }), fileName: result.fileName };
}
