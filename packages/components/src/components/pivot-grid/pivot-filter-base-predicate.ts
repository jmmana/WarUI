import type { Ctx, StageTests, AggregateEntry, WarPivotGridEvaluationStage } from './pivot-filter-model-types.js';
import { getGroupsAtLevel } from './pivot-filter-model-functions.js';
import { type WarPivotGridFilter, isLabelMatch, isDateMatch, memberText, isAggregateFilter, type PivotCandidate, isValueMatch, getRankedCandidates } from './pivot-filter-sort.js';
import { type WarPivotGridResult, PivotEngine, type WarPivotGridLayout, type PivotAxisNode, getCellKey } from './pivot-engine.js';
import { PivotFilterDescribeBase } from './pivot-filter-base-describe.js';


/** The record predicate built from the filters. */
export class PivotFilterPredicateBase extends PivotFilterDescribeBase {
  // ------------------------------------------------------------ evaluation

  protected recordPass(
    f: WarPivotGridFilter,
    field: string,
  ): (c: Ctx) => boolean {
    const locale = this.host.locale();
    const now = this.host.now();
    switch (f.type) {
      case 'label':
        return (c) => {
          const raw = c.value(field);
          const label =
            raw === null || raw === undefined ? null : c.label(field);
          return isLabelMatch(f, label, locale);
        };
      case 'date':
        return (c) => isDateMatch(f, c.value(field), now);
      case 'members': {
        const inc = f.include?.map(String);
        const exc = f.exclude?.map(String);
        return (c) => {
          const v = memberText(c.value(field));
          if (inc && !inc.includes(v)) return false;
          return !exc?.includes(v);
        };
      }
      default:
        return () => true;
    }
  }


  protected scratch(
    predicate: (c: Ctx) => boolean,
    rows: readonly string[],
    columns: readonly string[],
  ): WarPivotGridResult {
    const cfg = { ...this.host.engineConfig() };
    delete cfg.layout;
    const engine = new PivotEngine(cfg);
    engine.setData(this.host.records());
    const layout: WarPivotGridLayout = {
      rows,
      columns,
      values: this.host.values(),
      recordFilter: predicate,
    };
    engine.setLayout(layout);
    const result = engine.compute();
    engine.dispose();
    return result;
  }


  protected measureIndex(measure: string | undefined): number {
    const values = this.host.values();
    if (!measure) return 0;
    const i = values.findIndex(
      (v) => (v.id ?? v.field) === measure || v.field === measure,
    );
    return Math.max(0, i);
  }


  /** The record predicate for the current filter state, or undefined for none. */
  predicate(): ((c: Ctx) => boolean) | undefined {
    this.steps = [];
    const tests: StageTests = { report: [], member: [], value: [], topBottom: [] };
    const aggregate: AggregateEntry[] = [];
    this.collectReportTests(tests);
    this.collectFieldTests(tests, aggregate);
    const order = this.host.order();
    const staged = (stage: WarPivotGridEvaluationStage) => (c: Ctx) =>
      tests[stage].every((t) => t(c));
    let current: (c: Ctx) => boolean = (c) =>
      order.every((s) => s === 'value' || s === 'topBottom' || staged(s)(c));
    for (const stage of order) {
      if (stage !== 'value' && stage !== 'topBottom') continue;
      for (const a of aggregate.filter((x) => x.stage === stage))
        current = this.chainAggregate(a, stage, current);
    }
    const any =
      Object.values(tests).some((t) => t.length) || aggregate.length > 0;
    return any ? current : undefined;
  }


  /** Report filter selections as record tests, with their explain steps. */
  protected collectReportTests(tests: StageTests) {
    for (const [field, sel] of this.report) {
      const keys = new Set(sel.map(String));
      tests.report.push((c) => keys.has(memberText(c.value(field))));
      this.steps.push({
        stage: 'report',
        field,
        type: 'report',
        description: this.describe(field),
        membersBefore: 0,
        membersAfter: keys.size,
      });
    }
  }


  /** Member and report-scope filters as record tests; aggregate ones are kept apart. */
  protected collectFieldTests(tests: StageTests, aggregate: AggregateEntry[]) {
    const reportFields = new Set(this.host.reportFilters().map((r) => r.field));
    for (const field of new Set([
      ...this.filters.keys(),
      ...this.host.memberFilters().keys(),
    ])) {
      const stageBase = reportFields.has(field) ? 'report' : 'member';
      for (const f of this.getFilters(field)) {
        if (isAggregateFilter(f))
          aggregate.push({
            field,
            filter: f,
            stage: f.type === 'value' ? 'value' : 'topBottom',
          });
        else {
          tests[stageBase].push(this.recordPass(f, field));
          this.steps.push({
            stage: stageBase,
            field,
            type: f.type,
            description: this.describe(field),
            membersBefore: 0,
            membersAfter: 0,
          });
        }
      }
    }
  }


  /** Narrows the record test to the members an aggregate filter lets through. */
  protected chainAggregate(
    a: AggregateEntry,
    stage: WarPivotGridEvaluationStage,
    prev: (c: Ctx) => boolean,
  ): (c: Ctx) => boolean {
    const allowed = this.allowedFor(a.field, a.filter, prev);
    if (!allowed) return prev;
    const { axisFields, level, keys } = allowed;
    this.steps.push({
      stage,
      field: a.field,
      type: a.filter.type,
      description: this.describe(a.field),
      membersBefore: allowed.before,
      membersAfter: keys.size,
    });
    return (c) =>
      prev(c) &&
      keys.has(
        axisFields
          .slice(0, level + 1)
          .map((f) => c.key(f))
          .join('\u0001'),
      );
  }


  protected allowedFor(
    field: string,
    f: WarPivotGridFilter,
    base: (c: Ctx) => boolean,
  ):
    | {
        axisFields: readonly string[];
        level: number;
        keys: Set<string>;
        before: number;
      }
    | undefined {
    const rows = this.host.rows();
    const columns = this.host.columns();
    const onRows = rows.includes(field);
    const onCols = columns.includes(field);
    if (!onRows && !onCols) {
      this.host.warn(
        `filter on "${field}" ignored: the field is not on an axis`,
      );
      return undefined;
    }
    const axisFields = onRows ? rows : columns;
    const level = axisFields.indexOf(field);
    const result = this.scratch(
      base,
      onRows ? rows : [],
      onCols && !onRows ? columns : [],
    );
    const tree = onRows ? result.rowTree : result.colTree;
    const vi = this.measureIndex('measure' in f ? f.measure : undefined);
    const valueAt = (n: PivotAxisNode): number | null => {
      const key = onRows ? getCellKey(n.path, []) : getCellKey([], n.path);
      const v = result.cells[key]?.[vi];
      return typeof v === 'number' ? v : null;
    };
    const groups = getGroupsAtLevel(tree, level);
    const scope = 'scope' in f && f.scope ? f.scope : 'perParent';
    const groupsToUse = scope === 'global' ? [groups.flat()] : groups;
    const decimals = this.host.values()[vi]?.decimalScale;
    const { keys, before } = this.collectAllowedKeys(
      f,
      groupsToUse,
      valueAt,
      decimals,
    );
    return { axisFields, level, keys, before };
  }


  /** Keys of the members of each group that pass a value or ranking filter. */
  protected collectAllowedKeys(
    f: WarPivotGridFilter,
    groups: PivotAxisNode[][],
    valueAt: (n: PivotAxisNode) => number | null,
    decimals: number | undefined,
  ): { keys: Set<string>; before: number } {
    const keys = new Set<string>();
    let before = 0;
    const cand = (n: PivotAxisNode): PivotCandidate => ({
      path: n.path,
      label: n.label,
      value: valueAt(n),
    });
    for (const g of groups) {
      before += g.length;
      if (f.type === 'value') {
        for (const n of g)
          if (isValueMatch(f, valueAt(n), decimals))
            keys.add(n.path.join('\u0001'));
      } else if (
        f.type === 'topN' ||
        f.type === 'topPercent' ||
        f.type === 'topSum'
      ) {
        for (const c of getRankedCandidates(f, g.map(cand)))
          keys.add(c.path.join('\u0001'));
      }
    }
    return { keys, before };
  }

  /** Report filters only, for the `all` totals mode. */
  unfiltered(): WarPivotGridResult {
    const tests = [...this.report].map(([field, sel]) => {
      const keys = new Set(sel.map(String));
      return (c: Ctx) => keys.has(memberText(c.value(field)));
    });
    return this.scratch(
      (c) => tests.every((t) => t(c)),
      this.host.rows(),
      this.host.columns(),
    );
  }
}
