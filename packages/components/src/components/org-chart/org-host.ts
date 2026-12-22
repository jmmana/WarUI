import type { WarOrgChart } from './war-org-chart.js';
import type { PropertyValues, SVGTemplateResult } from 'lit';
import { type ChartBox } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import type { OrgLayout, WarOrgChartPlaced } from './org-layout.js';
import type { OrgTree, WarOrgChartNode } from './org-tree.js';
import type { WarOrgChartTourStep, WarOrgChartUsage } from './org-types.js';

/** Private and protected members of WarOrgChart used by the split modules. */
export interface OrgChartInternals {
  editing: string;
  tourIndex: number;
  loaded: number;
  editVersion: number;
  tree: OrgTree;
  extra: Map<string, unknown[]>;
  reported: string;
  layout: OrgLayout | undefined;
  lastBox: ChartBox;
  undoStack: unknown[][];
  redoStack: unknown[][];
  baseline: unknown[] | undefined;
  usage: WarOrgChartUsage;
  categories: string[];
  dragging: string | undefined;
  loading_: Set<string>;
  treeKey(event: KeyboardEvent): void;
  node(key: string): WarOrgChartNode | undefined;
  nameOf(node: WarOrgChartNode): string;
  titleOf(node: WarOrgChartNode): string;
  rollupOf(node: WarOrgChartNode): number;
  tagsOf(node: WarOrgChartNode): string[];
  categoryOf(node: WarOrgChartNode): string;
  matching(node: WarOrgChartNode, query: string): boolean;
  passes(node: WarOrgChartNode): boolean;
  readonly filtering: boolean;
  shownKids(node: WarOrgChartNode, base: number): WarOrgChartNode[];
  isAssistant(node: WarOrgChartNode): boolean;
  reportsOf(node: WarOrgChartNode): WarOrgChartNode[];
  subtreeHas(node: WarOrgChartNode): boolean;
  readonly top: WarOrgChartNode[];
  buildMarks(records: unknown[]): WarChartMark[];
  stackedParents: Set<string>;
  filterLit: boolean;
  sizes: Map<string, { siblings: number; at: number; }>;
  legendKey(mark: WarChartMark): string;
  direct(node: WarOrgChartNode): number;
  describe(mark: WarChartMark): string;
  compareValue(mark: WarChartMark): number | undefined;
  compareCache: { data: unknown[]; tree: OrgTree; } | undefined;
  compareTree(): OrgTree;
  tooltipContent(mark: WarChartMark): unknown;
  tourSteps: WarOrgChartTourStep[];
  effectiveZoom(): number;
  origin(): [number, number];
  apply(records: unknown[], kind: string, detail: object): void;
  activate(mark: WarChartMark, extend?: boolean): void;
  sizeOf(node: WarOrgChartNode): { width: number; height: number };
  lines(node: WarOrgChartNode): string[];
  onPan(event: PointerEvent): void;
  renderCard(mark: WarChartMark, index: number, p: WarOrgChartPlaced, zoom: number): SVGTemplateResult;
  diffOf(key: string): 'added' | 'moved' | '';
  spanFlag(node: WarOrgChartNode): string;
  columnsOf(): string[];
  plan(): void;
  plotBox(): ChartBox;
  stripHeight(): number;
  updated(changed: PropertyValues): void;
  effectiveZoomRaw(): number;
  draw(marks: WarChartMark[], box: ChartBox): SVGTemplateResult[];
  willUpdate(changed: PropertyValues): void;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
uid: string;
active: string;
resolvedLocale: string;
selected: string[];
records: unknown[];
marks: WarChartMark[];
tableSort: { field: string; dir: 'asc' | 'desc' } | null;
formatValue(value: number): string;
formatPercent(value: number): string;
colorFor(item: { key: string; value?: number; color?: string }, index: number): string;
mark(mark: WarChartMark, index: number, body: SVGTemplateResult): SVGTemplateResult;
fill(mark: WarChartMark, index: number): string;
delta(mark: WarChartMark): string;
visible(): WarChartMark[];
text: Record<string, string> & { empty: string; value: string; item: string; total: string; chart: string };
say(message: string): void;
emit(name: string, detail?: Record<string, unknown>): boolean;
setSelection(keys: string[]): void;
focusItem(key: string): void;
renderFeature(name: string, ...args: unknown[]): unknown;
}

/** WarOrgChart as the split modules see it: public members plus OrgChartInternals. */
export type OrgChartHost = Pick<WarOrgChart, keyof WarOrgChart> & OrgChartInternals;

/** Gives the split modules typed access to the element's private members. */
export function getOrgChartHost(element: object): OrgChartHost {
  return element as unknown as OrgChartHost;
}
