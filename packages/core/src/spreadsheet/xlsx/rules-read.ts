/** Validations, conditional formats and the filter of a worksheet. */
import { getChild, getChildren, type XmlNode } from '../../ooxml/xml-tree.js';
import { indexToColumnLetters, parseRect } from '../address.js';
import type {
  WarCellValue,
  WarConditionalFormat,
  WarRangeFilter,
  WarRuleTest,
  WarValidationRule,
} from '../model.js';
import type { UnsupportedReport } from './report.js';
import type { ReadStyles } from './styles-read.js';

/** The bound written for "any number". */
export const ANY_LIMIT = 1e307;

const TYPES: Readonly<Record<string, WarValidationRule['type']>> = {
  list: 'list',
  decimal: 'number',
  whole: 'integer',
  date: 'date',
  textLength: 'textLength',
};

const literalNumber = (text: string | undefined): number | undefined =>
  text?.trim() && Number.isFinite(Number(text)) ? Number(text) : undefined;

const ranges = (node: XmlNode): string[] =>
  (node.attributes['sqref'] ?? '').split(/\s+/).filter(Boolean);

function readBounds(node: XmlNode): { min?: number; max?: number } | undefined {
  const operator = node.attributes['operator'] ?? 'between';
  const first = literalNumber(getChild(node, 'formula1')?.text);
  const second = literalNumber(getChild(node, 'formula2')?.text);
  if (first === undefined) return undefined;
  if (operator === 'greaterThanOrEqual') return { min: first };
  if (operator === 'lessThanOrEqual') return { max: first };
  if (operator !== 'between' || second === undefined) return undefined;
  return {
    ...(first > -ANY_LIMIT && { min: first }),
    ...(second < ANY_LIMIT && { max: second }),
  };
}

function readRule(
  node: XmlNode,
  listOf: (formula: string) => string[] | undefined,
): Omit<WarValidationRule, 'range'> | undefined {
  const type = TYPES[node.attributes['type'] ?? ''];
  if (!type) return undefined;
  const message = node.attributes['error'];
  const extra = message ? { message } : {};
  if (type !== 'list') {
    const bounds = readBounds(node);
    return bounds && { type, ...bounds, ...extra };
  }
  const formula = getChild(node, 'formula1')?.text ?? '';
  const literal = /^"(.*)"$/s.exec(formula)?.[1];
  const options = literal?.replaceAll('""', '"').split(',') ?? listOf(formula);
  return options && { type, options, ...extra };
}

/** `listOf` gives the values of a list that points at cells. */
export function readValidations(
  root: XmlNode,
  sheet: string,
  report: UnsupportedReport,
  listOf: (formula: string) => string[] | undefined,
): WarValidationRule[] {
  const out: WarValidationRule[] = [];
  const list = getChildren(getChild(root, 'dataValidations'), 'dataValidation');
  for (const node of list) {
    if ((node.attributes['type'] ?? 'none') === 'none') continue;
    const formula = getChild(node, 'formula1')?.text ?? '';
    // A list kept in cells is saved back as fixed values.
    const fromCells =
      node.attributes['type'] === 'list' && !formula.startsWith('"');
    const rule = readRule(node, listOf);
    if (!rule || fromCells) report.add('validation', sheet);
    if (!rule) continue;
    for (const range of ranges(node)) out.push({ range, ...rule });
  }
  return out;
}

const TESTS: Readonly<Record<string, WarRuleTest>> = {
  greaterThan: 'greater',
  lessThan: 'less',
  between: 'between',
  equal: 'equal',
  notEqual: 'notEqual',
  containsText: 'contains',
  containsBlanks: 'empty',
  notContainsBlanks: 'notEmpty',
};

/** A number, text or boolean written in a formula; undefined for the rest. */
function readLiteral(text: string): WarCellValue | undefined {
  const quoted = /^"((?:[^"]|"")*)"$/s.exec(text)?.[1];
  if (quoted !== undefined) return quoted.replaceAll('""', '"');
  if (/^(TRUE|FALSE)$/i.test(text)) return text.toUpperCase() === 'TRUE';
  return literalNumber(text);
}

function readTest(
  node: XmlNode,
): Pick<WarConditionalFormat, 'when' | 'value' | 'to'> | undefined {
  const { type, operator, text } = node.attributes;
  const when = TESTS[(type === 'cellIs' ? operator : type) ?? ''];
  if (!when) return undefined;
  if (when === 'empty' || when === 'notEmpty') return { when };
  if (when === 'contains') return { when, value: text ?? '' };
  const [value, to] = getChildren(node, 'formula').map((f) =>
    readLiteral(f.text),
  );
  if (value === undefined || (when === 'between' && to === undefined))
    return undefined;
  return { when, value, ...(when === 'between' && { to }) };
}

/** In the order the component applies them: the winner comes last. */
export function readConditionalFormats(
  root: XmlNode,
  sheet: string,
  styles: ReadStyles,
  report: UnsupportedReport,
): WarConditionalFormat[] {
  const found: { priority: number; rule: WarConditionalFormat }[] = [];
  for (const block of getChildren(root, 'conditionalFormatting'))
    for (const node of getChildren(block, 'cfRule')) {
      const test = readTest(node);
      const style = styles.differential[Number(node.attributes['dxfId'])];
      if (!test || !style || style.lossy.length)
        report.add('conditionalFormat', sheet);
      if (!test || !style) continue;
      const priority = Number(node.attributes['priority'] ?? 0);
      for (const range of ranges(block))
        found.push({
          priority,
          rule: { range, ...test, style: style.style },
        });
    }
  return found.sort((a, b) => b.priority - a.priority).map((f) => f.rule);
}

/** The filter of the sheet, with the accepted texts of each filtered column. */
export function readFilter(
  root: XmlNode,
  sheet: string,
  report: UnsupportedReport,
): WarRangeFilter | undefined {
  const node = getChild(root, 'autoFilter');
  const range = node?.attributes['ref']?.replaceAll('$', '');
  const rect = range ? parseRect(range) : undefined;
  if (!node || !range || !rect) return undefined;
  const columns: Record<string, string[]> = {};
  for (const column of getChildren(node, 'filterColumn')) {
    const filters = getChild(column, 'filters');
    if (!filters || getChild(filters, 'dateGroupItem')) {
      report.add('filter', sheet);
      continue;
    }
    const letters = indexToColumnLetters(
      rect.left + Number(column.attributes['colId'] ?? 0),
    );
    columns[letters] = [
      ...getChildren(filters, 'filter').map((f) => f.attributes['val'] ?? ''),
      ...(filters.attributes['blank'] === '1' ? [''] : []),
    ];
  }
  if (getChild(node, 'sortState')) report.add('filter', sheet);
  return { range, columns };
}
