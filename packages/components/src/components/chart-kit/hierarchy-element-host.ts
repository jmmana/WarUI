import type { ChartElementInternals } from './chart-element-host.js';
import type { WarHierarchyElement } from './hierarchy-element.js';
import type { SVGTemplateResult } from 'lit';
import type { ChartBox } from './chart-element.js';
import type { WarChartMark } from './chart-types.js';
import type { WarHierarchyNode } from './hierarchy.js';

/** Private and protected members of WarHierarchyElement used by the split modules. */
export interface HierarchyElementInternals extends ChartElementInternals {
  drawTree(nodes: WarHierarchyNode[], marks: WarChartMark[], box: { width: number; height: number }): unknown;
  edits: Map<string, number>;
  tree: WarHierarchyNode[];
  nodes: Map<string, WarHierarchyNode>;
  shown: WarHierarchyNode[];
  warnings: string[];
  reported: string;
  earlier: Map<string, number>;
  pointers: Map<number, { x: number; y: number; }>;
  fields(): { id: string; parent: string; label: string; value: string; children: string; groupBy: string[] | undefined; branchValue: "sum" | "own"; };
  keeps(node: WarHierarchyNode): boolean;
  categoryOf(node: WarHierarchyNode): string | undefined;
  filtered(list: WarHierarchyNode[]): WarHierarchyNode[];
  ordered(list: WarHierarchyNode[]): WarHierarchyNode[];
  buildMarks(records: unknown[]): WarChartMark[];
  measureOf(node: WarHierarchyNode): number;
  ramp(value: number, low: number, high: number): string;
  legendKey(mark: WarChartMark): string;
  legendEntries(): { index: number; label: string; color: string; hidden: boolean; active: boolean; value: string | undefined; }[];
  compareValue(mark: WarChartMark): number | undefined;
  parentShare(key: string): number;
  describe(mark: WarChartMark): string;
  tooltipContent(mark: WarChartMark): unknown;
  activate(mark: WarChartMark, extend?: boolean): void;
  walk(event: KeyboardEvent): void;
  visibleTree(marks: WarChartMark[]): WarHierarchyNode[];
  shownValueOf(node: WarHierarchyNode): number;
  labelOf(mark: WarChartMark): string;
  nodeMark(mark: WarChartMark, index: number, content: SVGTemplateResult): SVGTemplateResult;
  shapeStyle(mark: WarChartMark, index: number): string;
  draw(marks: WarChartMark[], box: ChartBox): SVGTemplateResult;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarHierarchyElement as the split modules see it: public members plus HierarchyElementInternals. */
export type HierarchyElementHost = Pick<WarHierarchyElement, keyof WarHierarchyElement> & HierarchyElementInternals;

/** Gives the split modules typed access to the element's private members. */
export function getHierarchyElementHost(element: object): HierarchyElementHost {
  return element as unknown as HierarchyElementHost;
}
