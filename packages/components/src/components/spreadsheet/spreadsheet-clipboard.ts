/** Copy, cut and paste through the clipboard events of the grid. */
import {
  cellKey,
  type CellRect,
} from '@warlockcode/warui-core/spreadsheet/address';
import {
  readClipboard,
  toHtmlTable,
  toTsv,
} from '@warlockcode/warui-core/spreadsheet/clipboard';
import {
  clearRange,
  eachCell,
  movedContent,
  withContent,
  writeBlock,
} from '@warlockcode/warui-core/spreadsheet/editing';
import { parseEntry } from '@warlockcode/warui-core/spreadsheet/input';
import type { WarSheetCell } from '@warlockcode/warui-core/spreadsheet/model';
import type { SheetOperation } from '@warlockcode/warui-core/spreadsheet/operations';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

interface Copied {
  readonly text: string;
  readonly rect: CellRect;
  readonly cells: readonly (readonly (WarSheetCell | undefined)[])[];
  readonly cut: boolean;
}

/** What this page copied last, to keep formulas and styles when pasted back. */
const copied = new WeakMap<SpreadsheetUi, Copied>();

/** Writes the selection to the clipboard as TSV and as an HTML table. */
export function handleCopy(
  ui: SpreadsheetUi,
  event: ClipboardEvent,
  cut: boolean,
): void {
  if (ui.editor || !event.clipboardData) return;
  const rect = ui.session.range;
  const texts: string[][] = [];
  const cells: (WarSheetCell | undefined)[][] = [];
  eachCell(ui.session.sheet, rect, (row, column) => {
    const r = row - rect.top;
    (texts[r] ??= []).push(ui.session.text(row, column));
    (cells[r] ??= []).push(ui.session.sheet.cells.get(cellKey(row, column)));
  });
  const text = toTsv(texts);
  event.clipboardData.setData('text/plain', text);
  event.clipboardData.setData('text/html', toHtmlTable(texts));
  event.preventDefault();
  copied.set(ui, { text, rect, cells, cut: cut && ui.editableRange() });
  ui.say(ui.text('copied'));
}

/** Pasting our own copy: cells with their styles, formulas moved with them. */
function getCopiedOperations(ui: SpreadsheetUi, own: Copied): SheetOperation[] {
  const at = ui.session.range;
  const height = own.cells.length;
  const width = own.cells[0]!.length;
  const times = (size: number, span: number) =>
    span % size === 0 ? span / size : 1;
  const rows = own.cut ? 1 : times(height, at.bottom - at.top + 1);
  const columns = own.cut ? 1 : times(width, at.right - at.left + 1);
  const block = Array.from({ length: height * rows }, (_, r) =>
    Array.from({ length: width * columns }, (_, c) => {
      const cell = own.cells[r % height]![c % width];
      return own.cut
        ? cell
        : movedContent(
            cell,
            at.top + r - own.rect.top - (r % height),
            at.left + c - own.rect.left - (c % width),
          );
    }),
  );
  const cleared = own.cut ? clearRange(ui.session.sheet, own.rect) : [];
  return [
    ...cleared,
    ...writeBlock(ui.session.sheet, { row: at.top, column: at.left }, block),
  ];
}

/** Pasting text from elsewhere: each entry is read as if it were typed. */
function getTextOperations(
  ui: SpreadsheetUi,
  rows: string[][],
): SheetOperation[] {
  const { sheet, format } = ui.session;
  const at = ui.session.range;
  const block = rows.map((line, r) =>
    line.map((text, c) => {
      const old = sheet.cells.get(cellKey(at.top + r, at.left + c));
      // Formulas of another program are pasted as text.
      const entry = text.startsWith('=')
        ? { v: text }
        : parseEntry(text, format, old?.s);
      return withContent(old, entry);
    }),
  );
  return writeBlock(sheet, { row: at.top, column: at.left }, block);
}

/** Writes the clipboard block at the selection, without running any pasted markup. */
export function handlePaste(ui: SpreadsheetUi, event: ClipboardEvent): void {
  if (ui.editor || !event.clipboardData) return;
  event.preventDefault();
  if (!ui.editableRange()) return ui.say(ui.text('lockedCell'));
  const text = event.clipboardData.getData('text/plain').replace(/\r\n/g, '\n');
  const own = copied.get(ui);
  const same = own && own.text === text.replace(/\n$/, '');
  const rows = same
    ? []
    : readClipboard(
        event.clipboardData.getData('text/html'),
        text,
        ui.host.ownerDocument,
      );
  if (!same && !rows.length) return;
  const at = ui.session.range;
  if (
    !ui.session.commit(
      same ? getCopiedOperations(ui, own) : getTextOperations(ui, rows),
      'paste',
    )
  )
    return;
  const height = same ? own.cells.length : rows.length;
  const width = same
    ? own.cells[0]!.length
    : Math.max(...rows.map((r) => r.length));
  ui.session.selectRect({
    top: at.top,
    left: at.left,
    bottom: Math.max(at.bottom, at.top + height - 1),
    right: Math.max(at.right, at.left + width - 1),
  });
  if (own?.cut) copied.delete(ui);
}
