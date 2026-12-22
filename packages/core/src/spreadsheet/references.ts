/**
 * The cell references inside a formula text: finding them, rewriting them when
 * cells move and renaming the sheet they point to. Text work only.
 */
import { shiftFormula } from '../grid/formula-shift.js';
import {
  columnLettersToIndex,
  indexToColumnLetters,
  parseAddress,
  rectOf,
  type CellRect,
} from './address.js';

export interface FormulaReference {
  readonly start: number;
  readonly end: number;
  /** Sheet named before `!`, or undefined for the sheet of the formula. */
  readonly sheet?: string;
  readonly from: string;
  readonly to?: string;
}

const cellPart = String.raw`\$?[A-Za-z]{1,3}\$?\d{1,7}`;
const referenceRe = new RegExp(
  String.raw`(?:(?:'((?:[^']|'')+)'|([\p{L}_][\p{L}\p{N}_.]*))!)?(${cellPart})(?::(${cellPart}))?(?![\p{L}\p{N}_$(!.])`,
  'uy',
);
const quotedRe = /"(?:[^"]|"")*"?/y;

/** Every reference of a formula, in order; string literals are skipped. */
export function scanReferences(formula: string): FormulaReference[] {
  const out: FormulaReference[] = [];
  let i = 0;
  while (i < formula.length) {
    quotedRe.lastIndex = i;
    if (quotedRe.test(formula)) {
      i = quotedRe.lastIndex;
      continue;
    }
    const before = formula[i - 1];
    if (!before || !/[\p{L}\p{N}_.$]/u.test(before)) {
      referenceRe.lastIndex = i;
      const m = referenceRe.exec(formula);
      if (m) {
        const sheet = m[1]?.replaceAll("''", "'") ?? m[2];
        out.push({
          start: i,
          end: referenceRe.lastIndex,
          ...(sheet !== undefined && { sheet }),
          from: m[3]!,
          ...(m[4] !== undefined && { to: m[4] }),
        });
        i = referenceRe.lastIndex;
        continue;
      }
    }
    i++;
  }
  return out;
}

/** The block a reference covers. */
export function referenceRect(ref: FormulaReference): CellRect | undefined {
  const a = parseAddress(ref.from);
  const b = ref.to === undefined ? a : parseAddress(ref.to);
  return a && b ? rectOf(a, b) : undefined;
}

/** A sheet name as written in a formula, quoted when it needs to be. */
export function quoteSheetName(name: string): string {
  const plain =
    /^[\p{L}_][\p{L}\p{N}_]*$/u.test(name) && !parseAddress(name);
  return plain ? name : `'${name.replaceAll("'", "''")}'`;
}

/** Rewrites each reference with the text `change` gives for it. */
export function mapReferences(
  formula: string,
  change: (ref: FormulaReference) => string,
): string {
  let out = '';
  let last = 0;
  for (const ref of scanReferences(formula)) {
    out += formula.slice(last, ref.start) + change(ref);
    last = ref.end;
  }
  return out + formula.slice(last);
}

const prefixOf = (sheet: string | undefined): string =>
  sheet === undefined ? '' : `${quoteSheetName(sheet)}!`;

const written = (ref: FormulaReference, from: string, to?: string): string =>
  `${prefixOf(ref.sheet)}${from}${to === undefined ? '' : `:${to}`}`;

/** Moves relative references, as filling or pasting a formula does. */
export function shiftReferences(
  formula: string,
  rows: number,
  columns: number,
): string {
  const move = (part: string) =>
    shiftFormula(`=${part}`, rows, columns).slice(1);
  return mapReferences(formula, (ref) => {
    const from = move(ref.from);
    const to = ref.to === undefined ? undefined : move(ref.to);
    if (from === '#REF!' || to === '#REF!') return '#REF!';
    return written(ref, from, to);
  });
}

export interface StructureChange {
  readonly axis: 'row' | 'column';
  readonly kind: 'insert' | 'delete';
  readonly at: number;
  readonly count: number;
}

/** New position of an index after a change; undefined when it was deleted. */
export function movedIndex(
  index: number,
  change: StructureChange,
): number | undefined {
  if (change.kind === 'insert')
    return index >= change.at ? index + change.count : index;
  if (index < change.at) return index;
  return index < change.at + change.count ? undefined : index - change.count;
}

/** A span after a change: deleted ends shrink to what is left; undefined when nothing is. */
export function movedSpan(
  low: number,
  high: number,
  change: StructureChange,
): [number, number] | undefined {
  const from = movedIndex(low, change) ?? change.at;
  const to = movedIndex(high, change) ?? change.at - 1;
  return to < from ? undefined : [from, to];
}

const partRe = /^(\$?)([A-Za-z]+)(\$?)(\d+)$/;

/** Rewrites one end of a reference with a new row or column. */
function movePart(
  part: string,
  axis: 'row' | 'column',
  index: number,
): string {
  const [, c$, letters, r$, digits] = partRe.exec(part)!;
  return axis === 'row'
    ? `${c$}${letters!.toUpperCase()}${r$}${index + 1}`
    : `${c$}${indexToColumnLetters(index)}${r$}${digits}`;
}

const indexOfPart = (part: string, axis: 'row' | 'column'): number => {
  const m = partRe.exec(part)!;
  return axis === 'row' ? Number(m[4]) - 1 : columnLettersToIndex(m[2]!);
};

/** Adjusts the references to the changed sheet after rows or columns come or go. */
export function adjustReferences(
  formula: string,
  change: StructureChange,
  targets: (sheet: string | undefined) => boolean,
): string {
  const { axis } = change;
  return mapReferences(formula, (ref) => {
    if (!targets(ref.sheet)) return formula.slice(ref.start, ref.end);
    const ends = [ref.from, ref.to ?? ref.from];
    const values = ends.map((part) => indexOfPart(part, axis));
    const flipped = values[0]! > values[1]!;
    if (flipped) ends.reverse();
    const span = movedSpan(Math.min(...values), Math.max(...values), change);
    if (!span) return '#REF!';
    const from = movePart(ends[0]!, axis, span[0]);
    const to =
      ref.to === undefined ? undefined : movePart(ends[1]!, axis, span[1]);
    return written(ref, from, to);
  });
}

/** Points references at a sheet under its new name. */
export function renameSheetReferences(
  formula: string,
  from: string,
  to: string,
): string {
  return mapReferences(formula, (ref) =>
    ref.sheet?.toLowerCase() === from.toLowerCase()
      ? written({ ...ref, sheet: to }, ref.from, ref.to)
      : formula.slice(ref.start, ref.end),
  );
}
