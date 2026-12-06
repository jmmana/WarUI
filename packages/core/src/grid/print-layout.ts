/**
 * GRID-A20-F14: print layout. Builds a separate, non-virtualized table with
 * every scoped row, print CSS, an optional preview dialog and the print
 * lifecycle. The grid itself is never modified, so its scroll, viewport and
 * virtualization state survive; only page scroll offsets are restored.
 */
import type { ColumnDef, GridApi } from './create-grid.js';
import {
  resolveColumns,
  resolveExportValue,
  type GridExportScope,
} from './csv-export.js';
import { createGridCspStyles } from './csp-styles.js';
import {
  buildHeaderMatrix,
  type ExportHeaderGroup,
  type ExportHeaderGroupMode,
  type ExportHeaderMerge,
} from './export-headers.js';
import { localeDirection } from './export-locale.js';
import type { SensitiveColumns } from './sensitive-columns.js';

export interface GridPrintOptions {
  /** Rows to print; same values as export. Default `visible` (the sorted and filtered model, never only the viewport). */
  readonly scope?: GridExportScope;
  /** Caption of the print table. */
  readonly title?: string;
  /** Adds `break-inside: avoid` to rows. Default false. */
  readonly avoidRowBreaks?: boolean;
  /** Shows the layout in a modal dialog with Print and Close buttons first. */
  readonly preview?: boolean;
  /** Draws cell borders. Default true. */
  readonly showGridLines?: boolean;
  /** Above this many rows a confirmation shows the row count first. Default 5000. */
  readonly largeRowThreshold?: number;
  /** Custom confirmation for large prints; defaults to `window.confirm`. */
  readonly confirm?: (message: string, rowCount: number) => boolean;
  /** Overrides the `<th>` labels, columns and grouped headers like export. */
  readonly columns?: readonly string[];
  readonly includeHiddenColumns?: boolean;
  readonly headerGroups?: readonly ExportHeaderGroup[];
  readonly headerGroupMode?: ExportHeaderGroupMode;
  /** Locale for `dir` and `lang`; defaults to the grid locale. */
  readonly locale?: string;
  /** Applies sensitive column rules (drop or mask), as export does. */
  readonly sensitive?: SensitiveColumns;
  /** Labels for the preview buttons. */
  readonly labels?: { readonly print?: string; readonly close?: string; readonly preview?: string };
  /** Milliseconds to wait for `afterprint` after `window.print()` returns. Default 1000. */
  readonly afterPrintTimeoutMs?: number;
  /** CSP nonce for the generated style when constructable sheets are unavailable. */
  readonly cspNonce?: string;
  /** Injectable window (tests). Defaults to the global window. */
  readonly window?: Window & typeof globalThis;
}

export interface GridPrintResult {
  readonly rowCount: number;
  /** False when the user declined the large-print confirmation, or closed the preview without printing. */
  readonly printed: boolean;
  readonly cancelled: boolean;
}

export interface GridBeforePrintEvent {
  readonly scope: GridExportScope;
  readonly rowCount: number;
  readonly preview: boolean;
}

export interface GridAfterPrintEvent extends GridBeforePrintEvent {
  readonly printed: boolean;
}

export interface PrintTableModel {
  readonly title: string | undefined;
  readonly dir: 'ltr' | 'rtl';
  readonly lang: string | undefined;
  readonly headerRows: readonly (readonly string[])[];
  readonly merges: readonly ExportHeaderMerge[];
  readonly rows: readonly (readonly string[])[];
}

export const DEFAULT_LARGE_ROW_THRESHOLD = 5000;
const ROOT_ATTR = 'data-grid-print-host';

type PrintSource<TRow extends object> = Pick<
  GridApi<TRow>,
  'getColumns' | 'getCellValue'
>;

function text(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? '' : value.toISOString();
  if (typeof value === 'object') return JSON.stringify(value) ?? '';
  if (typeof value === 'string') return value;
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  )
    return String(value);
  return '';
}

/** Builds the print table model from scoped rows: exportable columns, formatted values, header matrix. */
export function buildPrintModel<TRow extends object>(
  grid: PrintSource<TRow>,
  rows: readonly TRow[],
  options: GridPrintOptions = {},
  gridLocale?: string,
): PrintTableModel {
  const source = options.sensitive
    ? options.sensitive.exportGrid(grid)
    : grid;
  const columns: readonly ColumnDef<TRow>[] = resolveColumns(
    source.getColumns(),
    {
      ...(options.columns && { columns: options.columns }),
      ...(options.includeHiddenColumns !== undefined && {
        includeHiddenColumns: options.includeHiddenColumns,
      }),
    },
  );
  const matrix = buildHeaderMatrix(
    columns.map((column) => ({
      id: column.id,
      label: column.exportHeader ?? column.header ?? column.id,
    })),
    options,
    true,
  );
  const body = rows.map((row) =>
    columns.map((column) => {
      try {
        const value = source.getCellValue(row, column.id);
        return text(
          resolveExportValue(
            { row, column, value, format: 'csv' },
            'formatted',
          ),
        );
      } catch {
        return '';
      }
    }),
  );
  const locale = options.locale ?? gridLocale;
  return {
    title: options.title,
    dir: locale ? localeDirection(locale) : 'ltr',
    lang: locale,
    headerRows: matrix.rows,
    merges: matrix.merges,
    rows: body,
  };
}

/** Print CSS. Trusted, generated; contains no user input. */
export function printCss(options: GridPrintOptions = {}): string {
  const lines = options.showGridLines === false ? 'none' : '1px solid #000';
  return `
[${ROOT_ATTR}] { display: none; }
[data-grid-print-preview][open] { display: flex; }
[data-grid-print-preview] [${ROOT_ATTR}] { display: block; }
.wg-print-root { color-scheme: light; background: #fff; color: #000; font: 12pt/1.3 sans-serif; }
.wg-print-root table { border-collapse: collapse; inline-size: 100%; }
.wg-print-root caption { font-weight: 700; text-align: start; padding-block-end: 0.5em; caption-side: top; }
.wg-print-root thead { display: table-header-group; }
.wg-print-root tfoot { display: table-footer-group; }
.wg-print-root th, .wg-print-root td { border: ${lines}; padding: 2px 6px; text-align: start; background: #fff; color: #000; }
.wg-print-root th { font-weight: 700; }
${options.avoidRowBreaks ? '.wg-print-root tr { break-inside: avoid; page-break-inside: avoid; }' : ''}
[data-grid-print-preview] { flex-direction: column; inline-size: min(90vw, 60rem); max-block-size: 90vh; padding: 0; border: 1px solid #666; background: #fff; color: #000; }
.wg-print-bar { display: flex; gap: 0.5rem; padding: 0.5rem; justify-content: flex-end; border-block-end: 1px solid #ccc; }
.wg-print-scroll { overflow: auto; padding: 1rem; }
@media print {
  html, body { background: #fff !important; color: #000 !important; }
  body > *:not([${ROOT_ATTR}]) { display: none !important; }
  [${ROOT_ATTR}] { display: block !important; }
  [data-grid-print-preview] { position: static !important; inset: auto !important; inline-size: auto !important; max-inline-size: none !important; max-block-size: none !important; block-size: auto !important; overflow: visible !important; border: 0 !important; display: block !important; }
  [data-grid-print-preview] .wg-print-bar { display: none !important; }
  .wg-print-scroll { overflow: visible !important; padding: 0 !important; }
  [data-grid-print-preview]::backdrop { display: none; }
}
`;
}

/** Builds the print DOM (a wrapper holding the table) from a model. */
export function renderPrintTable(
  doc: Document,
  model: PrintTableModel,
): HTMLElement {
  const root = doc.createElement('div');
  root.className = 'wg-print-root';
  root.setAttribute(ROOT_ATTR, '');
  root.dir = model.dir;
  if (model.lang) root.lang = model.lang;
  const table = doc.createElement('table');
  if (model.title) {
    const caption = doc.createElement('caption');
    caption.textContent = model.title;
    table.append(caption);
  }
  const head = doc.createElement('thead');
  const spans = new Map<string, ExportHeaderMerge>();
  const covered = new Set<string>();
  for (const merge of model.merges) {
    spans.set(`${merge.firstRow}:${merge.firstColumn}`, merge);
    for (let r = merge.firstRow; r <= merge.lastRow; r++)
      for (let c = merge.firstColumn; c <= merge.lastColumn; c++)
        if (r !== merge.firstRow || c !== merge.firstColumn)
          covered.add(`${r}:${c}`);
  }
  model.headerRows.forEach((labels, r) => {
    const tr = doc.createElement('tr');
    labels.forEach((label, c) => {
      if (covered.has(`${r}:${c}`)) return;
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      const merge = spans.get(`${r}:${c}`);
      if (merge) {
        if (merge.lastColumn > merge.firstColumn)
          th.colSpan = merge.lastColumn - merge.firstColumn + 1;
        if (merge.lastRow > merge.firstRow)
          th.rowSpan = merge.lastRow - merge.firstRow + 1;
      }
      tr.append(th);
    });
    head.append(tr);
  });
  const body = doc.createElement('tbody');
  for (const cells of model.rows) {
    const tr = doc.createElement('tr');
    for (const value of cells) {
      const td = doc.createElement('td');
      td.textContent = value;
      tr.append(td);
    }
    body.append(tr);
  }
  table.append(head, body);
  root.append(table);
  return root;
}

interface ScrollMemo {
  readonly element: Element;
  readonly top: number;
  readonly left: number;
}

function rememberScroll(doc: Document): ScrollMemo[] {
  const memo: ScrollMemo[] = [];
  for (const element of doc.querySelectorAll('*')) {
    if (element.scrollTop || element.scrollLeft)
      memo.push({
        element,
        top: element.scrollTop,
        left: element.scrollLeft,
      });
  }
  return memo;
}

export interface PrintRuntime<TRow extends object> {
  readonly grid: PrintSource<TRow>;
  readonly getRows: (scope: GridExportScope) => readonly TRow[];
  readonly gridLocale?: string;
  readonly emitBefore: (event: GridBeforePrintEvent) => void;
  readonly emitAfter: (event: GridAfterPrintEvent) => void;
}

/** Runs the print lifecycle. The promise settles after `afterPrint`. */
export async function runPrint<TRow extends object>(
  runtime: PrintRuntime<TRow>,
  options: GridPrintOptions = {},
): Promise<GridPrintResult> {
  const win =
    options.window ??
    (typeof window === 'undefined' ? undefined : (window));
  if (!win) throw new Error('print() requires a browser window.');
  const doc = win.document;
  const scope = options.scope ?? 'visible';
  const preview = options.preview === true;
  const rows = runtime.getRows(scope);
  const rowCount = rows.length;
  const threshold = options.largeRowThreshold ?? DEFAULT_LARGE_ROW_THRESHOLD;
  if (rowCount > threshold) {
    const message = `Print ${rowCount} rows?`;
    const ok = options.confirm
      ? options.confirm(message, rowCount)
      : win.confirm(message);
    if (!ok) return { rowCount, printed: false, cancelled: true };
  }
  const model = buildPrintModel(runtime.grid, rows, options, runtime.gridLocale);
  const event = { scope, rowCount, preview };
  const opener = doc.activeElement as HTMLElement | null;
  const scrolls = rememberScroll(doc);
  const pageX = win.scrollX;
  const pageY = win.scrollY;
  const styles = createGridCspStyles(doc, {
    styleInjection: 'constructable',
    ...(options.cspNonce !== undefined && { cspNonce: options.cspNonce }),
  });
  let fallbackStyle: HTMLStyleElement | undefined;
  const css = printCss(options);
  styles.replace(css);
  if (styles.strategy === 'external') {
    fallbackStyle = doc.createElement('style');
    fallbackStyle.textContent = css;
    doc.head.append(fallbackStyle);
  }
  runtime.emitBefore(event);
  const table = renderPrintTable(doc, model);
  let printed = false;
  let dialog: HTMLDialogElement | undefined;
  const mount = () => {
    if (!preview) {
      doc.body.append(table);
      return;
    }
    dialog = doc.createElement('dialog');
    dialog.setAttribute('data-grid-print-preview', '');
    dialog.setAttribute('aria-label', options.labels?.preview ?? 'Print preview');
    const bar = doc.createElement('div');
    bar.className = 'wg-print-bar';
    const printButton = doc.createElement('button');
    printButton.type = 'button';
    printButton.textContent = options.labels?.print ?? 'Print';
    const closeButton = doc.createElement('button');
    closeButton.type = 'button';
    closeButton.textContent = options.labels?.close ?? 'Close';
    bar.append(printButton, closeButton);
    const scroll = doc.createElement('div');
    scroll.className = 'wg-print-scroll';
    scroll.append(table);
    dialog.append(bar, scroll);
    doc.body.append(dialog);
    return { printButton, closeButton, dialog };
  };
  const parts = mount();

  const cleanup = () => {
    dialog?.remove();
    table.remove();
    fallbackStyle?.remove();
    styles.dispose();
    for (const { element, top, left } of scrolls) {
      element.scrollTop = top;
      element.scrollLeft = left;
    }
    win.scrollTo(pageX, pageY);
    if (opener && opener.isConnected) opener.focus();
  };
  const finish = (): GridPrintResult => {
    cleanup();
    runtime.emitAfter({ ...event, printed });
    return { rowCount, printed, cancelled: !printed };
  };

  /** Calls window.print and resolves once afterprint fires, or after the fallback delay. */
  const callPrint = () =>
    new Promise<void>((resolve) => {
      let done = false;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const end = () => {
        if (done) return;
        done = true;
        win.removeEventListener('afterprint', end);
        if (timer !== undefined) clearTimeout(timer);
        resolve();
      };
      win.addEventListener('afterprint', end);
      try {
        win.print();
      } finally {
        printed = true;
        timer = setTimeout(end, options.afterPrintTimeoutMs ?? 1000);
      }
    });

  if (!preview || !parts) {
    try {
      await callPrint();
    } finally {
      // always restore, also when print throws
    }
    return finish();
  }

  return new Promise<GridPrintResult>((resolve) => {
    const { printButton, closeButton, dialog: dlg } = parts;
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
    printButton.focus();
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      dlg.removeEventListener('keydown', onKey);
      resolve(finish());
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab') {
        const first = printButton;
        const last = closeButton;
        const active = doc.activeElement;
        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        } else if (active !== first && active !== last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    dlg.addEventListener('keydown', onKey);
    dlg.addEventListener('cancel', (e) => {
      e.preventDefault();
      close();
    });
    printButton.addEventListener('click', () => {
      void callPrint();
    });
    closeButton.addEventListener('click', close);
  });
}
