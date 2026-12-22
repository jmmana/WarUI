/** Opening the package: its parts, relationships, shared strings and sheet list. */
import { readZip, type ZipEntry } from '../../grid/zip-read.js';
import { XlsxImportError } from '../../grid/xlsx-import.js';
import { joinPartPath } from '../../ooxml/scan-xml.js';
import {
  getChild,
  getChildren,
  parseXmlTree,
  type XmlNode,
} from '../../ooxml/xml-tree.js';
import type { UnsupportedReport, WarXlsxFeature } from './report.js';

/** Inflated size allowed for each byte the file may have. */
const INFLATE_RATIO = 20;
const MAX_SHEETS = 200;

export const createReadError = (message: string): XlsxImportError =>
  new XlsxImportError(message, 'corrupt');

export interface Relationship {
  readonly type: string;
  readonly target: string;
}

export interface SheetEntry {
  readonly name: string;
  readonly path: string;
  readonly hidden: boolean;
}

export interface XlsxPackage {
  readonly names: readonly string[];
  text(path: string): string | undefined;
  relationships(path: string): ReadonlyMap<string, Relationship>;
}

const legacy = [0xd0, 0xcf, 0x11, 0xe0];

/** Opens the ZIP with a cap on the inflated size, against archive bombs. */
export function openPackage(bytes: Uint8Array, maxBytes: number): XlsxPackage {
  if (legacy.every((byte, i) => bytes[i] === byte))
    throw new XlsxImportError(
      'Password-protected and .xls workbooks cannot be read.',
      'unsupported',
    );
  const entries: ReadonlyMap<string, ZipEntry> = readZip(bytes, {
    maxTotalSize: maxBytes * INFLATE_RATIO,
  });
  const decoder = new TextDecoder();
  const text = (path: string) => {
    const entry = entries.get(path);
    return entry ? decoder.decode(entry.read()) : undefined;
  };
  return {
    names: [...entries.keys()],
    text,
    relationships(path) {
      const slash = path.lastIndexOf('/') + 1;
      const xml = text(
        `${path.slice(0, slash)}_rels/${path.slice(slash)}.rels`,
      );
      const map = new Map<string, Relationship>();
      if (!xml) return map;
      for (const node of parseXmlTree(xml, createReadError).children) {
        const { Id, Type, Target } = node.attributes;
        if (Id && Target)
          map.set(Id, {
            type: Type ?? '',
            target: joinPartPath(path, Target),
          });
      }
      return map;
    },
  };
}

/** The text of a `si` or `is` element; phonetic hints are left out. */
export function readRichText(node: XmlNode): { text: string; rich: boolean } {
  const runs = getChildren(node, 'r');
  const plain = getChild(node, 't')?.text ?? '';
  return {
    text: plain + runs.map((r) => getChild(r, 't')?.text ?? '').join(''),
    rich: runs.some((r) => getChild(r, 'rPr')) && runs.length > 1,
  };
}

/** The sheets of the workbook part, and whether it counts days from 1904. */
export function readSheetList(
  pack: XlsxPackage,
  path: string,
  report: UnsupportedReport,
): { sheets: SheetEntry[]; uses1904: boolean } {
  const xml = pack.text(path);
  if (!xml) throw createReadError('The file is not an XLSX workbook.');
  const root = parseXmlTree(xml, createReadError);
  const rels = pack.relationships(path);
  const sheets: SheetEntry[] = [];
  for (const node of getChildren(getChild(root, 'sheets'), 'sheet')) {
    const rel = rels.get(node.attributes['r:id'] ?? node.attributes['id']!);
    if (!rel) continue;
    if (!rel.type.endsWith('/worksheet')) {
      report.add('charts');
      continue;
    }
    const name = node.attributes['name'] ?? `Sheet${sheets.length + 1}`;
    const hidden = /hidden/i.test(node.attributes['state'] ?? '');
    if (hidden) report.add('hiddenSheet', name);
    sheets.push({ name, path: rel.target, hidden });
  }
  if (!sheets.length || sheets.length > MAX_SHEETS)
    throw createReadError('The workbook has no usable sheets.');
  const names = getChildren(getChild(root, 'definedNames'), 'definedName');
  if (names.some((n) => !n.attributes['name']?.startsWith('_xlnm.')))
    report.add('definedNames');
  const flag = getChild(root, 'workbookPr')?.attributes['date1904'];
  return { sheets, uses1904: flag === '1' || flag === 'true' };
}

const PART_FEATURES: readonly (readonly [RegExp, WarXlsxFeature])[] = [
  [/vbaProject/i, 'macros'],
  [/^xl\/charts\//, 'charts'],
  [/^xl\/media\//, 'images'],
  [/^xl\/drawings\/drawing\d*\.xml$/, 'images'],
  [/^xl\/(pivotTables|slicers)\//, 'pivotTables'],
  [/^xl\/tables\//, 'tables'],
  [/^xl\/externalLinks\//, 'externalLinks'],
  [/^xl\/threadedComments\//, 'threadedComments'],
];

/** Lists the features that whole parts of the package stand for. */
export function reportParts(
  pack: XlsxPackage,
  report: UnsupportedReport,
): void {
  for (const name of pack.names)
    for (const [pattern, feature] of PART_FEATURES)
      if (pattern.test(name)) report.add(feature);
}
