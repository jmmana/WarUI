import { GridConfigError, type GridApi } from './create-grid.js';
import { formatCellText } from './local-data.js';
import type { CellRange } from './range-selection.js';
import {
  protectSpreadsheetValue,
  type GridFormulaGuardMode,
} from './spreadsheet-formulas.js';

/** Minimal selection source. Both range selection controllers satisfy it. */
export interface ClipboardSelectionSource {
  getSelectedRanges(): readonly CellRange[];
}

export interface ClipboardCellContext<TRow extends object> {
  readonly value: unknown;
  readonly row: TRow;
  readonly columnId: string;
  readonly rowIndex: number;
  readonly columnIndex: number;
}

export interface ClipboardConfig<TRow extends object> {
  /** Defaults to true. */
  readonly enabled?: boolean;
  /** Defaults to false. */
  readonly includeHeaders?: boolean;
  /** Replaces the default typed serializer for a cell. */
  readonly serializeCell?: (context: ClipboardCellContext<TRow>) => string;
  /**
   * Same guard as export, applied to both flavors. 'prefix' (default) prefixes a quote to cells
   * that start with =, +, -, @, tab or carriage return; 'off' disables it. Numbers keep their text.
   */
  readonly formulaGuard?: GridFormulaGuardMode;
}

export interface ClipboardPayload {
  readonly plain: string;
  readonly html: string;
  /** Serialized cells, rows by columns, without headers. */
  readonly cells: readonly (readonly string[])[];
  readonly headers: readonly string[] | undefined;
}

/** A beforeCopy handler returns false to cancel or a partial payload to change it. */
export type BeforeCopyResult =
  void | false | { readonly plain?: string; readonly html?: string };

export interface ClipboardCopied {
  readonly plain: string;
  readonly html: string;
  readonly rowCount: number;
  readonly columnCount: number;
}

export interface ClipboardCopyResult {
  readonly ok: boolean;
  readonly cancelled: boolean;
  /** Polite live-region text, e.g. "Copied 12 rows by 4 columns". */
  readonly message: string;
  readonly plain: string;
  readonly html: string;
  readonly rowCount: number;
  readonly columnCount: number;
}

export interface ClipboardCopyOptions<TRow extends object> {
  readonly selection: ClipboardSelectionSource;
  readonly clipboard?: ClipboardConfig<TRow>;
  /** 'raw' (default) uses typed values, 'formatted' uses formatCell. */
  readonly valueMode?: 'raw' | 'formatted';
  /** Display formatter used in formatted mode. */
  readonly formatCell?: (row: TRow, columnId: string) => string;
  readonly onBeforeCopy?: (payload: ClipboardPayload) => BeforeCopyResult;
  readonly onCopy?: (event: ClipboardCopied) => void;
  /** Writes both formats. Defaults to navigator.clipboard. */
  readonly writeClipboard?: (data: {
    readonly 'text/plain': string;
    readonly 'text/html': string;
  }) => void | PromiseLike<void>;
}

export interface ClipboardCopy {
  copySelection(): Promise<ClipboardCopyResult>;
  /** Handles Ctrl/Cmd+C. Returns true when the key was used. */
  handleKeydown(event: {
    readonly key: string;
    readonly ctrlKey?: boolean;
    readonly metaKey?: boolean;
  }): boolean;
  setValueMode(mode: 'raw' | 'formatted'): void;
  setIncludeHeaders(include: boolean): void;
  /** Shortcut list for a help dialog. */
  getShortcuts(): readonly {
    readonly keys: string;
    readonly description: string;
  }[];
}

/** Quotes a TSV field when it holds a tab, line break or quote. */
export function quoteTsv(text: string): string {
  return /[\t\r\n"]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

const escapeHtml = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/** Default typed serializer: dates as ISO text, numbers and booleans as text, null as empty. */
export function serializeRawValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? '' : value.toISOString();
  if (typeof value === 'number')
    return Number.isFinite(value) ? String(value) : '';
  return formatCellText(value);
}

async function defaultWrite(data: {
  readonly 'text/plain': string;
  readonly 'text/html': string;
}): Promise<void> {
  const nav = (globalThis as { navigator?: Navigator }).navigator;
  const clip = nav?.clipboard;
  if (!clip) throw new Error('Clipboard is unavailable');
  const Item = (globalThis as { ClipboardItem?: typeof ClipboardItem })
    .ClipboardItem;
  if (Item && typeof clip.write === 'function') {
    await clip.write([
      new Item({
        'text/plain': new Blob([data['text/plain']], { type: 'text/plain' }),
        'text/html': new Blob([data['text/html']], { type: 'text/html' }),
      }),
    ]);
    return;
  }
  await clip.writeText(data['text/plain']);
}

/** Copies the selected range as TSV and as an HTML table. */
export function createClipboardCopy<TRow extends object>(
  api: GridApi<TRow>,
  options: ClipboardCopyOptions<TRow>,
): ClipboardCopy {
  if (typeof options?.selection?.getSelectedRanges !== 'function')
    throw new GridConfigError('selection', 'expected a range selection');
  let mode: 'raw' | 'formatted' = options.valueMode ?? 'raw';
  if (mode !== 'raw' && mode !== 'formatted')
    throw new GridConfigError('valueMode', 'expected "raw" or "formatted"');
  let headers = options.clipboard?.includeHeaders === true;
  const enabled = options.clipboard?.enabled !== false;
  const write = options.writeClipboard ?? defaultWrite;
  const guardMode = options.clipboard?.formulaGuard ?? 'prefix';
  if (!['prefix', 'off'].includes(guardMode))
    throw new GridConfigError(
      'clipboard.formulaGuard',
      'expected "prefix" or "off"',
    );
  const guardCell = (text: string, value: unknown): string => {
    // typed numbers, booleans and dates are data, not formulas
    if (
      guardMode === 'off' ||
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      value instanceof Date
    )
      return text;
    const out = protectSpreadsheetValue(text, { formulaGuard: 'prefix' });
    return typeof out === 'string' ? out : text;
  };

  const result = (
    ok: boolean,
    message: string,
    extra: Partial<ClipboardCopyResult> = {},
  ): ClipboardCopyResult => ({
    ok,
    cancelled: false,
    message,
    plain: '',
    html: '',
    rowCount: 0,
    columnCount: 0,
    ...extra,
  });

  async function copySelection(): Promise<ClipboardCopyResult> {
    if (!enabled) return result(false, 'Clipboard copy is disabled');
    const ranges = options.selection.getSelectedRanges();
    if (!ranges.length) return result(false, 'Nothing is selected to copy');
    const cells = new Set<string>();
    let r0 = Infinity;
    let r1 = -1;
    let c0 = Infinity;
    let c1 = -1;
    for (const r of ranges) {
      r0 = Math.min(r0, r.startRow);
      r1 = Math.max(r1, r.endRow);
      c0 = Math.min(c0, r.startColumn);
      c1 = Math.max(c1, r.endColumn);
      for (let i = r.startRow; i <= r.endRow; i++)
        for (let j = r.startColumn; j <= r.endColumn; j++)
          cells.add(`${i},${j}`);
    }
    const rowCount = r1 - r0 + 1;
    const columnCount = c1 - c0 + 1;
    if (cells.size !== rowCount * columnCount)
      return result(
        false,
        'Copy blocked: the selection is not a rectangle. Select one rectangular range.',
      );
    const rows = api.getVisibleRows();
    const columns = api.getColumns();
    const grid: string[][] = [];
    for (let i = r0; i <= r1; i++) {
      const row = rows[i];
      const line: string[] = [];
      for (let j = c0; j <= c1; j++) {
        const column = columns[j];
        if (row === undefined || !column) {
          line.push('');
          continue;
        }
        const value = api.getCellValue(row, column.id);
        const custom = options.clipboard?.serializeCell;
        const text = custom
          ? custom({
              value,
              row,
              columnId: column.id,
              rowIndex: i,
              columnIndex: j,
            })
          : mode === 'formatted' && options.formatCell
            ? options.formatCell(row, column.id)
            : serializeRawValue(value);
        line.push(guardCell(text, value));
      }
      grid.push(line);
    }
    const head = headers
      ? columns
          .slice(c0, c1 + 1)
          .map((c) => guardCell(c.header ?? c.id, c.header ?? c.id))
      : undefined;
    const tsvRows = [...(head ? [head] : []), ...grid];
    const plain = tsvRows.map((r) => r.map(quoteTsv).join('\t')).join('\n');
    const cell = (tag: string, t: string) =>
      `<${tag}>${escapeHtml(t)}</${tag}>`;
    const html =
      '<table>' +
      (head
        ? `<thead><tr>${head.map((t) => cell('th', t)).join('')}</tr></thead>`
        : '') +
      `<tbody>${grid.map((r) => `<tr>${r.map((t) => cell('td', t)).join('')}</tr>`).join('')}</tbody></table>`;
    let final = { plain, html };
    if (options.onBeforeCopy) {
      const changed = options.onBeforeCopy({
        plain,
        html,
        cells: grid,
        headers: head,
      });
      if (changed === false)
        return result(false, 'Copy cancelled', { cancelled: true });
      if (changed)
        final = {
          plain: changed.plain ?? plain,
          html: changed.html ?? html,
        };
    }
    try {
      await write({ 'text/plain': final.plain, 'text/html': final.html });
    } catch {
      return result(
        false,
        'Copy failed: the clipboard is not available',
        final,
      );
    }
    const message = `Copied ${rowCount} ${rowCount === 1 ? 'row' : 'rows'} by ${columnCount} ${columnCount === 1 ? 'column' : 'columns'}`;
    options.onCopy?.({ ...final, rowCount, columnCount });
    return result(true, message, { ...final, rowCount, columnCount });
  }

  return {
    copySelection,
    handleKeydown(event) {
      if (!enabled) return false;
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'c')
        return false;
      void copySelection();
      return true;
    },
    setValueMode(next) {
      if (next !== 'raw' && next !== 'formatted')
        throw new GridConfigError('valueMode', 'expected "raw" or "formatted"');
      mode = next;
    },
    setIncludeHeaders(include) {
      headers = include;
    },
    getShortcuts: () => [
      { keys: 'Ctrl+C or Cmd+C', description: 'Copy the selected range' },
    ],
  };
}
