/** Workbook commands: rows, columns, sheets and freezing. */
import type { SheetState } from '@warlockcode/warui-core/spreadsheet/model';
import type { SheetOperation } from '@warlockcode/warui-core/spreadsheet/operations';
import { getNextShown } from './spreadsheet-layout.js';
import type { SpreadsheetUi } from './spreadsheet-ui.js';

export type RowCommand =
  | 'insertRow'
  | 'insertColumn'
  | 'deleteRows'
  | 'deleteColumns'
  | 'hideRows'
  | 'hideColumns'
  | 'showAll'
  | 'freeze'
  | 'sortAscending'
  | 'sortDescending';

export type SheetCommand = 'add' | 'remove' | 'rename' | 'move';

const getSpan = (from: number, to: number): number[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Hiding, showing and freezing change only the layout of the sheet. */
function getLayoutOperations(
  ui: SpreadsheetUi,
  command: RowCommand,
): SheetOperation[] {
  const sheet = ui.session.sheet;
  const { meta } = sheet;
  const r = ui.session.range;
  const { active } = ui.session.selection;
  const merge = (a: readonly number[], b: number[]) => [
    ...new Set([...a, ...b]),
  ];
  const change =
    command === 'hideRows'
      ? { hiddenRows: merge(meta.hiddenRows, getSpan(r.top, r.bottom)) }
      : command === 'hideColumns'
        ? { hiddenColumns: merge(meta.hiddenColumns, getSpan(r.left, r.right)) }
        : command === 'showAll'
          ? { hiddenRows: [], hiddenColumns: [] }
          : meta.frozenRows || meta.frozenColumns
            ? { frozenRows: 0, frozenColumns: 0 }
            : { frozenRows: active.row, frozenColumns: active.column };
  return [{ type: 'meta', sheet, meta: change }];
}

/** Moves the selection from what was just hidden to the nearest shown cell. */
function applyShownSelection(ui: SpreadsheetUi, command: RowCommand): void {
  const r = ui.session.range;
  const { active } = ui.session.selection;
  const row = command === 'hideRows';
  const axis = row ? ui.layout.rows : ui.layout.columns;
  const after = getNextShown(axis, row ? r.bottom : r.right, 1);
  const to = axis.hidden.has(after)
    ? getNextShown(axis, row ? r.top : r.left, -1)
    : after;
  ui.session.select(row ? { ...active, row: to } : { ...active, column: to });
}

/** Structure and sorting use code that loads with the tools. */
export async function handleRowCommand(
  ui: SpreadsheetUi,
  command: RowCommand,
): Promise<boolean> {
  if (ui.host.readonly) return false;
  if (/^(hide|show|freeze)/.test(command)) {
    const done = ui.session.commit(getLayoutOperations(ui, command), 'layout');
    if (done && command.startsWith('hide')) applyShownSelection(ui, command);
    return done;
  }
  const tools = await ui.loadTools();
  if (!tools) return false;
  if (ui.session.sheet.meta.protected) {
    ui.say(ui.text('lockedCell'));
    return false;
  }
  if (command === 'sortAscending' || command === 'sortDescending')
    return tools.sortSelection(ui, command === 'sortDescending');
  const r = ui.session.range;
  const row = command === 'insertRow' || command === 'deleteRows';
  const at = row ? r.top : r.left;
  const kind = command.startsWith('insert') ? 'insert' : 'delete';
  const count = (row ? r.bottom - r.top : r.right - r.left) + 1;
  return ui.session.commit(
    tools.changeStructure(ui.session.book, ui.session.sheet, {
      axis: row ? 'row' : 'column',
      kind,
      at,
      count,
    }),
    'structure',
  );
}

/** Runs a command that adds, renames, moves or removes a sheet. */
export async function handleSheetCommand(
  ui: SpreadsheetUi,
  command: SheetCommand,
  sheet: SheetState = ui.session.sheet,
  argument?: string | number,
): Promise<boolean> {
  if (ui.host.readonly) return false;
  const tools = await ui.loadTools();
  if (!tools) return false;
  const { book } = ui.session;
  const operations =
    command === 'add'
      ? tools.addSheet(
          book,
          (argument as string | undefined) ??
            `${ui.text('sheet')} ${book.sheets.length + 1}`,
        )
      : command === 'remove'
        ? tools.removeSheet(book, sheet)
        : command === 'rename'
          ? tools.renameSheet(book, sheet, String(argument))
          : tools.moveSheet(book, sheet, Number(argument));
  const done = ui.session.commit(operations, 'sheet');
  if (done && command === 'add') ui.session.showSheet(book.sheets.length);
  return done;
}
