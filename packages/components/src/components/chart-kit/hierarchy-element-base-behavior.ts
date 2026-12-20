import { html, nothing, type SVGTemplateResult } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { WarChartElement, type ChartBox } from './chart-element.js';
import type { WarChartMark, WarChartTableData } from './chart-types.js';
import type { WarHierarchyNode } from './hierarchy.js';
import type { WarHierarchyView } from './hierarchy-element-types.js';
import { getHierarchyElementHost } from './hierarchy-element-host.js';
import { zoomBy, fields, keeps, categoryOf, filtered, ordered, buildMarks, measureOf, ramp, legendKey, legendEntries, compareValue, pathOf, parentShare, describe, tooltipContent, getTableData, getWarnings } from './hierarchy-element-data.js';
import { getNode, find, setValue, resetValues, top, concentration, isAnomaly, getInsights, zoomTo, drillDown, drillUp, activate, toggleCollapse, toQuery, fromQuery, walk, visibleTree, shownValueOf, labelOf, nodeMark, shapeStyle, draw } from './hierarchy-element-navigation.js';

/** Campos internos, ciclo de vida y delegadores de `WarHierarchyElement`. */
export abstract class HierarchyElementBaseBehavior extends WarChartElement {
  /** Whole tree, before the root and depth limits. */
  protected tree: WarHierarchyNode[] = [];

  protected nodes = new Map<string, WarHierarchyNode>();

  /** Top nodes of the drawn part of the tree. */
  protected shown: WarHierarchyNode[] = [];

  private warnings: string[] = [];

  private reported = '';

  private earlier = new Map<string, number>();

  private pointers = new Map<number, { x: number; y: number }>();

  protected abstract drawTree(
    roots: WarHierarchyNode[],
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[];

  override connectedCallback(): void {
    super.connectedCallback();
    const root = this.renderRoot as ShadowRoot;
    const listen = (type: string, run: (event: PointerEvent) => void) => {
      const handler = (event: Event) => run(event as PointerEvent);
      root.addEventListener(type, handler, { passive: false });
      this.disposables.add(() => root.removeEventListener(type, handler));
    };
    const spread = () => {
      const [a, b] = [...getHierarchyElementHost(this).pointers.values()];
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    listen('pointerdown', (e) =>
      getHierarchyElementHost(this).pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }),
    );
    listen('pointermove', (e) => {
      const last = getHierarchyElementHost(this).pointers.get(e.pointerId);
      if (!getHierarchyElementHost(this).zoomable || !last) return;
      const distance = spread();
      getHierarchyElementHost(this).pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (distance) this.zoomBy(spread() / distance);
      else if (getHierarchyElementHost(this).zoom > 1) {
        getHierarchyElementHost(this).panX += e.clientX - last.x;
        getHierarchyElementHost(this).panY += e.clientY - last.y;
      }
    });
    for (const type of ['pointerup', 'pointercancel'])
      listen(type, (e) => getHierarchyElementHost(this).pointers.delete(e.pointerId));
    listen('wheel', (e) => {
      if (!getHierarchyElementHost(this).zoomable) return;
      e.preventDefault();
      this.zoomBy((e as unknown as WheelEvent).deltaY < 0 ? 1.2 : 1 / 1.2);
    });
  }

  zoomBy(factor: number): void { zoomBy(getHierarchyElementHost(this), factor); }

  private fields() { return fields(getHierarchyElementHost(this)); }

  private keeps(node: WarHierarchyNode): boolean { return keeps(getHierarchyElementHost(this), node); }

  private categoryOf(node: WarHierarchyNode): string | undefined { return categoryOf(getHierarchyElementHost(this), node); }

  /** Drops filtered leaves and re-adds the branches above them. */
  private filtered(list: WarHierarchyNode[]): WarHierarchyNode[] { return filtered(getHierarchyElementHost(this), list); }

  private ordered(list: WarHierarchyNode[]): WarHierarchyNode[] { return ordered(getHierarchyElementHost(this), list); }

  protected override buildMarks(records: unknown[]): WarChartMark[] { return buildMarks(getHierarchyElementHost(this), records); }

  /** The number that colours a node. */
  private measureOf(node: WarHierarchyNode): number { return measureOf(getHierarchyElementHost(this), node); }

  private ramp(value: number, low: number, high: number): string { return ramp(getHierarchyElementHost(this), value, low, high); }

  protected override legendKey(mark: WarChartMark): string { return legendKey(getHierarchyElementHost(this), mark); }

  protected override legendEntries() { return legendEntries(getHierarchyElementHost(this)); }

  protected override compareValue(mark: WarChartMark): number | undefined { return compareValue(getHierarchyElementHost(this), mark); }

  /** Labels from the top branch down to the node. */
  pathOf(key: string): string[] { return pathOf(getHierarchyElementHost(this), key); }

  private parentShare(key: string): number { return parentShare(getHierarchyElementHost(this), key); }

  protected override describe(mark: WarChartMark): string { return describe(getHierarchyElementHost(this), mark); }

  protected override tooltipContent(mark: WarChartMark): unknown { return tooltipContent(getHierarchyElementHost(this), mark); }

  override getTableData(): WarChartTableData { return getTableData(getHierarchyElementHost(this)); }

  /** Problems found in the data. */
  getWarnings(): string[] { return getWarnings(getHierarchyElementHost(this)); }

  /** A copy of one node of the tree. */
  getNode(key: string): WarHierarchyNode | undefined { return getNode(getHierarchyElementHost(this), key); }

  /** Keys of the nodes whose label contains the text. */
  find(text: string): string[] { return find(getHierarchyElementHost(this), text); }

  /** Replaces the value of a leaf without touching `data`. */
  setValue(key: string, value: number): void { setValue(getHierarchyElementHost(this), key, value); }

  resetValues(): void { resetValues(getHierarchyElementHost(this)); }

  /** The largest leaves. */
  top(count = 5): { key: string; label: string; value: number }[] { return top(getHierarchyElementHost(this), count); }

  /** How few leaves make up the total. */
  concentration(): { leaves: number; for80: number; topShare: number } { return concentration(getHierarchyElementHost(this)); }

  isAnomaly(key: string): boolean { return isAnomaly(getHierarchyElementHost(this), key); }

  /** Plain sentences about the drawn tree. */
  getInsights(): string[] { return getInsights(getHierarchyElementHost(this)); }

  /** Draws the node as the whole chart; an empty key returns to the top. */
  zoomTo(key: string): void { zoomTo(getHierarchyElementHost(this), key); }

  override drillDown(key: string): boolean { return drillDown(getHierarchyElementHost(this), key); }

  override drillUp(): void { drillUp(getHierarchyElementHost(this)); }

  protected override activate(mark: WarChartMark, extend = false): void { activate(getHierarchyElementHost(this), mark, extend); }

  toggleCollapse(key: string): void { toggleCollapse(getHierarchyElementHost(this), key); }

  override getState(): WarHierarchyView {
    return {
      ...super.getState(),
      root: getHierarchyElementHost(this).rootKey,
      collapsed: [...getHierarchyElementHost(this).collapsedKeys],
      search: getHierarchyElementHost(this).search,
      zoom: getHierarchyElementHost(this).zoom,
    };
  }

  override setState(state: Partial<WarHierarchyView>): void {
    super.setState(state);
    if (state.root !== undefined) getHierarchyElementHost(this).rootKey = state.root;
    if (state.collapsed) getHierarchyElementHost(this).collapsedKeys = [...state.collapsed];
    if (state.search !== undefined) getHierarchyElementHost(this).search = state.search;
    if (state.zoom !== undefined) getHierarchyElementHost(this).zoom = state.zoom;
  }

  /** The view as a query string for a link. */
  toQuery(): string { return toQuery(getHierarchyElementHost(this)); }

  fromQuery(query: string): void { fromQuery(getHierarchyElementHost(this), query); }

  /** Arrows walk the tree: up to the parent, down to a child, sideways. */
  private walk(event: KeyboardEvent): void { walk(getHierarchyElementHost(this), event); }

  /** The nodes of `shown` that are not hidden by the legend. */
  protected visibleTree(marks: WarChartMark[]): WarHierarchyNode[] { return visibleTree(getHierarchyElementHost(this), marks); }

  private shownValueOf(node: WarHierarchyNode): number { return shownValueOf(getHierarchyElementHost(this), node); }

  /** Label text of a node, following `labels`. */
  protected labelOf(mark: WarChartMark): string { return labelOf(getHierarchyElementHost(this), mark); }

  /** Wraps one node with the search, emphasis and target states. */
  protected nodeMark(mark: WarChartMark, index: number, content: SVGTemplateResult,): SVGTemplateResult { return nodeMark(getHierarchyElementHost(this), mark, index, content); }

  protected shapeStyle(mark: WarChartMark, index: number): string { return shapeStyle(getHierarchyElementHost(this), mark, index); }

  protected override draw(marks: WarChartMark[], box: ChartBox,): SVGTemplateResult { return draw(getHierarchyElementHost(this), marks, box); }

  override render() {
    const root = getHierarchyElementHost(this).nodes.get(getHierarchyElementHost(this).rootKey);
    const crumbs = this.pathOf(getHierarchyElementHost(this).rootKey);
    const box = cssomStyle({
      'font-size': '0.85em',
      'margin-block': '0.25rem',
    });
    return html`${
      root
        ? html`<nav part="breadcrumb" aria-label=${this.text.back} style=${box}>
            <button type="button" @click=${() => this.zoomTo('')}>
              ${this.text.all}
            </button>
            ${crumbs.map((label, i) => {
              let node = root;
              for (let up = crumbs.length - 1 - i; up > 0; up--)
                node = getHierarchyElementHost(this).nodes.get(node.parent)!;
              const key = node.key;
              return html` ›
                <button
                  type="button"
                  aria-current=${key === getHierarchyElementHost(this).rootKey ? 'location' : 'false'}
                  @click=${() => this.zoomTo(key)}
                >
                  ${label}
                </button>`;
            })}
          </nav>`
        : nothing
    }${super.render()}${this.renderFeature('extras', box)}`;
  }
}
