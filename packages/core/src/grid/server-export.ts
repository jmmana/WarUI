/**
 * GRID-A20-F52: server-side export. The grid describes the visible view as a
 * plain state object and posts it to the app's endpoint; the server builds the
 * PDF, Excel or CSV (optionally merged into an existing document) and the
 * file is handed to the user. WarGrid defines the state and the client call.
 */
export interface ServerExportColumn {
  readonly id: string;
  readonly header: string;
  readonly width?: number;
}

export interface ServerExportState {
  readonly version: 1;
  /** Visible columns in display order. */
  readonly columns: readonly ServerExportColumn[];
  readonly sort: readonly { readonly columnId: string; readonly direction: 'asc' | 'desc' }[];
  readonly groupBy: readonly string[];
  /** The app's own filter or query description, passed through unchanged. */
  readonly filter?: unknown;
  /** `query`: the server re-runs the query; `rows`: the visible rows are sent. */
  readonly mode: 'query' | 'rows';
  readonly rows?: readonly unknown[];
  readonly rowCount: number;
}

export interface ServerExportOptions {
  readonly url: string;
  readonly format: 'pdf' | 'xlsx' | 'csv' | (string & {});
  /** Sent unchanged, for example `{ appendTo: 'contract-123', position: 'end' }`. */
  readonly merge?: unknown;
  readonly headers?: Readonly<Record<string, string>>;
  /** Send the visible rows (default) or only the view description (`query`). */
  readonly mode?: 'query' | 'rows';
  readonly filter?: unknown;
  readonly fileName?: string;
  readonly signal?: AbortSignal;
  /** Default: global `fetch`. */
  readonly fetch?: typeof fetch;
  /** Hands the file over; default downloads it in the browser. */
  readonly deliver?: (blob: Blob, fileName: string) => void;
  /** Maximum rows sent in `rows` mode. Default 100,000. */
  readonly maxRows?: number;
}

export interface ServerExportStartEvent {
  readonly url: string;
  readonly format: string;
  readonly state: ServerExportState;
}

export type ServerExportEndEvent =
  | { readonly url: string; readonly format: string; readonly ok: true; readonly fileName: string; readonly bytes: number }
  | { readonly url: string; readonly format: string; readonly ok: false; readonly error: Error };

export class ServerExportError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ServerExportError';
  }
}

export interface ServerExportGrid {
  getColumns(): readonly { readonly id: string; readonly header?: string; readonly hidden?: boolean; readonly width?: number; readonly utility?: unknown }[];
  getSortModel(): readonly { readonly columnId: string; readonly direction: 'asc' | 'desc' }[];
  getGroupBy(): readonly string[];
  getVisibleRows(): readonly unknown[];
}

export function buildExportState(
  grid: ServerExportGrid,
  options: Pick<ServerExportOptions, 'mode' | 'filter' | 'maxRows'> = {},
): ServerExportState {
  const mode = options.mode ?? 'rows';
  const visible = grid.getVisibleRows();
  const limit = options.maxRows ?? 100_000;
  if (mode === 'rows' && visible.length > limit)
    throw new RangeError(`Too many rows to send (${visible.length} > ${limit}); use mode "query" or raise maxRows.`);
  return {
    version: 1,
    columns: grid
      .getColumns()
      .filter((column) => column.hidden !== true && column.utility === undefined)
      .map((column) => ({
        id: column.id,
        header: column.header ?? column.id,
        ...(column.width !== undefined && { width: column.width }),
      })),
    sort: grid.getSortModel().map(({ columnId, direction }) => ({ columnId, direction })),
    groupBy: [...grid.getGroupBy()],
    ...(options.filter !== undefined && { filter: options.filter }),
    mode,
    ...(mode === 'rows' && { rows: visible }),
    rowCount: visible.length,
  };
}

function fileNameFrom(response: Response, fallback: string): string {
  const disposition = response.headers.get('content-disposition') ?? '';
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/iu.exec(disposition);
  if (!match?.[1]) return fallback;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export async function runServerExport(
  state: ServerExportState,
  options: ServerExportOptions,
  hooks: {
    readonly start?: (event: ServerExportStartEvent) => void;
    readonly end?: (event: ServerExportEndEvent) => void;
  } = {},
): Promise<{ readonly blob: Blob; readonly fileName: string; readonly status: number }> {
  const doFetch = options.fetch ?? globalThis.fetch;
  hooks.start?.({ url: options.url, format: options.format, state });
  try {
    const response = await doFetch(options.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: '*/*', ...options.headers },
      body: JSON.stringify({
        format: options.format,
        state,
        ...(options.merge !== undefined && { merge: options.merge }),
      }),
      ...(options.signal && { signal: options.signal }),
    });
    if (!response.ok)
      throw new ServerExportError(`The export server answered ${response.status} ${response.statusText}`.trim(), response.status);
    const blob = await response.blob();
    const fileName = options.fileName ?? fileNameFrom(response, `export.${options.format}`);
    (options.deliver ?? downloadServerFile)(blob, fileName);
    hooks.end?.({ url: options.url, format: options.format, ok: true, fileName, bytes: blob.size });
    return { blob, fileName, status: response.status };
  } catch (error) {
    const failure =
      error instanceof ServerExportError
        ? error
        : new ServerExportError(error instanceof Error ? error.message : 'The export request failed.');
    hooks.end?.({ url: options.url, format: options.format, ok: false, error: failure });
    throw failure;
  }
}

function downloadServerFile(blob: Blob, fileName: string): void {
  if (typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  try {
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
