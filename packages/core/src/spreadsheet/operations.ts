/**
 * Every change to a workbook is a list of operations. Applying one returns the
 * operations that undo it, so history and canceled changes need nothing else.
 */
import type {
  BookState,
  SheetMeta,
  SheetState,
  WarSheetCell,
} from './model.js';

export type SheetOperation =
  | {
      readonly type: 'cell';
      readonly sheet: SheetState;
      readonly key: number;
      readonly cell: WarSheetCell | undefined;
    }
  | {
      readonly type: 'meta';
      readonly sheet: SheetState;
      readonly meta: Partial<SheetMeta>;
    }
  | {
      readonly type: 'name';
      readonly sheet: SheetState;
      readonly name: string;
    }
  | { readonly type: 'sheets'; readonly sheets: readonly SheetState[] };

function apply(book: BookState, op: SheetOperation): SheetOperation {
  if (op.type === 'cell') {
    const previous = op.sheet.cells.get(op.key);
    if (op.cell) op.sheet.cells.set(op.key, op.cell);
    else op.sheet.cells.delete(op.key);
    return { ...op, cell: previous };
  }
  if (op.type === 'meta') {
    const previous = op.sheet.meta;
    op.sheet.meta = { ...previous, ...op.meta };
    return { ...op, meta: previous };
  }
  if (op.type === 'name') {
    const previous = op.sheet.name;
    op.sheet.name = op.name;
    return { ...op, name: previous };
  }
  const previous = book.sheets;
  book.sheets = [...op.sheets];
  return { type: 'sheets', sheets: previous };
}

/** Applies the operations in order and returns their inverse, in undo order. */
export function applyOperations(
  book: BookState,
  operations: readonly SheetOperation[],
): SheetOperation[] {
  return operations.map((op) => apply(book, op)).reverse();
}
