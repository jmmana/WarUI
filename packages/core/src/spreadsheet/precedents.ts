/** What a formula reads: which cells each reference means, and their values. */
import { SheetError } from '../grid/sheet-errors.js';
import type { Scalar, SheetArg } from '../grid/sheet-functions.js';
import { cellKey } from './address.js';
import type { Precedent } from './dependencies.js';
import type { CompiledFormula } from './evaluate.js';
import type { BookState, SheetState } from './model.js';
import { referenceRect } from './references.js';

/** Returns one entry per reference; undefined when the sheet does not exist. */
export function getPrecedents(
  book: BookState,
  sheet: SheetState,
  compiled: CompiledFormula,
): (Precedent | undefined)[] {
  return compiled.refs.map((ref) => {
    const name = ref.sheet?.toLowerCase();
    const target =
      name === undefined
        ? sheet
        : book.sheets.find((s) => s.name.toLowerCase() === name);
    const rect = referenceRect(ref);
    return target && rect
      ? { sheet: target, rect, range: ref.to !== undefined }
      : undefined;
  });
}

/** Creates a reader that keeps each block once until it is cleared. */
export function createRangeReader(
  value: (sheet: SheetState, key: number) => Scalar,
): { read(precedent: Precedent | undefined): SheetArg; clear(): void } {
  const ranges = new Map<string, SheetArg>();
  const read = (precedent: Precedent | undefined): SheetArg => {
    if (!precedent) return new SheetError('#REF!');
    const { sheet, rect, range } = precedent;
    if (!range) return value(sheet, cellKey(rect.top, rect.left));
    const bottom = Math.min(rect.bottom, sheet.meta.rows - 1);
    const right = Math.min(rect.right, sheet.meta.columns - 1);
    const id = `${sheet.id}:${rect.top}:${rect.left}:${bottom}:${right}`;
    const cached = ranges.get(id);
    if (cached !== undefined) return cached;
    const values: Scalar[] = [];
    for (let r = rect.top; r <= bottom; r++)
      for (let c = rect.left; c <= right; c++)
        values.push(value(sheet, cellKey(r, c)));
    const out = {
      rows: Math.max(0, bottom - rect.top + 1),
      cols: Math.max(0, right - rect.left + 1),
      values,
    };
    ranges.set(id, out);
    return out;
  };
  return { read, clear: () => ranges.clear() };
}
