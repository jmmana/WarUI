/**
 * The state behind one spreadsheet: the workbook, its calculation engine, the
 * history and the selection. No DOM.
 */
import { createHistoryEngine } from '@warlockcode/warui-core/grid/history-engine';
import { isSheetError } from '@warlockcode/warui-core/grid/sheet-errors';
import type { Scalar } from '@warlockcode/warui-core/grid/sheet-functions';
import {
  cellKey,
  formatAddress,
  formatRect,
  keyColumn,
  keyRow,
  rectOf,
  type CellPoint,
  type CellRect,
} from '@warlockcode/warui-core/spreadsheet/address';
import { expandToMerges } from '@warlockcode/warui-core/spreadsheet/editing';
import type { CalculationEngine } from '@warlockcode/warui-core/spreadsheet/engine';
import { displayText } from '@warlockcode/warui-core/spreadsheet/format';
import type { EntryOptions } from '@warlockcode/warui-core/spreadsheet/input';
import type {
  BookState,
  SheetState,
  WarWorkbook,
} from '@warlockcode/warui-core/spreadsheet/model';
import {
  applyOperations,
  type SheetOperation,
} from '@warlockcode/warui-core/spreadsheet/operations';
import {
  readWorkbook,
  writeWorkbook,
} from '@warlockcode/warui-core/spreadsheet/workbook';
import type {
  WarSpreadsheetChangeDetail,
  WarSpreadsheetChangeReason,
  WarSpreadsheetSelectionDetail,
} from './spreadsheet-types.js';
import { changeDetail } from './spreadsheet-changes.js';

export interface SessionHost {
  /** Says what changed; false cancels it. */
  accept(detail: WarSpreadsheetChangeDetail): boolean;
  /** Something visible changed. */
  changed(): void;
  /** Loads the calculation engine. */
  needEngine(): void;
}

interface Selection {
  active: CellPoint;
  anchor: CellPoint;
  focus: CellPoint;
}

interface Entry {
  readonly redo: readonly SheetOperation[];
  readonly undo: readonly SheetOperation[];
}

const origin = { row: 0, column: 0 };

export class SpreadsheetSession {
  book: BookState = readWorkbook(null);
  engine?: CalculationEngine;
  format: EntryOptions = { locale: 'en-US', currency: 'USD' };
  #active = 0;
  #selections = new WeakMap<SheetState, Selection>();
  #history = createHistoryEngine({ limit: 200 });
  #version = 0;

  constructor(readonly host: SessionHost) {
    this.#history.register<Entry>('operations', {
      undo: (entry) => void this.#replay(entry.undo, 'undo'),
      redo: (entry) => void this.#replay(entry.redo, 'redo'),
    });
  }

  get sheet(): SheetState {
    return this.book.sheets[this.#active]!;
  }

  get sheetIndex(): number {
    return this.#active;
  }

  /** Grows with every change, for caches. */
  get version(): number {
    return this.#version;
  }

  get canUndo(): boolean {
    return this.#history.canUndo();
  }

  get canRedo(): boolean {
    return this.#history.canRedo();
  }

  load(value: WarWorkbook | null | undefined): void {
    this.book = readWorkbook(value);
    this.#active = Math.min(
      Math.max(value?.activeSheet ?? 0, 0),
      this.book.sheets.length - 1,
    );
    this.#selections = new WeakMap();
    this.#history.clear();
    this.#version++;
    this.engine?.rebuild();
    if (!this.engine && this.hasFormulas()) this.host.needEngine();
  }

  hasFormulas(): boolean {
    for (const sheet of this.book.sheets)
      for (const cell of sheet.cells.values())
        if (cell.f !== undefined) return true;
    return false;
  }

  attachEngine(engine: CalculationEngine): void {
    this.engine = engine;
    engine.rebuild();
    this.#version++;
    this.host.changed();
  }

  toJSON(): WarWorkbook {
    return writeWorkbook(this.book, this.#active);
  }

  showSheet(index: number): void {
    this.#active = Math.min(Math.max(index, 0), this.book.sheets.length - 1);
    this.host.changed();
  }

  value(row: number, column: number, sheet = this.sheet): Scalar {
    const key = cellKey(row, column);
    if (this.engine) return this.engine.value(sheet, key);
    return sheet.cells.get(key)?.v ?? null;
  }

  text(row: number, column: number, sheet = this.sheet): string {
    const style = sheet.cells.get(cellKey(row, column))?.s;
    return displayText(this.value(row, column, sheet), style, this.format);
  }

  /** Applies operations as one step of the history. False when canceled. */
  commit(
    operations: readonly SheetOperation[],
    reason: WarSpreadsheetChangeReason,
  ): boolean {
    if (!operations.length) return false;
    const active = this.sheet;
    const inverse = this.#apply(operations, reason);
    const detail = changeDetail(reason, operations, inverse, () =>
      this.toJSON(),
    );
    if (!this.host.accept(detail)) {
      this.#apply(inverse, reason);
      this.#keepSheet(active);
      this.host.changed();
      return false;
    }
    this.#history.record('operations', {
      redo: operations,
      undo: inverse,
    } satisfies Entry);
    this.host.changed();
    return true;
  }

  undo(): boolean {
    return this.#history.undo();
  }

  redo(): boolean {
    return this.#history.redo();
  }

  #replay(
    operations: readonly SheetOperation[],
    reason: 'undo' | 'redo',
  ): void {
    const inverse = this.#apply(operations, reason);
    this.host.accept(
      changeDetail(reason, operations, inverse, () => this.toJSON()),
    );
    this.host.changed();
  }

  #apply(
    operations: readonly SheetOperation[],
    reason: WarSpreadsheetChangeReason,
  ): SheetOperation[] {
    const active = this.sheet;
    const inverse = applyOperations(this.book, operations);
    this.#keepSheet(active);
    this.#version++;
    this.#recalculate(operations, reason);
    return inverse;
  }

  #keepSheet(sheet: SheetState): void {
    const at = this.book.sheets.indexOf(sheet);
    this.#active =
      at >= 0 ? at : Math.min(this.#active, this.book.sheets.length - 1);
  }

  #recalculate(
    operations: readonly SheetOperation[],
    reason: WarSpreadsheetChangeReason,
  ): void {
    if (!this.engine) {
      if (this.hasFormulas()) this.host.needEngine();
      return;
    }
    const whole =
      reason === 'structure' ||
      operations.some((op) => op.type === 'name' || op.type === 'sheets');
    if (whole) return this.engine.rebuild();
    const cells = operations.filter((op) => op.type === 'cell');
    if (cells.length) this.engine.update(cells);
  }

  get selection(): Selection {
    let selection = this.#selections.get(this.sheet);
    if (!selection) {
      selection = { active: origin, anchor: origin, focus: origin };
      this.#selections.set(this.sheet, selection);
    }
    return selection;
  }

  /** The selected block, grown so that no merged cell is cut. */
  get range(): CellRect {
    const { anchor, focus } = this.selection;
    return expandToMerges(this.sheet, rectOf(anchor, focus));
  }

  #clamp({ row, column }: CellPoint): CellPoint {
    const { rows, columns } = this.sheet.meta;
    return {
      row: Math.min(Math.max(row, 0), rows - 1),
      column: Math.min(Math.max(column, 0), columns - 1),
    };
  }

  /** Makes a cell active; with `extend` the block grows from the anchor. */
  select(point: CellPoint, extend = false): void {
    const next = this.#clamp(point);
    const selection = this.selection;
    selection.focus = next;
    if (!extend) selection.anchor = selection.active = next;
    this.host.changed();
  }

  selectRect(rect: CellRect): void {
    const selection = this.selection;
    selection.active = selection.anchor = this.#clamp({
      row: rect.top,
      column: rect.left,
    });
    selection.focus = this.#clamp({ row: rect.bottom, column: rect.right });
    this.host.changed();
  }

  describeSelection(): WarSpreadsheetSelectionDetail {
    const { row, column } = this.selection.active;
    const cell = this.sheet.cells.get(cellKey(row, column));
    const value = this.value(row, column);
    return {
      sheet: this.sheet.name,
      cell: formatAddress(row, column),
      range: formatRect(this.range),
      value: isSheetError(value) ? value.code : value,
      ...(cell?.f !== undefined && { formula: cell.f }),
      ...(cell?.note !== undefined && { note: cell.note }),
    };
  }

  /** Count and sum of the numbers in the selection (stored cells only). */
  statistics(): { count: number; numbers: number; sum: number } {
    const r = this.range;
    let count = 0;
    let numbers = 0;
    let sum = 0;
    for (const key of this.sheet.cells.keys()) {
      const row = keyRow(key);
      const column = keyColumn(key);
      if (row < r.top || row > r.bottom) continue;
      if (column < r.left || column > r.right) continue;
      const value = this.value(row, column);
      if (value === null) continue;
      count++;
      if (typeof value === 'number') {
        numbers++;
        sum += value;
      }
    }
    return { count, numbers, sum };
  }
}
