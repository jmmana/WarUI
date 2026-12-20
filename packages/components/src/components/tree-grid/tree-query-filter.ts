import type {
  TreeColumnFilter,
  TreeFilterModel,
  TreeFilterCondition,
  Criteria,
  TreeFilterDefinition,
  TreeQueryColumn,
} from './tree-query-types.js';
import { devWarn } from '../../base/dev-warn.js';
import type { TreeColumnDef } from './tree-columns.js';
import { TreeQueryParse } from './tree-query-parse.js';

/** Filter model normalization and custom filters. */
export abstract class TreeQueryFilter extends TreeQueryParse {
  /** The normalised filter model (conditions as arrays). */
  normalizeFilter(
    raw: unknown,
    warn: boolean,
  ): { columns: Record<string, TreeColumnFilter>; quickSearch?: string } {
    const columns: Record<string, TreeColumnFilter> = {};
    const model = (raw ?? {}) as Partial<TreeFilterModel>;
    for (const [id, entry] of Object.entries(model.columns ?? {})) {
      if (!this.knownColumn(id)) {
        if (warn)
          devWarn(
            'war-tree-grid',
            `filter model names unknown column "${id}"; ignored.`,
            true,
          );
        continue;
      }
      const e = entry as Partial<TreeColumnFilter> & TreeFilterCondition;
      if ('custom' in e) {
        columns[id] = { conditions: [], custom: e.custom };
        continue;
      }
      const conditions = (
        Array.isArray(e.conditions)
          ? e.conditions
          : e.operator
            ? [e as TreeFilterCondition]
            : []
      )
        .filter((c) => c && typeof c.operator === 'string')
        .map((c) => ({ ...c }));
      if (conditions.length)
        columns[id] = {
          conditions,
          ...(conditions.length > 1
            ? { join: e.join === 'OR' ? 'OR' : 'AND' }
            : {}),
        };
    }
    return {
      columns,
      ...(typeof model.quickSearch === 'string' && model.quickSearch
        ? { quickSearch: model.quickSearch }
        : {}),
    };
  }

  getFilterModel(): TreeFilterModel {
    const m = this.normalizeFilter(this.grid.filterModel, false);
    const q = this.g.quickSearch;
    return JSON.parse(
      JSON.stringify({
        version: 1,
        columns: m.columns,
        ...(q ? { quickSearch: q } : {}),
      }),
    ) as TreeFilterModel;
  }

  filterActive(): boolean {
    return !!this.criteria().active;
  }

  protected criteria(): Criteria {
    const columns = this.normalizeFilter(this.grid.filterModel, false).columns;
    const defs = new Map<string, TreeFilterDefinition>();
    const active: string[] = [];
    for (const [id, f] of Object.entries(columns)) {
      const def = this.columnDef(id);
      const custom = this.customOf(def);
      if (f.custom !== undefined || custom) {
        if (!custom) continue;
        const live = custom.isActive
          ? custom.isActive(f.custom)
          : f.custom !== undefined && f.custom !== null;
        if (!live) continue;
        defs.set(id, custom);
      }
      active.push(id);
    }
    const q = (this.g.quickSearch ?? '').toString();
    const behavior = this.g.quickSearchBehavior ?? 'filter';
    const searchFilter = !!q && behavior === 'filter';
    const external = this.g.externalFilter;
    return {
      columns,
      ids: active,
      defs,
      search: q,
      searchFilter,
      external,
      active: active.length > 0 || searchFilter || !!external,
    };
  }

  protected customOf(
    def: TreeColumnDef & TreeQueryColumn,
  ): TreeFilterDefinition | undefined {
    const f = def.filter;
    if (!f) return undefined;
    return typeof f === 'string' ? this.custom.get(f) : f;
  }

  registerFilter(name: string, definition: TreeFilterDefinition): void {
    this.custom.set(name, definition);
    this.version++;
    this.grid.requestUpdate();
  }

  /** Re-evaluates filters, for state that lives outside the grid. */
  refreshFilters(): void {
    this.version++;
    this.grid.requestUpdate();
    this.afterApply('api');
  }
}
