/* eslint-disable @typescript-eslint/no-base-to-string */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import type { ExportTable } from './exportdata-csv.js';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';

export interface WarDataViewClipboardOptions {
  includeHeaders?: boolean;
  formats?: ('text' | 'html')[];
  values?: 'formatted' | 'raw';
  /** false disables the Ctrl/Cmd+C shortcut. */
  shortcut?: boolean;
}

type Host = any;
const bound = new WeakSet<object>();

const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const plain = (value: unknown): string =>
  String(value ?? '').replace(/[\t\r\n]+/g, ' ');

/** Copies the selected items as tab-separated text and an HTML table. */
export async function copySelection(
  host: Host,
  options: WarDataViewClipboardOptions = {},
): Promise<{ text: string; html: string; rowCount: number } | undefined> {
  const config: WarDataViewClipboardOptions = {
    includeHeaders: true,
    formats: ['text', 'html'],
    values: 'formatted',
    ...host.stateOptions?.clipboard,
    ...options,
  };
  const table = dataViewFeatures.buildExportTable?.(host, {
    scope: 'selection',
    values: config.values,
    format: 'clipboard',
  });
  if (!table || !table.rows.length) return undefined;
  const allowed = host.emit(
    'before-copy',
    { rowCount: table.rows.length },
    { cancelable: true },
  );
  if (allowed === false) return undefined;
  return await computeLines(config, table, host);
}

/** Computes lines for copySelection. */
async function computeLines(config: WarDataViewClipboardOptions, table: ExportTable, host: any) {
  const lines = [
    ...(config.includeHeaders ? [table.headers] : []),
    ...table.rows,
  ];
  const text = lines.map((row) => row.map(plain).join('\t')).join('\n');
  const head = config.includeHeaders
    ? `<thead><tr>${table.headers.map((h: string) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>`
    : '';
  const html = `<table>${head}<tbody>${table.rows
    .map(
      (row: unknown[]) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`
    )
    .join('')}</tbody></table>`;
  const clipboard = globalThis.navigator?.clipboard;
  const wantsHtml = config.formats?.includes('html');
  if (clipboard) {
    if (wantsHtml && typeof ClipboardItem !== 'undefined' && clipboard.write)
      await clipboard.write([
        new ClipboardItem({
          'text/plain': new Blob([text], { type: 'text/plain' }),
          'text/html': new Blob([html], { type: 'text/html' }),
        }),
      ]);
    else await clipboard.writeText(text);
  }
  host.emit('copied', { rowCount: table.rows.length, text });
  return { text, html, rowCount: table.rows.length };
}

/** Binds Ctrl/Cmd+C on the host once. */
export function syncClipboard(host: Host): void {
  const config = host.stateOptions?.clipboard as
    WarDataViewClipboardOptions | undefined;
  if (!config || config.shortcut === false || bound.has(host)) return;
  bound.add(host);
  host.addEventListener('keydown', (event: KeyboardEvent) => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'c')
      return;
    const target = event.composedPath()[0] as HTMLElement;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName ?? '')) return;
    if (host.getRootNode?.().getSelection?.()?.toString()) return;
    if (!host.selectedKeys.length) return;
    event.preventDefault();
    void copySelection(host);
  });
}

registerDataViewFeatures({ copySelection, syncClipboard });
