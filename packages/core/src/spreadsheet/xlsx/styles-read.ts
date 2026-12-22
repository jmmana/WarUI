/** The style table of a workbook as cell styles, and what each one loses. */
import {
  getChild,
  getChildren,
  parseXmlTree,
  type XmlNode,
} from '../../ooxml/xml-tree.js';
import type { WarCellStyle } from '../model.js';
import { readFormatCode } from './number-formats.js';
import type { WarXlsxFeature } from './report.js';
import { readColor } from './theme-colors.js';

export interface ReadStyle {
  readonly style: WarCellStyle;
  readonly locked?: boolean;
  readonly lossy: readonly WarXlsxFeature[];
}

export interface ReadStyles {
  readonly cells: readonly ReadStyle[];
  /** Styles of conditional formats. */
  readonly differential: readonly ReadStyle[];
}

interface Context {
  readonly theme: readonly string[];
  readonly lossy: WarXlsxFeature[];
}

const isOn = (node: XmlNode | undefined): boolean =>
  !!node && !['0', 'false'].includes(node.attributes['val'] ?? '1');

const attribute = (node: XmlNode | undefined, name: string): string =>
  node?.attributes[name] ?? '';

function readFont(
  font: XmlNode | undefined,
  base: XmlNode | undefined,
  { theme, lossy }: Context,
): WarCellStyle {
  if (!font) return {};
  const differs = (part: string) =>
    base &&
    attribute(getChild(font, part), 'val') !==
      attribute(getChild(base, part), 'val');
  const extra = ['u', 'strike', 'vertAlign'].some((n) => getChild(font, n));
  if (extra || differs('sz') || differs('name')) lossy.push('fontStyle');
  const source = getChild(font, 'color');
  const usual =
    source?.attributes['theme'] === '1' && !source.attributes['tint'];
  const color = usual ? undefined : readColor(source, theme);
  return {
    ...(isOn(getChild(font, 'b')) && { bold: true }),
    ...(isOn(getChild(font, 'i')) && { italic: true }),
    ...(color && { color }),
  };
}

function readFill(
  fill: XmlNode | undefined,
  { theme, lossy }: Context,
  side: 'fgColor' | 'bgColor' = 'fgColor',
): WarCellStyle {
  if (getChild(fill, 'gradientFill')) lossy.push('fill');
  const pattern = getChild(fill, 'patternFill');
  const type = pattern?.attributes['patternType'];
  if (side === 'fgColor') {
    if (!type || type === 'none' || type === 'gray125') return {};
    if (type !== 'solid') lossy.push('fill');
  }
  const color = readColor(getChild(pattern, side), theme);
  return color ? { background: color } : {};
}

const SIDES = [
  ['top', 't'],
  ['right', 'r'],
  ['bottom', 'b'],
  ['left', 'l'],
] as const;

function readBorder(
  border: XmlNode | undefined,
  { theme, lossy }: Context,
): WarCellStyle {
  let sides = '';
  for (const [name, letter] of SIDES) {
    const line = getChild(border, name);
    const style = line?.attributes['style'];
    if (!style || style === 'none') continue;
    sides += letter;
    const color = readColor(getChild(line, 'color'), theme);
    if (style !== 'thin' || (color && color !== '#000000'))
      lossy.push('border');
  }
  if (getChild(border, 'diagonal')?.attributes['style']) lossy.push('border');
  return sides ? { border: sides } : {};
}

function readAlignment(
  node: XmlNode | undefined,
  { lossy }: Context,
): WarCellStyle {
  if (!node) return {};
  const a = node.attributes;
  const align = a['horizontal'];
  const known = align === 'left' || align === 'center' || align === 'right';
  const moved =
    (align && align !== 'general' && !known) ||
    (a['vertical'] && a['vertical'] !== 'bottom') ||
    Number(a['indent'] ?? 0) > 0 ||
    Number(a['textRotation'] ?? 0) > 0 ||
    a['shrinkToFit'] === '1';
  if (moved) lossy.push('alignment');
  return {
    ...(known && { align }),
    ...((a['wrapText'] === '1' || a['wrapText'] === 'true') && { wrap: true }),
  };
}

interface Tables {
  readonly formats: ReadonlyMap<number, string>;
  readonly fonts: readonly XmlNode[];
  readonly fills: readonly XmlNode[];
  readonly borders: readonly XmlNode[];
}

function readCellStyle(
  xf: XmlNode,
  tables: Tables,
  theme: readonly string[],
): ReadStyle {
  const context: Context = { theme, lossy: [] };
  const a = xf.attributes;
  const id = Number(a['numFmtId'] ?? 0);
  const format = readFormatCode(id, tables.formats.get(id));
  if (format.lossy) context.lossy.push('numberFormat');
  const style = {
    ...format.style,
    ...readFont(
      tables.fonts[Number(a['fontId'] ?? 0)],
      tables.fonts[0],
      context,
    ),
    ...readFill(tables.fills[Number(a['fillId'] ?? 0)], context),
    ...readBorder(tables.borders[Number(a['borderId'] ?? 0)], context),
    ...readAlignment(getChild(xf, 'alignment'), context),
  };
  const protection = getChild(xf, 'protection');
  const open = protection?.attributes['locked'] === '0';
  const locked = open
    ? false
    : protection && a['applyProtection'] === '1'
      ? true
      : undefined;
  return {
    style,
    ...(locked !== undefined && { locked }),
    lossy: context.lossy,
  };
}

function readDifferential(dxf: XmlNode, theme: readonly string[]): ReadStyle {
  const context: Context = { theme, lossy: [] };
  if (getChild(dxf, 'numFmt') || getChild(dxf, 'border'))
    context.lossy.push('conditionalFormat');
  const style = {
    ...readFont(getChild(dxf, 'font'), undefined, context),
    ...readFill(getChild(dxf, 'fill'), context, 'bgColor'),
  };
  return { style, lossy: context.lossy };
}

/** Reads `styles.xml`. */
export function readStyles(
  xml: string | undefined,
  theme: readonly string[],
  createError: (message: string) => Error,
): ReadStyles {
  if (!xml) return { cells: [], differential: [] };
  const root = parseXmlTree(xml, createError);
  const list = (group: string, item: string) =>
    getChildren(getChild(root, group), item);
  const tables: Tables = {
    formats: new Map(
      list('numFmts', 'numFmt').map((n) => [
        Number(n.attributes['numFmtId']),
        n.attributes['formatCode'] ?? '',
      ]),
    ),
    fonts: list('fonts', 'font'),
    fills: list('fills', 'fill'),
    borders: list('borders', 'border'),
  };
  return {
    cells: list('cellXfs', 'xf').map((xf) => readCellStyle(xf, tables, theme)),
    differential: list('dxfs', 'dxf').map((d) => readDifferential(d, theme)),
  };
}
