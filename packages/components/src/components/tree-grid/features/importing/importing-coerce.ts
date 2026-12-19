import type { TreeColumnDef } from '../../tree-columns.js';
import {
  treeParseDate,
  treeParseLocaleNumber,
  type TreeImportIssue,
  type TreeImportRow,
} from '../../tree-io-core.js';
import type { WarTreeGrid } from '../../war-tree-grid.js';
import { emitImportEvent } from './importing-context.js';
import type { TreeImportOptions } from './importing-types.js';

type ReportBad = (
  field: string,
  value: unknown,
  code: string,
  message: string,
) => void;

/** Converts one text cell to its column type and reports what does not fit. */
function parseImportValue(
  rec: TreeImportRow,
  field: string,
  def: TreeColumnDef,
  v: string,
  o: TreeImportOptions,
  rawRow: Record<string, string>,
  bad: ReportBad,
): void {
  const t = def.type ?? 'string';
  if (def.importParser) {
    try {
      rec.data[field] = def.importParser(v, rawRow);
    } catch (e) {
      bad(field, v, 'parser-error', String((e as Error).message ?? e));
    }
  } else if (t === 'number') {
    const n = treeParseLocaleNumber(v, o.locale);
    if (v.trim() === '') rec.data[field] = null;
    else if (n === undefined)
      bad(field, v, 'invalid-number', 'not a number');
    else rec.data[field] = n;
  } else if (t === 'date') {
    if (v.trim() === '') rec.data[field] = null;
    else {
      const d = treeParseDate(v, o.dateFormats ?? ['YYYY-MM-DD']);
      if (!d)
        bad(
          field,
          v,
          'invalid-date',
          'date does not match a configured format',
        );
      else rec.data[field] = d;
    }
  } else if (t === 'boolean') {
    const low = v.trim().toLowerCase();
    if (['true', '1', 'yes'].includes(low)) rec.data[field] = true;
    else if (['false', '0', 'no', ''].includes(low))
      rec.data[field] = false;
    else bad(field, v, 'invalid-boolean', 'not a boolean');
  }
}

/** Runs the column validator on one value and reports its failure. */
function applyImportValidator(
  rec: TreeImportRow,
  field: string,
  def: TreeColumnDef,
  bad: ReportBad,
): void {
  if (def.validator) {
    try {
      const r = def.validator(rec.data[field], rec.data);
      if (typeof r === 'string')
        bad(field, rec.data[field], 'validator', r);
    } catch (e) {
      bad(
        field,
        rec.data[field],
        'validator-error',
        String((e as Error).message ?? e),
      );
    }
  }
}

/** Coerces and validates one record; false when any field is invalid. */
export function resolveImportRecord(
  grid: WarTreeGrid,
  rec: TreeImportRow,
  o: TreeImportOptions,
  issues: TreeImportIssue[],
  defs: Map<string, TreeColumnDef>,
  rawRow: Record<string, string>,
): boolean {
  let ok = true;
  const bad = (
    field: string,
    value: unknown,
    code: string,
    message: string,
  ) => {
    issues.push({ line: rec.line, field, value, code, message });
    ok = false;
  };
  for (const [field, def] of defs) {
    if (!(field in rec.data)) continue;
    const v = rec.data[field];
    if (typeof v === 'string')
      parseImportValue(rec, field, def, v, o, rawRow, bad);
    applyImportValidator(rec, field, def, bad);
  }
  if (
    !emitImportEvent(
      grid,
      'import-validate',
      { line: rec.line, data: rec.data, valid: ok },
      false,
    )
  )
    ok = false;
  return ok;
}
