import type { TreeColumnDef } from './tree-columns.js';
import type {
  TreeQueryColumn,
  TreeFilterCondition,
} from './tree-query-types.js';
import { isNull, str, DAY } from './tree-query-support.js';
import { TreeQueryColumns } from './tree-query-columns.js';

/** Parsing filter input and testing values against conditions. */
export abstract class TreeQueryParse extends TreeQueryColumns {
  // ----------------------------------------------------------- filtering

  protected parseNumber(text: string): number | null {
    const t = text.trim();
    if (!t) return null;
    const loc = this.grid.colsUi.cols.locale as string | undefined;
    const parts = new Intl.NumberFormat(loc).formatToParts(12345.6);
    const group = parts.find((p) => p.type === 'group')?.value ?? ',';
    const dec = parts.find((p) => p.type === 'decimal')?.value ?? '.';
    const clean = t.split(group).join('').replace(dec, '.').replace(/\s/g, '');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(clean)) return null;
    return Number(clean);
  }

  protected parseDate(text: string): number | null {
    const t = text.trim();
    if (!t) return null;
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
    let y: number;
    let m: number;
    let d: number;
    if (iso) {
      y = +iso[1]!;
      m = +iso[2]!;
      d = +iso[3]!;
    } else {
      const nums = t.split(/\D+/).filter(Boolean).map(Number);
      if (nums.length !== 3 || !/^[\d\s./-]+$/.test(t)) return null;
      const loc = this.grid.colsUi.cols.locale as string | undefined;
      const order = new Intl.DateTimeFormat(loc, {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
      })
        .formatToParts(new Date(2000, 10, 22))
        .filter(
          (p) => p.type === 'year' || p.type === 'month' || p.type === 'day',
        )
        .map((p) => String(p.type));
      const at = (kind: string) => nums[order.indexOf(kind)]!;
      y = at('year');
      m = at('month');
      d = at('day');
    }
    const ts = Date.UTC(y, m - 1, d);
    const back = new Date(ts);
    if (back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) return null;
    return ts;
  }

  /** Parses an input string for a column type; null when it is invalid. */
  parseInput(def: TreeColumnDef & TreeQueryColumn, text: string): unknown {
    const type = this.filterTypeOf(def);
    if (type === 'number') return this.parseNumber(text);
    if (type === 'date') return this.parseDate(text);
    if (type === 'boolean') return text === 'true';
    return text;
  }

  protected test(
    cond: TreeFilterCondition,
    type: string,
    value: unknown,
  ): boolean {
    const op = cond.operator;
    const blank = isNull(value) || value === '';
    if (op === 'blank') return blank;
    if (op === 'notBlank') return !blank;
    if (op === 'in' && type !== 'text') {
      const list = Array.isArray(cond.value) ? cond.value.map(String) : [];
      return list.includes(String(value));
    }
    if (type === 'number') return this.testNumber(cond, value, blank);
    if (type === 'date') return this.testDate(cond, value, blank);
    if (type === 'boolean')
      return !!value === (cond.value === true || cond.value === 'true');
    if (op === 'in') {
      const set = (Array.isArray(cond.value) ? cond.value : []).map((x) =>
        this.norm(String(x)),
      );
      return set.includes(this.norm(str(value)));
    }
    const s = this.norm(str(value));
    const q = this.norm(str(cond.value ?? ''));
    switch (op) {
      case 'contains':
        return s.includes(q);
      case 'notContains':
        return !s.includes(q);
      case 'equals':
        return s === q;
      case 'notEqual':
        return s !== q;
      case 'startsWith':
        return s.startsWith(q);
      case 'endsWith':
        return s.endsWith(q);
      default:
        return false;
    }
  }

  /** Tests a numeric value against a filter condition. */
  protected testNumber(
    cond: TreeFilterCondition,
    value: unknown,
    blank: boolean,
  ): boolean {
    const op = cond.operator;
    const n = Number(value);
    const a = Number(cond.value);
    if (blank || Number.isNaN(n)) return op === 'notEqual';
    switch (op) {
      case 'equals':
        return n === a;
      case 'notEqual':
        return n !== a;
      case 'gt':
        return n > a;
      case 'gte':
        return n >= a;
      case 'lt':
        return n < a;
      case 'lte':
        return n <= a;
      case 'between':
        return (
          n >= Math.min(a, Number(cond.valueTo)) &&
          n <= Math.max(a, Number(cond.valueTo))
        );
      default:
        return false;
    }
  }

  /** Tests a date value against a filter condition by calendar day. */
  protected testDate(
    cond: TreeFilterCondition,
    value: unknown,
    blank: boolean,
  ): boolean {
    const op = cond.operator;
    const raw =
      value instanceof Date
        ? value.getTime()
        : new Date(value as string).getTime();
    if (blank || Number.isNaN(raw)) return op === 'notEqual';
    const day = Math.floor(raw / DAY) * DAY;
    const a = Number(cond.value);
    switch (op) {
      case 'equals':
        return day === a;
      case 'notEqual':
        return day !== a;
      case 'before':
        return day < a;
      case 'after':
        return day > a;
      case 'between':
        return (
          day >= Math.min(a, Number(cond.valueTo)) &&
          day <= Math.max(a, Number(cond.valueTo))
        );
      default:
        return false;
    }
  }
}
