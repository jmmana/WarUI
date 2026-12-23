import type { Parse, Params } from './tree-editing-ui-types.js';
import { treeStr, type TreeNode } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';
import { treeParseNumber, treeParseLocaleDate } from './tree-intl.js';
import { TreeEditingUiBase } from './tree-editing-ui-base.js';

/** Parsing of editor input into typed values and select options. */
export abstract class TreeEditingUiParse extends TreeEditingUiBase {
  parse(id: string, col: string, raw: unknown): Parse {
    const leaf = this.ed.leaf(col);
    const node = this.ed.node(id);
    if (!leaf || !node) return { error: 'Unknown cell' };
    const def = leaf.def;
    const p = (def as { valueParser?: (r: unknown, c: unknown) => unknown })
      .valueParser;
    if (p) {
      try {
        return { value: p(raw, { node, column: def, row: node.row }) };
      } catch (error) {
        return {
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
    const kind = this.editorKind(col);
    const par = this.params(def);
    if (kind === 'number') return this.parseNumber(raw, par, def);
    if (kind === 'date') return this.parseDate(raw, par);
    if (kind === 'checkbox') return { value: raw === true || raw === 'true' };
    if (kind === 'select') {
      const opts = this.options(node, par);
      const hit = opts.find((o) => treeStr(o.value) === treeStr(raw));
      return { value: hit ? hit.value : raw };
    }
    return { value: raw === undefined || raw === null ? '' : raw };
  }

  parseNumber(raw: unknown, par: Params, def?: TreeColumnDef): Parse {
    if (typeof raw === 'number')
      return Number.isNaN(raw) ? { error: 'Enter a number' } : { value: raw };
    const text = treeStr(raw ?? '').trim();
    if (text === '') return { value: null };
    const loc = def?.numberFormat?.locale ?? this.grid.intl.locale;
    const localized =
      loc.split('-')[0] !== 'en' ||
      !!(def as { numberFormat?: unknown } | undefined)?.numberFormat;
    const n = localized
      ? treeParseNumber(text, loc)
      : Number(text.replace(/[,\s]/g, ''));
    if (n === undefined || n === null || !Number.isFinite(n))
      return { error: this.grid.getMessage('invalidNumber') };
    let v = n;
    const lo = par.min;
    const hi = par.max;
    if ((lo !== undefined && v < lo) || (hi !== undefined && v > hi)) {
      if (par.outOfRange === 'reject')
        return {
          error: `Value must be between ${lo ?? '-∞'} and ${hi ?? '∞'}`,
        };
      if (lo !== undefined && v < lo) v = lo;
      if (hi !== undefined && v > hi) v = hi;
    }
    return { value: v };
  }

  parseDate(raw: unknown, par: Params): Parse {
    if (raw instanceof Date)
      return Number.isNaN(raw.getTime())
        ? { error: this.grid.getMessage('invalidDate') }
        : {
            value:
              par.valueType === 'date' ? raw : raw.toISOString().slice(0, 10),
          };
    const text = treeStr(raw ?? '').trim();
    if (text === '') return { value: null };
    const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
    const typed = iso
      ? undefined
      : treeParseLocaleDate(text, par.locale ?? this.grid.intl.locale);
    const d = typed
      ? new Date(`${typed}T00:00:00Z`)
      : iso
        ? new Date(`${iso[1]}-${iso[2]}-${iso[3]}T00:00:00Z`)
        : new Date(text);
    if (Number.isNaN(d.getTime()))
      return { error: this.grid.getMessage('invalidDate') };
    return {
      value: par.valueType === 'date' ? d : d.toISOString().slice(0, 10),
    };
  }

  options(node: TreeNode, par: Params): { value: unknown; label: string }[] {
    const raw =
      typeof par.options === 'function' ? par.options(node) : par.options;
    return (raw ?? []).map((o) =>
      o !== null && typeof o === 'object' && 'value' in o
        ? {
            value: o.value,
            label: treeStr((o as { label?: unknown }).label ?? o.value),
          }
        : { value: o, label: treeStr(o) },
    );
  }
}
