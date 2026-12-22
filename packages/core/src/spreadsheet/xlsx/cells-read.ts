/** One `c` element as a sheet cell. */
import { getChild, type XmlNode } from '../../ooxml/xml-tree.js';
import { shiftReferences } from '../references.js';
import type { WarSheetCell } from '../model.js';
import { createReadError, readRichText } from './package-read.js';
import type { UnsupportedReport } from './report.js';
import type { ReadStyles } from './styles-read.js';

/** Days between the 1900 and the 1904 date systems. */
const DAYS_1904 = 1462;

export interface SharedString {
  readonly text: string;
  readonly rich: boolean;
}

export interface CellContext {
  readonly sheet: string;
  readonly styles: ReadStyles;
  readonly strings: readonly SharedString[];
  readonly uses1904: boolean;
  readonly report: UnsupportedReport;
  /** First cell of each shared formula, by its index. */
  readonly shared: Map<string, { f: string; row: number; column: number }>;
}

/** Drops the prefixes files put before newer functions. */
const plainFormula = (text: string): string =>
  `=${text.replace(/_xl(?:fn|ws|pm)\./g, '')}`;

function readFormula(
  node: XmlNode | undefined,
  at: { row: number; column: number },
  context: CellContext,
): string | undefined {
  if (!node) return undefined;
  const { t, si } = node.attributes;
  if (t === 'array' || t === 'dataTable')
    context.report.add('arrayFormulas', context.sheet);
  if (t !== 'shared' || si === undefined)
    return node.text ? plainFormula(node.text) : undefined;
  if (node.text) {
    const f = plainFormula(node.text);
    context.shared.set(si, { f, ...at });
    return f;
  }
  const first = context.shared.get(si);
  return (
    first &&
    shiftReferences(first.f, at.row - first.row, at.column - first.column)
  );
}

function readValue(
  node: XmlNode,
  date: boolean,
  context: CellContext,
): WarSheetCell['v'] {
  const type = node.attributes['t'] ?? 'n';
  if (type === 'inlineStr') {
    const inline = getChild(node, 'is');
    return inline ? readRichText(inline).text : undefined;
  }
  const raw = getChild(node, 'v')?.text;
  if (raw === undefined) return undefined;
  if (type === 's') {
    const found = context.strings[Number(raw)];
    if (!found) throw createReadError('A shared string is missing.');
    if (found.rich) context.report.add('richText', context.sheet);
    return found.text;
  }
  if (type === 'b') return raw === '1' || raw === 'true';
  if (type === 'str' || type === 'e' || type === 'd') return raw;
  const number = Number(raw);
  if (!Number.isFinite(number)) return raw;
  return date && context.uses1904 ? number + DAYS_1904 : number;
}

/** The cell, or undefined when it holds nothing to keep. */
export function readCell(
  node: XmlNode,
  at: { row: number; column: number },
  context: CellContext,
): WarSheetCell | undefined {
  const found = context.styles.cells[Number(node.attributes['s'] ?? 0)];
  for (const feature of found?.lossy ?? [])
    context.report.add(feature, context.sheet);
  const f = readFormula(getChild(node, 'f'), at, context);
  const v = f
    ? undefined
    : readValue(node, found?.style.format === 'date', context);
  const s = found && Object.keys(found.style).length ? found.style : undefined;
  const locked = found?.locked;
  if (f === undefined && (v === undefined || v === '') && !s)
    return locked === undefined ? undefined : { locked };
  return {
    ...(f !== undefined ? { f } : v !== undefined && v !== '' && { v }),
    ...(s && { s }),
    ...(locked !== undefined && { locked }),
  };
}
