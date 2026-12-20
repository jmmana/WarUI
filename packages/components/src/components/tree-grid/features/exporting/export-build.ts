import { devWarn } from '../../../../base/dev-warn.js';
import type { TreeExportOptions } from '../../tree-io.js';
import {
  computeGrandTotal,
  computeParentAgg,
  countSummaryRows,
  createAggContext,
} from './export-aggregates.js';
import { buildLeadColumns, makePathOf } from './export-lead.js';
import { applySummaryRows, type SummaryResult } from './export-summary.js';
import type { ExportBuild } from './export-types.js';
import { TreeExportValues } from './export-values.js';

/** Export base: builds the export model shared by every renderer. */
export class TreeExportBuild extends TreeExportValues {
  protected async build(
    format: string,
    o: TreeExportOptions,
    cancelled: () => boolean,
    progress: (done: number, total: number) => void,
    warnings: string[],
  ): Promise<ExportBuild> {
    const warn = (m: string) => {
      warnings.push(m);
      devWarn('war-tree-grid', m, true);
    };
    const setup = this.prepareExport(format, o, warn);
    const { rows, cols, modes, treeIdx, raw } = setup;
    const flatFormat = format !== 'json';
    const sanitize =
      o.sanitizeFormulas !== false && (format === 'csv' || format === 'txt');
    const selected = new Set(
      format === 'json' && o.includeRowMeta
        ? this.grid.getSelectedKeys({ includeHidden: true })
        : [],
    );
    const { values, labels } = await this.collectValues(
      format,
      o,
      setup,
      cancelled,
      progress,
    );
    const labelOf = (id: string) => labels.get(id) ?? id;
    const pathOf = makePathOf(labels, o.pathSeparator ?? '/');
    const { lead, leadVals } = flatFormat
      ? buildLeadColumns(modes, o, pathOf)
      : { lead: [], leadVals: [] };
    const ctx = createAggContext(
      this.grid,
      rows,
      cols,
      o,
      format,
      lead.length,
      warn,
    );
    const parentAgg = computeParentAgg(ctx, warn);
    const summaryRows = countSummaryRows(ctx, o, format, warn);
    const total = computeGrandTotal(ctx, cols, o, summaryRows);
    const out: SummaryResult = summaryRows
      ? applySummaryRows({ ctx, cols, o, values, labels, treeIdx, parentAgg })
      : { rows, values, agg: parentAgg, lastDesc: ctx.lastDesc };
    return {
      rows: out.rows,
      cols,
      values: out.values,
      headers: [...lead, ...cols.map((c) => c.header)],
      lead,
      leadVals,
      indent: flatFormat && modes.includes('indent'),
      indentStr: o.indentString ?? '  ',
      treeIdx,
      parentAgg: out.agg,
      total,
      formulas: ctx.formulas,
      sanitize,
      prefix: o.sanitizePrefix ?? "'",
      exempt: new Set(o.sanitizeExemptColumns ?? []),
      selected,
      labelOf,
      pathOf,
      raw,
      lastDesc: out.lastDesc,
    };
  }
}
