/** TREE-A10-F16, TREE-A10-F17, TREE-A10-F18: import and validation. */
/**
 * Import into war-tree-grid (A10): JSON and CSV sources, hierarchy
 * reconstruction, merge modes, type coercion and an error report.
 */
import { IMPORT_ALIASES, treeAliasPick } from '../tree-aliases.js';
import type { WarTreeGrid } from '../war-tree-grid.js';
import { treeRead } from '../tree-model.js';
import type { TreeColumnDef } from '../tree-columns.js';
import {
  treeCsvParse,
  treeCsvSerialize,
  treeDetectDelimiter,
  treeParseDate,
  treeText,
  treeParseLocaleNumber,
  type TreeImportIssue,
  type TreeImportRow,
} from '../tree-io-core.js';

export interface TreeImportOptions {
  shape?: 'auto' | 'nested' | 'flat';
  mode?: 'replace' | 'merge' | 'append';
  childrenKey?: string;
  idField?: string;
  parentIdField?: string;
  fieldMap?: Record<string, string>;
  deleteMissing?: boolean;
  orphanPolicy?: 'root' | 'reject';
  hierarchyMode?: 'parentId' | 'level' | 'indent' | 'path';
  delimiter?: 'auto' | (string & {});
  hasHeader?: boolean;
  columnMap?: Record<string, string>;
  pathSeparator?: string;
  indentString?: string;
  levelColumnHeader?: string;
  validation?: 'strict' | 'skipInvalid' | 'flag';
  locale?: string;
  dateFormats?: readonly string[];
}

export interface TreeImportReport {
  inserted: number;
  updated: number;
  skipped: number;
  errors: number;
  issues: TreeImportIssue[];
  shape?: 'nested' | 'flat';
  delimiter?: string;
  hierarchyMode?: string;
  applied: boolean;
  aborted: boolean;
}

export interface TreeImportPreview extends TreeImportReport {
  rows: {
    id: string;
    parentId: string | null;
    level: number;
    data: Record<string, unknown>;
  }[];
}

export class TreeImportError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly line = 0,
    readonly column = 0,
  ) {
    super(message);
    this.name = 'TreeImportError';
  }
}

interface Plan {
  rows: Resolved[];
  report: TreeImportReport;
}
interface Resolved {
  id: string;
  parentId: string | null;
  level: number;
  data: Record<string, unknown>;
  line: number;
}

const unesc = (s: string, sep: string): string =>
  s
    .split('\\' + sep)
    .join(sep)
    .split('\\\\')
    .join('\\');
/** Splits on separators that are not escaped with a backslash. */
export function treeSplitPath(path: string, sep: string): string[] {
  const parts: string[] = [];
  let cur = '';
  for (let i = 0; i < path.length; i++) {
    if (
      path[i] === '\\' &&
      (path.startsWith(sep, i + 1) || path[i + 1] === '\\')
    ) {
      cur += path.charAt(i) + path.charAt(i + 1);
      i++;
    } else if (path.startsWith(sep, i)) {
      parts.push(cur);
      cur = '';
      i += sep.length - 1;
    } else cur += path.charAt(i);
  }
  parts.push(cur);
  return parts.map((p) => unesc(p, sep).trim()).filter((p) => p !== '');
}

export class TreeImport {
  lastReport: TreeImportReport | undefined;

  constructor(private readonly grid: WarTreeGrid) {}
  private get opt(): TreeImportOptions {
    return {
      ...(this.grid as unknown as { importOptions?: TreeImportOptions })
        .importOptions,
      ...(treeAliasPick(this.grid, IMPORT_ALIASES) as TreeImportOptions),
    };
  }
  private fire(name: string, detail: unknown, cancelable = false): boolean {
    return (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable });
  }
  private o(o?: TreeImportOptions): TreeImportOptions {
    return { ...this.opt, ...o };
  }

  // -------------------------------------------------------------- coercion

  private defs(): Map<string, TreeColumnDef> {
    const m = new Map<string, TreeColumnDef>();
    for (const l of this.grid.colsUi.cols.leaves(true)) m.set(l.field, l.def);
    return m;
  }

  private coerce(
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
      if (typeof v === 'string') {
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
    if (
      !this.fire(
        'import-validate',
        { line: rec.line, data: rec.data, valid: ok },
        false,
      )
    )
      ok = false;
    return ok;
  }

  // -------------------------------------------------------------- planning

  private plan(
    records: TreeImportRow[],
    o: TreeImportOptions,
    extra: Partial<TreeImportReport>,
    raws: Record<string, string>[] = [],
  ): Plan {
    const issues: TreeImportIssue[] = [];
    const defs = this.defs();
    const mode = o.validation ?? 'skipInvalid';
    const skipped = new Set<TreeImportRow>();
    let aborted = false;
    records.forEach((rec, i) => {
      if (aborted) return;
      const before = issues.length;
      const ok = this.coerce(rec, o, issues, defs, raws[i] ?? {});
      if (!ok) {
        if (mode === 'strict') aborted = true;
        else if (mode === 'skipInvalid') skipped.add(rec);
      }
      void before;
    });
    const rows: Resolved[] = [];
    const seen = new Map<string, Resolved>();
    const kept = records.filter((r) => !skipped.has(r));
    const byId = new Set(kept.map((r) => r.id).filter((x): x is string => !!x));
    const parentOf = new Map<string, string | null>();
    let n = 0;
    for (const rec of kept) {
      const id = rec.id ?? `import-${rec.line}-${n++}`;
      if (seen.has(id)) {
        issues.push({
          line: rec.line,
          field: o.idField ?? 'id',
          value: id,
          code: 'duplicate-id',
          message: `duplicate id "${id}"`,
        });
        if (mode === 'strict') aborted = true;
        continue;
      }
      let parentId = rec.parentId ?? null;
      if (
        parentId !== null &&
        !byId.has(parentId) &&
        !this.grid.getNodeById(parentId)
      ) {
        if (o.orphanPolicy === 'reject') {
          issues.push({
            line: rec.line,
            field: o.parentIdField ?? 'parentId',
            value: parentId,
            code: 'orphan',
            message: `parent "${parentId}" does not exist`,
          });
          if (mode === 'strict') aborted = true;
          continue;
        }
        parentId = null;
      }
      parentOf.set(id, parentId);
      const r: Resolved = {
        id,
        parentId,
        level: 0,
        data: rec.data,
        line: rec.line,
      };
      seen.set(id, r);
      rows.push(r);
    }
    // cycles
    const cyc = new Set<string>();
    for (const r of rows) {
      const trail = new Set<string>([r.id]);
      let p = parentOf.get(r.id) ?? null;
      while (p && parentOf.has(p)) {
        if (trail.has(p)) {
          cyc.add(r.id);
          break;
        }
        trail.add(p);
        p = parentOf.get(p) ?? null;
      }
    }
    let clean = rows;
    if (cyc.size) {
      for (const r of rows)
        if (cyc.has(r.id))
          issues.push({
            line: r.line,
            field: o.parentIdField ?? 'parentId',
            value: r.parentId,
            code: 'cycle',
            message: 'parent links form a cycle',
          });
      clean = rows.filter((r) => !cyc.has(r.id));
      if (mode === 'strict') aborted = true;
    }
    // order parents before children and compute levels
    const idx = new Map(clean.map((r) => [r.id, r] as const));
    const ordered: Resolved[] = [];
    const done = new Set<string>();
    const visit = (r: Resolved) => {
      if (done.has(r.id)) return;
      done.add(r.id);
      const p = r.parentId ? idx.get(r.parentId) : undefined;
      if (p) {
        visit(p);
        r.level = p.level + 1;
      }
      ordered.push(r);
    };
    for (const r of clean) visit(r);
    // keep children after parents but preserve source order within a parent
    const kids = new Map<string | null, Resolved[]>();
    for (const r of ordered) {
      const key = r.parentId && idx.has(r.parentId) ? r.parentId : null;
      (kids.get(key) ?? kids.set(key, []).get(key)!).push(r);
    }
    const dfs: Resolved[] = [];
    const walk = (key: string | null) => {
      for (const r of kids.get(key) ?? []) {
        dfs.push(r);
        walk(r.id);
      }
    };
    walk(null);
    const errorLines = new Set(issues.map((i) => i.line));
    const report: TreeImportReport = {
      inserted: 0,
      updated: 0,
      skipped: records.length - dfs.length,
      errors: errorLines.size,
      issues,
      applied: false,
      aborted,
      ...extra,
    };
    return { rows: aborted ? [] : dfs, report };
  }

  // ---------------------------------------------------------------- apply

  private async apply(plan: Plan, o: TreeImportOptions): Promise<void> {
    const g = this.grid as unknown as {
      data: unknown;
      model: { opt: Record<string, unknown> };
    };
    const rep = plan.report;
    const idName = o.idField ?? 'id';
    const kidsName =
      (g.model.opt['childrenField'] as string | undefined) ?? 'children';
    const mode = o.mode ?? 'replace';
    if (mode === 'replace') {
      const flatMode = g.model.opt['dataMode'] === 'flat';
      if (flatMode) {
        const pf =
          (g.model.opt['parentIdField'] as string | undefined) ?? 'parentId';
        g.data = plan.rows.map((r) => ({
          ...r.data,
          [idName]: r.id,
          [pf]: r.parentId,
        }));
      } else {
        const byId = new Map<string, Record<string, unknown>>();
        const roots: Record<string, unknown>[] = [];
        for (const r of plan.rows) {
          const obj: Record<string, unknown> = { ...r.data, [idName]: r.id };
          byId.set(r.id, obj);
          const p = r.parentId ? byId.get(r.parentId) : undefined;
          if (p) ((p[kidsName] ??= []) as unknown[]).push(obj);
          else roots.push(obj);
        }
        g.data = roots;
      }
      rep.inserted = plan.rows.length;
      await this.grid.updateComplete;
    } else {
      const incoming = new Set(plan.rows.map((r) => r.id));
      for (const r of plan.rows) {
        const existing = this.grid.getNodeById(r.id);
        if (existing && mode === 'merge') {
          this.grid.applyTransaction({
            update: [
              { ...(existing.row as object), ...r.data, [idName]: r.id },
            ],
          });
          rep.updated++;
        } else if (existing) {
          rep.skipped++;
          rep.issues.push({
            line: r.line,
            field: idName,
            value: r.id,
            code: 'duplicate-id',
            message: `"${r.id}" already exists`,
          });
        } else {
          this.grid.applyTransaction({
            add: [{ ...r.data, [idName]: r.id }],
            ...(r.parentId ? { parentId: r.parentId } : {}),
          });
          rep.inserted++;
        }
      }
      if (mode === 'merge' && o.deleteMissing) {
        const gone = this.grid
          .findNodes(() => true)
          .map((n) => n.id)
          .filter((id) => !incoming.has(id));
        if (gone.length) this.grid.applyTransaction({ remove: gone });
      }
      await this.grid.updateComplete;
    }
    rep.applied = true;
  }

  private async run(
    records: TreeImportRow[],
    o: TreeImportOptions,
    extra: Partial<TreeImportReport>,
    raws: Record<string, string>[],
    commit: boolean,
  ): Promise<TreeImportReport & { plan: Plan }> {
    const plan = this.plan(records, o, extra, raws);
    if (commit && !plan.report.aborted) await this.apply(plan, o);
    if (commit) {
      this.lastReport = plan.report;
      const { inserted, updated, skipped, errors } = plan.report;
      this.fire('import-complete', { inserted, updated, skipped, errors });
    }
    return { ...plan.report, plan };
  }

  // ----------------------------------------------------------------- JSON

  private parseJson(source: unknown): unknown {
    if (typeof source !== 'string') return source;
    try {
      return JSON.parse(source);
    } catch (e) {
      const msg = String((e as Error).message ?? e);
      let line = 1;
      let col = 1;
      const pos = /position (\d+)/.exec(msg);
      const lc = /line (\d+) column (\d+)/.exec(msg);
      if (lc) {
        line = Number(lc[1]);
        col = Number(lc[2]);
      } else if (pos) {
        const before = source.slice(0, Number(pos[1]));
        line = before.split('\n').length;
        col = Number(pos[1]) - before.lastIndexOf('\n');
      }
      throw new TreeImportError('parse-error', msg, line, col);
    }
  }

  private jsonRecords(
    data: unknown,
    o: TreeImportOptions,
  ): { records: TreeImportRow[]; shape: 'nested' | 'flat' } {
    const list = Array.isArray(data) ? data : [data];
    const key = o.childrenKey ?? 'children';
    const idName = o.idField ?? 'id';
    const parentName = o.parentIdField ?? 'parentId';
    const shape: 'nested' | 'flat' =
      o.shape && o.shape !== 'auto'
        ? o.shape
        : list.some((x) => Array.isArray(treeRead(x, key)))
          ? 'nested'
          : list.some(
                (x) =>
                  x && typeof x === 'object' && parentName in (x as object),
              )
            ? 'flat'
            : 'nested';
    const map = (item: Record<string, unknown>) => {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(item)) {
        if (k === key || k === '_meta') continue;
        out[o.fieldMap?.[k] ?? k] = v;
      }
      return out;
    };
    const records: TreeImportRow[] = [];
    let line = 0;
    if (shape === 'flat') {
      for (const item of list as Record<string, unknown>[]) {
        line++;
        const d = map(item);
        const id = d[idName];
        const parent = d[parentName];
        delete d[parentName];
        delete d[idName];
        records.push({
          line,
          ...(id !== undefined && id !== null ? { id: treeText(id) } : {}),
          parentId:
            parent === undefined || parent === null || parent === ''
              ? null
              : treeText(parent),
          data: d,
        });
      }
    } else {
      const walk = (items: unknown[], parentId: string | null) => {
        for (const item of items as Record<string, unknown>[]) {
          line++;
          const d = map(item);
          const raw = d[idName];
          const id =
            raw !== undefined && raw !== null
              ? treeText(raw)
              : `import-${line}`;
          delete d[idName];
          records.push({ line, id, parentId, data: d });
          const kids = item[key];
          if (Array.isArray(kids)) walk(kids, id);
        }
      };
      walk(list, null);
    }
    return { records, shape };
  }

  async importJson(
    source: unknown,
    options?: TreeImportOptions,
  ): Promise<TreeImportReport> {
    const o = this.o(options);
    const { records, shape } = this.jsonRecords(this.parseJson(source), o);
    const r = await this.run(records, o, { shape }, [], true);
    const { plan: _p, ...rep } = r;
    void _p;
    return rep;
  }

  // ------------------------------------------------------------------ CSV

  private csvRecords(text: string, o: TreeImportOptions) {
    const delimiter =
      !o.delimiter || o.delimiter === 'auto'
        ? treeDetectDelimiter(text)
        : o.delimiter;
    const table = treeCsvParse(text, delimiter);
    const hasHeader = o.hasHeader !== false;
    const leaves = this.grid.colsUi.cols.leaves(true);
    const treeLeaf =
      leaves.find((l) => l.id === this.grid.treeField) ?? leaves[0];
    const header = hasHeader
      ? (table.shift() ?? [])
      : leaves.map((l) => l.field);
    const idName = o.idField ?? 'id';
    const idHeaders = new Set([idName, 'ID', 'Id', 'id']);
    const parentHeaders = new Set([
      o.parentIdField ?? 'parentId',
      'Parent ID',
      'parentId',
      'Parent Id',
    ]);
    const levelHeaders = new Set([o.levelColumnHeader ?? 'Level', 'level']);
    const pathHeaders = new Set(['Path', 'path']);
    const kind = header.map((h) => {
      if (idHeaders.has(h)) return 'id';
      if (parentHeaders.has(h)) return 'parent';
      if (levelHeaders.has(h)) return 'level';
      if (pathHeaders.has(h)) return 'path';
      return 'data';
    });
    const fields = header.map((h) => {
      const mapped = o.columnMap?.[h];
      if (mapped) return mapped;
      const leaf = leaves.find(
        (l) =>
          l.field === h ||
          l.field.toLowerCase() === h.toLowerCase() ||
          l.def.header === h ||
          l.def.exportHeader === h,
      );
      return leaf?.field ?? h;
    });
    const mode =
      o.hierarchyMode ??
      (kind.includes('parent')
        ? 'parentId'
        : kind.includes('level')
          ? 'level'
          : kind.includes('path')
            ? 'path'
            : 'indent');
    const sep = o.pathSeparator ?? '/';
    const records: TreeImportRow[] = [];
    const raws: Record<string, string>[] = [];
    const issues: TreeImportIssue[] = [];
    const treeField = treeLeaf?.field ?? fields[0] ?? 'name';
    // indent unit
    let unit = o.indentString?.length ?? 0;
    if (mode === 'indent' && !unit) {
      for (const row of table) {
        const col = fields.indexOf(treeField);
        const lead = /^ +/.exec(row[col >= 0 ? col : 0] ?? '')?.[0].length ?? 0;
        if (lead && (!unit || lead < unit)) unit = lead;
      }
      unit ||= 2;
    }
    const stack: { id: string; level: number }[] = [];
    const created = new Set<string>();
    let prevLevel = -1;
    table.forEach((cells, i) => {
      const line = i + 1 + (hasHeader ? 1 : 0);
      if (cells.length === 1 && cells[0] === '') return;
      if (cells.length !== header.length)
        issues.push({
          line,
          field: '',
          value: cells.length,
          code: 'field-count',
          message: `expected ${header.length} fields, found ${cells.length}`,
        });
      const data: Record<string, unknown> = {};
      const rawRow: Record<string, string> = {};
      let id: string | undefined;
      let parent: string | null | undefined;
      let level: number | undefined;
      let path: string[] | undefined;
      header.forEach((h, k) => {
        const v = cells[k] ?? '';
        rawRow[h] = v;
        if (kind[k] === 'id') id = v === '' ? undefined : v;
        else if (kind[k] === 'parent') parent = v === '' ? null : v;
        else if (kind[k] === 'level') level = Number.parseInt(v, 10);
        else if (kind[k] === 'path') path = treeSplitPath(v, sep);
        else data[fields[k]!] = v;
      });
      if (mode === 'indent') {
        const text = treeText(data[treeField]);
        const lead = /^[ \t]*/.exec(text)![0];
        const tabs = (lead.match(/\t/g) ?? []).length;
        level = tabs + Math.floor(lead.replace(/\t/g, '').length / unit);
        data[treeField] = text.trim();
      }
      if (mode === 'level' || mode === 'indent') {
        const lv = level ?? 0;
        if (Number.isNaN(lv) || lv < 0 || lv > prevLevel + 1) {
          issues.push({
            line,
            field: o.levelColumnHeader ?? 'Level',
            value: level,
            code: 'level-jump',
            message: `level ${lv} jumps from ${prevLevel}`,
          });
          return;
        }
        while (stack.length && stack[stack.length - 1]!.level >= lv)
          stack.pop();
        const rowId = id ?? `row-${line}`;
        records.push({
          line,
          id: rowId,
          parentId: stack[stack.length - 1]?.id ?? null,
          data,
        });
        raws.push(rawRow);
        stack.push({ id: rowId, level: lv });
        prevLevel = lv;
        return;
      }
      if (mode === 'path') {
        const segs = path ?? [];
        if (!segs.length) {
          issues.push({
            line,
            field: 'Path',
            value: '',
            code: 'empty-path',
            message: 'path is empty',
          });
          return;
        }
        let parentKey: string | null = null;
        segs.forEach((seg, d) => {
          const key = segs.slice(0, d + 1).join('\u0000');
          if (d < segs.length - 1) {
            if (!created.has(key)) {
              created.add(key);
              records.push({
                line,
                id: key,
                parentId: parentKey,
                data: { [treeField]: seg },
              });
              raws.push({});
            }
          } else {
            created.add(key);
            const existing = records.find((r) => r.id === key);
            if (existing)
              Object.assign(existing.data, { ...data, [treeField]: seg });
            else {
              records.push({
                line,
                id: id ?? key,
                parentId: parentKey,
                data: { ...data, [treeField]: seg },
              });
              raws.push(rawRow);
            }
          }
          parentKey = key;
        });
        return;
      }
      records.push({
        line,
        ...(id ? { id } : {}),
        parentId: parent ?? null,
        data,
      });
      raws.push(rawRow);
    });
    return { records, raws, delimiter, mode, issues };
  }

  async importCsv(
    source: string,
    options?: TreeImportOptions,
  ): Promise<TreeImportReport> {
    const o = this.o(options);
    const c = this.csvRecords(source, o);
    const r = await this.run(
      c.records,
      o,
      { delimiter: c.delimiter, hierarchyMode: c.mode },
      c.raws,
      true,
    );
    const { plan: _p, ...rep } = r;
    void _p;
    rep.issues.unshift(...c.issues);
    rep.errors += c.issues.length;
    return rep;
  }

  async importPreview(
    source: string,
    options?: TreeImportOptions & { format?: 'csv' | 'json' },
  ): Promise<TreeImportPreview> {
    const o = this.o(options);
    const json =
      options?.format === 'json' ||
      (options?.format !== 'csv' && /^\s*[[{]/.test(source));
    let run: TreeImportReport & { plan: Plan };
    let pre: TreeImportIssue[] = [];
    if (json) {
      const { records, shape } = this.jsonRecords(this.parseJson(source), o);
      run = await this.run(records, o, { shape }, [], false);
    } else {
      const c = this.csvRecords(source, o);
      run = await this.run(
        c.records,
        o,
        { delimiter: c.delimiter, hierarchyMode: c.mode },
        c.raws,
        false,
      );
      pre = c.issues;
    }
    const { plan, ...rep } = run;
    rep.issues.unshift(...pre);
    rep.errors += pre.length;
    return {
      ...rep,
      rows: plan.rows.map((r) => ({
        id: r.id,
        parentId: r.parentId,
        level: r.level,
        data: r.data,
      })),
    };
  }

  // --------------------------------------------------------------- report

  getImportReport(page?: { page?: number; pageSize?: number }) {
    const rep = this.lastReport;
    const all = rep?.issues ?? [];
    const size = page?.pageSize ?? 100;
    const p = page?.page ?? 0;
    return {
      inserted: rep?.inserted ?? 0,
      updated: rep?.updated ?? 0,
      skipped: rep?.skipped ?? 0,
      errors: rep?.errors ?? 0,
      total: all.length,
      pages: Math.max(1, Math.ceil(all.length / size)),
      page: p,
      issues: all.slice(p * size, (p + 1) * size),
    };
  }

  exportImportReportCsv(): string {
    const rows: unknown[][] = [['line', 'field', 'value', 'code', 'message']];
    for (const i of this.lastReport?.issues ?? [])
      rows.push([
        i.line,
        i.field,
        typeof i.value === 'string' ? i.value : (JSON.stringify(i.value) ?? ''),
        i.code,
        i.message,
      ]);
    return treeCsvSerialize(rows, { lineEnding: 'lf' });
  }
}

const instances = new WeakMap<WarTreeGrid, TreeImport>();

export function get(host: WarTreeGrid): TreeImport {
  let importer = instances.get(host);
  if (!importer) {
    importer = new TreeImport(host);
    instances.set(host, importer);
  }
  return importer;
}
