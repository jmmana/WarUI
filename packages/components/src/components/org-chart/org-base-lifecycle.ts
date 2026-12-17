import { html, type PropertyValues, type SVGTemplateResult } from 'lit';
import { WarChartElement, type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import { type OrgLayout, type WarOrgChartPlaced } from './org-layout.js';
import type { OrgTree, WarOrgChartIssue, WarOrgChartNode } from './org-tree.js';
import type { WarOrgChartTourStep, WarOrgChartUsage } from './org-types.js';
import { getOrgChartHost } from './org-host.js';
import { issues, validate, node, nameOf, titleOf, rollupOf, tagsOf, categoryOf, matching, passes, filtering, shownKids, isAssistant, reportsOf, getAssistants, subtreeHas, top, legendKey, direct, describe, compareValue, compareTree, tooltipContent, getTableData } from './org-nodes.js';
import { buildMarks } from './org-marks.js';
import { edit } from './org-mutations.js';
import { sizeOf, lines, card, diffOf, spanFlag } from './org-cards.js';
import { plan, stripHeight, effectiveZoomRaw, draw, summaryView, detailView, tourView, crumbs } from './org-render.js';

/** Campos privados, ciclo de vida de Lit, marcas, tarjetas y renderizado de `WarOrgChart`. */
export class OrgBaseLifecycle extends WarChartElement {
  private tree: OrgTree = { roots: [], nodes: new Map(), issues: [] };

  private extra = new Map<string, unknown[]>();

  private reported = '';

  private layout: OrgLayout | undefined;

  private lastBox: ChartBox = { width: 360, height: 260 };

  private undoStack: unknown[][] = [];

  private redoStack: unknown[][] = [];

  private baseline: unknown[] | undefined;

  private usage: WarOrgChartUsage = {
    selections: 0,
    toggles: 0,
    searches: 0,
    edits: 0,
  };

  private categories: string[] = [];

  private dragging: string | undefined;

  private loading_ = new Set<string>();

  private stackedParents = new Set<string>();

  private filterLit = false;

  private sizes = new Map<string, { siblings: number; at: number }>();

  private compareCache: { data: unknown[]; tree: OrgTree } | undefined;

  private tourSteps: WarOrgChartTourStep[] = [];

  /** Problems found in the current records. */
  get issues(): WarOrgChartIssue[] { return issues(getOrgChartHost(this)); }

  validate(): WarOrgChartIssue[] { return validate(getOrgChartHost(this)); }

  private node(key: string): WarOrgChartNode | undefined { return node(getOrgChartHost(this), key); }

  private nameOf(node: WarOrgChartNode): string { return nameOf(getOrgChartHost(this), node); }

  private titleOf(node: WarOrgChartNode): string { return titleOf(getOrgChartHost(this), node); }

  private rollupOf(node: WarOrgChartNode): number { return rollupOf(getOrgChartHost(this), node); }

  private tagsOf(node: WarOrgChartNode): string[] { return tagsOf(getOrgChartHost(this), node); }

  private categoryOf(node: WarOrgChartNode): string { return categoryOf(getOrgChartHost(this), node); }

  private matching(node: WarOrgChartNode, query: string): boolean { return matching(getOrgChartHost(this), node, query); }

  private passes(node: WarOrgChartNode): boolean { return passes(getOrgChartHost(this), node); }

  private get filtering(): boolean { return filtering(getOrgChartHost(this)); }

  /** The children of a node that are shown, after collapsing and depth. */
  private shownKids(node: WarOrgChartNode, base: number): WarOrgChartNode[] { return shownKids(getOrgChartHost(this), node, base); }

  private isAssistant(node: WarOrgChartNode): boolean { return isAssistant(getOrgChartHost(this), node); }

  /** Direct reports that sit in the reporting rows, without assistants. */
  private reportsOf(node: WarOrgChartNode): WarOrgChartNode[] { return reportsOf(getOrgChartHost(this), node); }

  /** Assistants of a node, by key. */
  getAssistants(key: string): string[] { return getAssistants(getOrgChartHost(this), key); }

  private subtreeHas(node: WarOrgChartNode): boolean { return subtreeHas(getOrgChartHost(this), node); }

  private get top(): WarOrgChartNode[] { return top(getOrgChartHost(this)); }

  protected override buildMarks(records: unknown[]): WarChartMark[] { return buildMarks(getOrgChartHost(this), records); }

  protected override legendKey(mark: WarChartMark): string { return legendKey(getOrgChartHost(this), mark); }

  private direct(node: WarOrgChartNode): number { return direct(getOrgChartHost(this), node); }

  protected override describe(mark: WarChartMark): string { return describe(getOrgChartHost(this), mark); }

  protected override compareValue(mark: WarChartMark): number | undefined { return compareValue(getOrgChartHost(this), mark); }

  private compareTree(): OrgTree { return compareTree(getOrgChartHost(this)); }

  protected override tooltipContent(mark: WarChartMark): unknown { return tooltipContent(getOrgChartHost(this), mark); }

  override getTableData(): WarChartTableData { return getTableData(getOrgChartHost(this)); }

  private sizeOf(node: WarOrgChartNode): { width: number; height: number } { return sizeOf(getOrgChartHost(this), node); }

  private lines(node: WarOrgChartNode): string[] { return lines(getOrgChartHost(this), node); }

  private card(mark: WarChartMark, index: number, p: WarOrgChartPlaced, zoom: number,): SVGTemplateResult { return card(getOrgChartHost(this), mark, index, p, zoom); }

  private diffOf(key: string): 'added' | 'moved' | '' { return diffOf(getOrgChartHost(this), key); }

  private spanFlag(node: WarOrgChartNode): string { return spanFlag(getOrgChartHost(this), node); }

  override render() {
    const chart = super.render();
    return getOrgChartHost(this).tableView
      ? html`<div class="org-split">
          ${chart}${this.renderFeature('table')}
        </div>`
      : chart;
  }

  /** Places the shown nodes; runs before every render. */
  private plan(): void { plan(getOrgChartHost(this)); }

  protected override plotBox(): ChartBox {
    const box = super.plotBox();
    const height =
      this.height > 0
        ? this.height
        : Math.max(
            160,
            Math.ceil(
              (getOrgChartHost(this).layout?.height ?? 160) * this.effectiveZoomRaw() + 8,
            ),
          );
    getOrgChartHost(this).lastBox = { width: box.width, height: height + this.stripHeight() };
    return getOrgChartHost(this).lastBox;
  }

  private stripHeight(): number { return stripHeight(getOrgChartHost(this)); }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (getOrgChartHost(this).editing && changed.has('editing')) {
      const input =
        this.renderRoot.querySelector<HTMLInputElement>('.inline-edit');
      input?.focus?.();
      input?.select?.();
    }
  }

  private effectiveZoomRaw(): number { return effectiveZoomRaw(getOrgChartHost(this)); }

  protected override draw(marks: WarChartMark[], box: ChartBox,): SVGTemplateResult[] { return draw(getOrgChartHost(this), marks, box); }

  private summaryView(box: ChartBox): SVGTemplateResult { return summaryView(getOrgChartHost(this), box); }

  private detailView(key: string, box: ChartBox,): SVGTemplateResult | undefined { return detailView(getOrgChartHost(this), key, box); }

  private tourView(box: ChartBox): SVGTemplateResult { return tourView(getOrgChartHost(this), box); }

  private crumbs(): SVGTemplateResult { return crumbs(getOrgChartHost(this)); }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const dim = this.filtering && getOrgChartHost(this).filterMode === 'dim';
    if (dim) {
      const pass = [...getOrgChartHost(this).tree.nodes.values()]
        .filter((n) => this.passes(n))
        .map((n) => n.key);
      if (pass.join() !== this.highlightKeys.join()) this.highlightKeys = pass;
    } else if (getOrgChartHost(this).filterLit) this.highlightKeys = [];
    getOrgChartHost(this).filterLit = dim;
    this.plan();
  }
}
