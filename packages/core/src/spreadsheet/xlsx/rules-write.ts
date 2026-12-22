/** Validations, conditional formats and the filter as worksheet XML. */
import { xmlEscape } from '../../grid/xlsx-parts.js';
import { toArgb } from '../../grid/xlsx-styles.js';
import { columnLettersToIndex, parseRect } from '../address.js';
import type {
  SheetMeta,
  WarCellValue,
  WarConditionalFormat,
  WarValidationRule,
} from '../model.js';
import { ANY_LIMIT } from './rules-read.js';

const TYPES: Readonly<Record<WarValidationRule['type'], string>> = {
  list: 'list',
  number: 'decimal',
  integer: 'whole',
  date: 'date',
  textLength: 'textLength',
};

function boundsXml({ min, max }: WarValidationRule): string {
  const f = (n: number, at = 1) => `<formula${at}>${n}</formula${at}>`;
  if (min !== undefined && max === undefined) return f(min);
  if (max !== undefined && min === undefined) return f(max);
  return f(min ?? -ANY_LIMIT) + f(max ?? ANY_LIMIT, 2);
}

function validationXml(rule: WarValidationRule): string {
  const { type, min, max, options, message } = rule;
  const operator =
    min !== undefined && max === undefined
      ? ' operator="greaterThanOrEqual"'
      : max !== undefined && min === undefined
        ? ' operator="lessThanOrEqual"'
        : '';
  const list = (options ?? []).join(',').replaceAll('"', '""');
  const body =
    type === 'list'
      ? `<formula1>${xmlEscape(`"${list}"`)}</formula1>`
      : boundsXml(rule);
  const error = message ? ` error="${xmlEscape(message)}"` : '';
  return `<dataValidation type="${TYPES[type]}"${type === 'list' ? '' : operator} allowBlank="1" showErrorMessage="1"${error} sqref="${xmlEscape(rule.range)}">${body}</dataValidation>`;
}

export function validationsXml({ validations }: SheetMeta): string {
  return validations.length
    ? `<dataValidations count="${validations.length}">${validations.map(validationXml).join('')}</dataValidations>`
    : '';
}

const literal = (value: WarCellValue | undefined): string => {
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
};

const OPERATORS = {
  greater: 'greaterThan',
  less: 'lessThan',
  between: 'between',
  equal: 'equal',
  notEqual: 'notEqual',
} as const;

function ruleXml(
  rule: WarConditionalFormat,
  dxf: number,
  priority: number,
): string {
  const at = `dxfId="${dxf}" priority="${priority}"`;
  const first = rule.range.split(':')[0]!;
  const formula = (text: string) => `<formula>${xmlEscape(text)}</formula>`;
  if (rule.when === 'empty')
    return `<cfRule type="containsBlanks" ${at}>${formula(`LEN(TRIM(${first}))=0`)}</cfRule>`;
  if (rule.when === 'notEmpty')
    return `<cfRule type="notContainsBlanks" ${at}>${formula(`LEN(TRIM(${first}))>0`)}</cfRule>`;
  if (rule.when === 'contains') {
    const text = String(rule.value ?? '');
    return `<cfRule type="containsText" ${at} operator="containsText" text="${xmlEscape(text)}">${formula(`NOT(ISERROR(SEARCH(${literal(text)},${first})))`)}</cfRule>`;
  }
  const second = rule.when === 'between' ? formula(literal(rule.to)) : '';
  return `<cfRule type="cellIs" ${at} operator="${OPERATORS[rule.when]}">${formula(literal(rule.value))}${second}</cfRule>`;
}

function dxfXml({ style }: WarConditionalFormat): string {
  const color = style.color && toArgb(style.color);
  const fill = style.background && toArgb(style.background);
  const font = `${style.bold ? '<b/>' : ''}${style.italic ? '<i/>' : ''}${color ? `<color rgb="${color}"/>` : ''}`;
  return `<dxf>${font ? `<font>${font}</font>` : ''}${fill ? `<fill><patternFill><bgColor rgb="${fill}"/></patternFill></fill>` : ''}</dxf>`;
}

/** The blocks of one sheet; their styles are appended to `dxfs`. */
export function conditionalXml(
  { conditionalFormats }: SheetMeta,
  dxfs: string[],
): string {
  return conditionalFormats
    .map((rule, i) => {
      // Later rules win here; in the file the lower priority does.
      const priority = conditionalFormats.length - i;
      const dxf = dxfs.push(dxfXml(rule)) - 1;
      return `<conditionalFormatting sqref="${xmlEscape(rule.range)}">${ruleXml(rule, dxf, priority)}</conditionalFormatting>`;
    })
    .join('');
}

export function filterXml({ filter }: SheetMeta): string {
  const rect = filter && parseRect(filter.range);
  if (!filter || !rect) return '';
  const columns = Object.entries(filter.columns)
    .map(([letters, accepted]) => {
      const values = accepted
        .filter((v) => v !== '')
        .map((v) => `<filter val="${xmlEscape(v)}"/>`)
        .join('');
      const blank = accepted.includes('') ? ' blank="1"' : '';
      const id = columnLettersToIndex(letters) - rect.left;
      return `<filterColumn colId="${id}"><filters${blank}>${values}</filters></filterColumn>`;
    })
    .join('');
  return `<autoFilter ref="${xmlEscape(filter.range)}">${columns}</autoFilter>`;
}
