/** TREE-A10-F16, TREE-A10-F17, TREE-A10-F18: import and validation. */
/**
 * Import into war-tree-grid (A10): JSON and CSV sources, hierarchy
 * reconstruction, merge modes, type coercion and an error report.
 */
import type { WarTreeGrid } from '../war-tree-grid.js';
import { treeCsvSerialize, type TreeImportIssue, type TreeImportRow } from '../tree-io-core.js';
import { applyImportPlan } from './importing/importing-apply.js';
import { emitImportEvent, resolveImportOptions } from './importing/importing-context.js';
import { parseCsvRecords } from './importing/importing-csv.js';
import { parseImportJson, parseJsonRecords } from './importing/importing-json.js';
import { computeImportPlan } from './importing/importing-plan.js';
import type {
  Plan,
  TreeImportOptions,
  TreeImportPreview,
  TreeImportReport,
} from './importing/importing-types.js';

export { treeSplitPath } from './importing/importing-paths.js';
export { TreeImportError } from './importing/importing-types.js';
export type {
  TreeImportOptions,
  TreeImportPreview,
  TreeImportReport,
} from './importing/importing-types.js';

export class TreeImport {
  lastReport: TreeImportReport | undefined;

  constructor(private readonly grid: WarTreeGrid) {}

  private async run(
    records: TreeImportRow[],
    o: TreeImportOptions,
    extra: Partial<TreeImportReport>,
    raws: Record<string, string>[],
    commit: boolean,
  ): Promise<TreeImportReport & { plan: Plan }> {
    const plan = computeImportPlan(this.grid, records, o, extra, raws);
    if (commit && !plan.report.aborted) await applyImportPlan(this.grid, plan, o);
    if (commit) {
      this.lastReport = plan.report;
      const { inserted, updated, skipped, errors } = plan.report;
      emitImportEvent(this.grid, 'import-complete', {
        inserted,
        updated,
        skipped,
        errors,
      });
    }
    return { ...plan.report, plan };
  }

  async importJson(
    source: unknown,
    options?: TreeImportOptions,
  ): Promise<TreeImportReport> {
    const o = resolveImportOptions(this.grid, options);
    const { records, shape } = parseJsonRecords(parseImportJson(source), o);
    const r = await this.run(records, o, { shape }, [], true);
    const { plan: _p, ...rep } = r;
    void _p;
    return rep;
  }

  async importCsv(
    source: string,
    options?: TreeImportOptions,
  ): Promise<TreeImportReport> {
    const o = resolveImportOptions(this.grid, options);
    const c = parseCsvRecords(this.grid, source, o);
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
    const o = resolveImportOptions(this.grid, options);
    const json =
      options?.format === 'json' ||
      (options?.format !== 'csv' && /^\s*[[{]/.test(source));
    let run: TreeImportReport & { plan: Plan };
    let pre: TreeImportIssue[] = [];
    if (json) {
      const { records, shape } = parseJsonRecords(parseImportJson(source), o);
      run = await this.run(records, o, { shape }, [], false);
    } else {
      const c = parseCsvRecords(this.grid, source, o);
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
