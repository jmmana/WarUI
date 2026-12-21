import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridSheetRule, WarPivotGridXlsxOptions } from './pivot-export-types.js';
import { formatArgb } from './pivot-export-color.js';
import { getCellReference } from './pivot-export-cells.js';

const CELL_IS_OPERATORS: Record<string, string> = {
  gt: 'greaterThan',
  gte: 'greaterThanOrEqual',
  lt: 'lessThan',
  lte: 'lessThanOrEqual',
  eq: 'equal',
  neq: 'notEqual',
  between: 'between',
};

/** The conditional formatting element of a rule, when Excel can run it natively. */
function createRuleXml(
  rule: WarPivotGridSheetRule,
  range: string,
  priority: number,
): string | undefined {
  if (rule.type === 'colorScale')
    return `<conditionalFormatting sqref="${range}"><cfRule type="colorScale" priority="${priority}"><colorScale><cfvo type="min"/><cfvo type="max"/><color rgb="${formatArgb(255, 255, 255)}"/><color rgb="${formatArgb(99, 190, 123)}"/></colorScale></cfRule></conditionalFormatting>`;
  if (rule.type === 'dataBar')
    return `<conditionalFormatting sqref="${range}"><cfRule type="dataBar" priority="${priority}"><dataBar><cfvo type="min"/><cfvo type="max"/><color rgb="${formatArgb(99, 142, 198)}"/></dataBar></cfRule></conditionalFormatting>`;
  if (
    rule.type === 'threshold' &&
    ['gt', 'gte', 'lt', 'lte', 'eq', 'neq', 'between'].includes(
      rule.operator ?? '',
    )
  ) {
    const op = CELL_IS_OPERATORS[rule.operator ?? 'gt'];
    return `<conditionalFormatting sqref="${range}"><cfRule type="cellIs" priority="${priority}" operator="${op}"><formula>${rule.value ?? 0}</formula>${rule.operator === 'between' ? `<formula>${rule.value2 ?? 0}</formula>` : ''}</cfRule></conditionalFormatting>`;
  }
  return undefined;
}

/** Native conditional formats of the sheet; the rest are reported as flattened. */
export function createConditionalFormats(
  t: WarPivotGridExportTable,
  o: WarPivotGridXlsxOptions,
  rules: readonly WarPivotGridSheetRule[],
  rows: readonly WarPivotGridExportRow[],
  nCols: number,
): { cf: string[]; native: string[]; flattened: string[] } {
  const cf: string[] = [];
  const native: string[] = [];
  const flattened: string[] = [];
  const hdrRows = t.headers.length;
  const lastCol = Math.max(
    0,
    t.labelCols + (rows[0]?.values.length ?? nCols - t.labelCols) - 1,
  );
  let prio = 1;
  if (o.exportConditionalFormats && rows.length)
    for (const rule of rules) {
      const range = `${getCellReference(hdrRows, t.labelCols)}:${getCellReference(hdrRows + rows.length - 1, lastCol)}`;
      const xml = createRuleXml(rule, range, prio);
      if (xml === undefined) {
        flattened.push(rule.id);
        continue;
      }
      prio++;
      cf.push(xml);
      native.push(rule.id);
    }
  return { cf, native, flattened };
}
