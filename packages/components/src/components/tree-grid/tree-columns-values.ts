import type { TreeColumnDef } from './tree-columns-types.js';
import { treeRead, treeStr } from './tree-model.js';
import { treeFormatNumber, treeFormatDate } from './tree-intl.js';
import { TreeColumnsLayout } from './tree-columns-layout.js';

/** Cell values, text, alignment and aggregates. */
export abstract class TreeColumnsValues extends TreeColumnsLayout {
  // ------------------------------------------------------------ values

  valueOf(def: TreeColumnDef, row: unknown): unknown {
    const r = this.resolved(def);
    return r.valueGetter
      ? r.valueGetter(row)
      : treeRead(row, r.field ?? r.id ?? '');
  }


  /** Display text of a value, by column type. */
  text(def: TreeColumnDef, row: unknown): string {
    const r = this.resolved(def);
    const value = this.valueOf(def, row);
    if (r.format) return r.format(value, row);
    if (r.valueFormatter) return r.valueFormatter(value, row);
    if (value === null || value === undefined) return '';
    switch (r.baseType) {
      case 'number':
        return typeof value === 'number'
          ? treeFormatNumber(value, this.locale, r.numberFormat)
          : treeStr(value);
      case 'currency':
        return typeof value === 'number'
          ? treeFormatNumber(value, this.locale, {
              style: 'currency',
              currency: r.currency ?? 'USD',
              ...r.numberFormat,
            })
          : treeStr(value);
      case 'date':
        return treeFormatDate(value, this.locale, r.dateFormat, {
          timeZone: this.timeZone,
          calendar: this.calendar,
          warn: this.warn,
        });
      case 'boolean':
        return value ? 'Yes' : 'No';
      default:
        return typeof value === 'object'
          ? JSON.stringify(value)
          : treeStr(value);
    }
  }


  alignOf(def: TreeColumnDef): 'start' | 'center' | 'end' {
    return this.resolved(def).align ?? 'start';
  }


  aggregateOf(
    def: TreeColumnDef,
    rows: readonly unknown[],
    which = 0,
  ): unknown {
    const a = def.aggregate;
    if (!a) return undefined;
    const spec = Array.isArray(a) ? (a as readonly string[])[which] : a;
    if (!spec) return undefined;
    if (typeof spec === 'function') return spec(rows);
    const nums = rows
      .map((r) => this.valueOf(def, r))
      .filter((v): v is number => typeof v === 'number');
    switch (spec) {
      case 'count':
        return rows.length;
      case 'sum':
        return nums.reduce((x, y) => x + y, 0);
      case 'avg':
        return nums.length
          ? nums.reduce((x, y) => x + y, 0) / nums.length
          : undefined;
      case 'min':
        return nums.length ? Math.min(...nums) : undefined;
      case 'max':
        return nums.length ? Math.max(...nums) : undefined;
      default:
        return undefined;
    }
  }
}
