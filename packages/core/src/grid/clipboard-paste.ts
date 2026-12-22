import { GridConfigError, type GridApi } from './create-grid.js';
import { htmlCells, parseClipboardTsv } from './clipboard-text.js';
import { coerceValue, type ValueTypeSpec } from './value-types.js';

export { parseClipboardTsv };

export type ClipboardPasteFormat = 'text' | 'html-sanitized';

export interface ClipboardPasteData {
  readonly text?: string;
  readonly html?: string;
}

export type ClipboardRejectionCode =
  | 'disabled'
  | 'empty'
  | 'too-many-cells'
  | 'too-large'
  | 'out-of-bounds'
  | 'invalid-cells'
  | 'cancelled'
  | 'permission-denied';

export interface ClipboardCellRejection {
  readonly rowIndex: number;
  readonly columnIndex: number;
  readonly columnId: string;
  readonly reason: 'read-only' | 'type-mismatch';
  readonly message: string;
}

export interface ClipboardPasteRejected {
  readonly code: ClipboardRejectionCode;
  /** Polite or assertive live-region text. */
  readonly message: string;
  /** Per-cell reasons, only for 'invalid-cells'. */
  readonly cells: readonly ClipboardCellRejection[];
}

export interface ClipboardPasteOptions {
  /** Default 'text': the HTML flavor is ignored. 'html-sanitized' reads table cells through the grid sanitizer. */
  readonly pasteFormat?: ClipboardPasteFormat;
  /** Default 5000. */
  readonly maxPasteCells?: number;
  /** UTF-8 bytes of the flavor that is read. Default 1048576. */
  readonly maxPasteBytes?: number;
  /** Receives parsed text cells. Return false to cancel or a replacement matrix. */
  readonly onBeforePaste?: (
    cells: readonly (readonly string[])[],
  ) => void | false | readonly (readonly string[])[];
  readonly onPasteRejected?: (event: ClipboardPasteRejected) => void;
  readonly onPasted?: (event: {
    readonly rows: number;
    readonly columns: number;
  }) => void;
  /** Cell types used to validate and convert pasted text. Columns not listed accept any text. */
  readonly columnTypes?: Readonly<Record<string, ValueTypeSpec>>;
  /** Writes a value. All writes run inside one grid batch. */
  readonly setValue: (
    rowIndex: number,
    columnIndex: number,
    value: unknown,
  ) => void;
  /** Cells for which this returns false reject the whole paste. Default: every cell is editable. */
  readonly isCellEditable?: (rowIndex: number, columnIndex: number) => boolean;
  /** Reads the clipboard for `pasteFromClipboard`. Defaults to navigator.clipboard. */
  readonly readClipboard?: () => Promise<ClipboardPasteData>;
}

export interface ClipboardPasteResult {
  readonly ok: boolean;
  readonly message: string;
  readonly rows: number;
  readonly columns: number;
  readonly rejection?: ClipboardPasteRejected;
}

const controlChars =
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩﻿]/gu;

const clean = (text: string): string => text.replace(controlChars, '');
const bytes = (text: string): number => new TextEncoder().encode(text).length;

export interface ClipboardPaste {
  /** Pastes data at the anchor cell. Atomic: nothing is written unless every cell is valid. */
  paste(
    data: ClipboardPasteData,
    anchor: { readonly rowIndex: number; readonly columnIndex: number },
  ): ClipboardPasteResult;
  /** Reads the clipboard and pastes. A denied permission is reported as 'permission-denied'. */
  pasteFromClipboard(anchor: {
    readonly rowIndex: number;
    readonly columnIndex: number;
  }): Promise<ClipboardPasteResult>;
  getShortcuts(): readonly {
    readonly keys: string;
    readonly description: string;
  }[];
}

export function createClipboardPaste<TRow extends object>(
  api: GridApi<TRow>,
  options: ClipboardPasteOptions,
  document: Document = globalThis.document,
): ClipboardPaste {
  if (typeof options?.setValue !== 'function')
    throw new GridConfigError('setValue', 'expected a function');
  const format = options.pasteFormat ?? 'text';
  if (format !== 'text' && format !== 'html-sanitized')
    throw new GridConfigError(
      'pasteFormat',
      'expected "text" or "html-sanitized"',
    );
  const maxCells = options.maxPasteCells ?? 5000;
  const maxBytes = options.maxPasteBytes ?? 1048576;

  const reject = (
    code: ClipboardRejectionCode,
    message: string,
    cells: readonly ClipboardCellRejection[] = [],
  ): ClipboardPasteResult => {
    const rejection = { code, message, cells };
    options.onPasteRejected?.(rejection);
    return { ok: false, message, rows: 0, columns: 0, rejection };
  };

  function paste(
    data: ClipboardPasteData,
    anchor: { readonly rowIndex: number; readonly columnIndex: number },
  ): ClipboardPasteResult {
    // The HTML flavor is read only when explicitly enabled.
    const source =
      format === 'html-sanitized' && data.html ? data.html : (data.text ?? '');
    if (bytes(source) > maxBytes)
      return reject(
        'too-large',
        `Paste rejected: more than ${maxBytes} bytes.`,
      );
    if (!source.trim())
      return reject('empty', 'Paste rejected: the clipboard has no text.');
    let cells =
      format === 'html-sanitized' && data.html
        ? htmlCells(data.html, document)
        : parseClipboardTsv(source);
    cells = cells.map((line) => line.map(clean));
    const count = cells.reduce((sum, line) => sum + line.length, 0);
    if (count > maxCells)
      return reject(
        'too-many-cells',
        `Paste rejected: ${count} cells is more than the limit of ${maxCells}.`,
      );
    if (options.onBeforePaste) {
      const changed = options.onBeforePaste(cells);
      if (changed === false) return reject('cancelled', 'Paste cancelled.');
      if (changed)
        cells = changed.map((line) => line.map((c) => clean(String(c))));
    }
    const columns = api.getColumns();
    const rowCount = api.getVisibleRows().length;
    const width = Math.max(0, ...cells.map((line) => line.length));
    if (
      anchor.rowIndex + cells.length > rowCount ||
      anchor.columnIndex + width > columns.length
    )
      return reject(
        'out-of-bounds',
        'Paste rejected: the data does not fit inside the grid.',
      );
    const writes: { rowIndex: number; columnIndex: number; value: unknown }[] =
      [];
    const problems: ClipboardCellRejection[] = [];
    cells.forEach((line, r) =>
      line.forEach((text, c) => {
        const rowIndex = anchor.rowIndex + r;
        const columnIndex = anchor.columnIndex + c;
        const column = columns[columnIndex];
        if (!column) return;
        if (
          options.isCellEditable &&
          !options.isCellEditable(rowIndex, columnIndex)
        ) {
          problems.push({
            rowIndex,
            columnIndex,
            columnId: column.id,
            reason: 'read-only',
            message: 'This cell is read-only.',
          });
          return;
        }
        const spec = options.columnTypes?.[column.id];
        if (!spec) {
          writes.push({ rowIndex, columnIndex, value: text });
          return;
        }
        const coerced = coerceValue(spec, text);
        if (coerced.ok)
          writes.push({ rowIndex, columnIndex, value: coerced.value });
        else
          problems.push({
            rowIndex,
            columnIndex,
            columnId: column.id,
            reason: 'type-mismatch',
            message: coerced.message,
          });
      }),
    );
    if (problems.length)
      return reject(
        'invalid-cells',
        `Paste rejected: ${problems.length} ${problems.length === 1 ? 'cell is' : 'cells are'} not valid. Nothing was changed.`,
        problems,
      );
    api.batch(() => {
      for (const w of writes)
        options.setValue(w.rowIndex, w.columnIndex, w.value);
    });
    const message = `Pasted ${cells.length} ${cells.length === 1 ? 'row' : 'rows'} by ${width} ${width === 1 ? 'column' : 'columns'}`;
    options.onPasted?.({ rows: cells.length, columns: width });
    return { ok: true, message, rows: cells.length, columns: width };
  }

  async function defaultRead(): Promise<ClipboardPasteData> {
    const clip = (globalThis as { navigator?: Navigator }).navigator?.clipboard;
    if (!clip) throw new Error('Clipboard is unavailable');
    return { text: await clip.readText() };
  }

  return {
    paste,
    async pasteFromClipboard(anchor) {
      let data: ClipboardPasteData;
      try {
        data = await (options.readClipboard ?? defaultRead)();
      } catch {
        return reject(
          'permission-denied',
          'Paste failed: the browser did not allow reading the clipboard. Use the keyboard paste shortcut instead.',
        );
      }
      return paste(data, anchor);
    },
    getShortcuts: () => [
      {
        keys: 'Ctrl+V or Cmd+V',
        description: 'Paste text at the focused cell',
      },
    ],
  };
}
