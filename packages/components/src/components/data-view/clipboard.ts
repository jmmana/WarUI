/* eslint-disable @typescript-eslint/no-base-to-string */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { syncClipboardText } from './clipboardwrite.js';
import { emitMessage } from './statesay.js';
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

/** A value with tabs, line breaks or a leading quote is quoted, so it stays one cell. */
const getCellText = (value: unknown): string => {
  const text = String(value ?? '');
  return /[\t\r\n]|^"/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** Copies the selected items as tab-separated text and an HTML table. */
async function handleCopySelection(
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
  // A listener may change or replace the headers and rows, or cancel.
  const detail = { rowCount: table.rows.length, headers: table.headers, rows: table.rows };
  if (host.emit('before-copy', detail, { cancelable: true }) === false) return undefined;
  return applyCopy(host, config, detail.headers, detail.rows);
}

/** Builds the two payloads, writes them and says how it went. */
async function applyCopy(
  host: Host,
  config: WarDataViewClipboardOptions,
  headers: string[],
  rows: unknown[][],
): Promise<{ text: string; html: string; rowCount: number } | undefined> {
  const lines = [...(config.includeHeaders ? [headers] : []), ...rows];
  const text = lines.map((row) => row.map(getCellText).join('\t')).join('\n');
  const cells = (row: unknown[], tag: string): string =>
    `<tr>${row.map((cell) => `<${tag}>${escapeHtml(cell)}</${tag}>`).join('')}</tr>`;
  const head = config.includeHeaders ? `<thead>${cells(headers, 'th')}</thead>` : '';
  const html = `<table>${head}<tbody>${rows.map((row) => cells(row, 'td')).join('')}</tbody></table>`;
  try {
    await syncClipboardText({ text, html: config.formats?.includes('html') ? html : undefined });
  } catch (error) {
    host.emit('copy-error', { message: (error as Error).message });
    emitMessage(host, 'copyFailed', 'Copy failed');
    return undefined;
  }
  host.emit('copied', { rowCount: rows.length, text });
  emitMessage(host, 'copied', 'Copied {n} rows', { n: rows.length });
  return { text, html, rowCount: rows.length };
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
    void handleCopySelection(host);
  });
}

export { handleCopySelection as copySelection };

registerDataViewFeatures({ copySelection: handleCopySelection, syncClipboard });
