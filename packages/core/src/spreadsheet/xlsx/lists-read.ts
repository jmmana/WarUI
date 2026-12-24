/** The values of a validation list that points at cells. */
import { getChild, getChildren, parseXmlTree } from '../../ooxml/xml-tree.js';
import { parseAddress, parseRect, rectContains } from '../address.js';
import type { SharedString } from './cells-read.js';
import {
  createReadError,
  readRichText,
  type SheetEntry,
  type XlsxPackage,
} from './package-read.js';

const MAX_OPTIONS = 1000;
const reference =
  /^(?:'((?:[^']|'')+)'!|([^'!]+)!)?(\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?)$/i;

export function createListReader(
  pack: XlsxPackage,
  sheets: readonly SheetEntry[],
  strings: readonly SharedString[],
): (formula: string, sheet: string) => string[] | undefined {
  return (formula, sheet) => {
    const m = reference.exec(formula.trim());
    const rect = m && parseRect(m[3]!);
    const name = m?.[1]?.replaceAll("''", "'") ?? m?.[2] ?? sheet;
    const entry = sheets.find((s) => s.name === name);
    const xml = entry && pack.text(entry.path);
    if (!rect || !xml) return undefined;
    const root = parseXmlTree(xml, createReadError);
    const out: string[] = [];
    for (const row of getChildren(getChild(root, 'sheetData'), 'row'))
      for (const cell of getChildren(row, 'c')) {
        const at = parseAddress(cell.attributes['r'] ?? '');
        if (!at || !rectContains(rect, at.row, at.column)) continue;
        const raw = getChild(cell, 'v')?.text;
        const inline = getChild(cell, 'is');
        const text =
          cell.attributes['t'] === 's'
            ? strings[Number(raw)]?.text
            : inline
              ? readRichText(inline).text
              : raw;
        if (text && out.length < MAX_OPTIONS) out.push(text);
      }
    return out;
  };
}
