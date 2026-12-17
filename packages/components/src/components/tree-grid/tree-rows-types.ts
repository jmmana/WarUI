import { TreeNode } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';
import type { TemplateResult } from 'lit';

export type TreeAggregateName = 'sum' | 'avg' | 'min' | 'max' | 'count';

export interface TreeAggregateContext {
  values: unknown[];
  nodes: TreeNode[];
  parent: TreeNode | undefined;
  column: TreeColumnDef;
}

export type TreeAggregateFn = (context: TreeAggregateContext) => unknown;

export interface TreeAggregateResult {
  value: unknown;
  fn: string;
  count: number;
  nulls: number;
  inputs: { id: string; value: unknown }[];
  source: 'client' | 'server';
  error?: string;
  explain?: string;
  mismatch?: { client: unknown; server: unknown };
  stale?: boolean;
}

export interface TreeSummaryRow {
  id: string;
  label: string;
  aggregates: Record<string, string | TreeAggregateFn>;
}

export interface TreeRowNumbersOptions {
  mode?: 'path' | 'flat' | 'none';
  separator?: string;
  startAt?: number;
  basis?: 'visible' | 'source';
}

export interface TreeCellRuleContext {
  value: unknown;
  row: unknown;
  node: TreeNode;
  isAggregate: boolean;
  level: number;
  column: TreeColumnDef;
}

export interface TreeRowRuleContext {
  row: unknown;
  node: TreeNode;
  level: number;
  isParent: boolean;
}

export interface TreeRowTemplateContext extends TreeRowRuleContext {
  aggregates: Record<string, unknown>;
  [key: string]: unknown;
}

export interface TreeDetailPanelOptions {
  template?: (row: unknown, node: TreeNode, data?: unknown) => TemplateResult;
  height?: 'auto' | number;
  enabled?: (row: unknown) => boolean;
  multiple?: boolean;
  loadData?: (row: unknown) => Promise<unknown>;
  nestedGridOptions?: Record<string, unknown>;
  cache?: boolean;
}

export interface TreeAggregateTooltipOptions {
  enabled?: boolean;
  topN?: number;
  showFormula?: boolean;
}

export interface TreeAggregateInfo {
  fn: string;
  value: unknown;
  count: number;
  nulls: number;
  top: { id: string; value: unknown }[];
  formula: string;
  source: 'client' | 'server';
  explain?: string;
}


export interface TreeRowsProps {
  aggregateOnFiltered?: boolean;
  aggregateLabelMode?: 'none' | 'prefix' | 'tooltip';
  aggregateSource?: 'client' | 'server' | 'auto';
  aggregateTolerance?: number;
  aggregateTooltip?: TreeAggregateTooltipOptions;
  footerLabel?: string;
  summaryRows?: readonly TreeSummaryRow[];
  summaryPosition?: 'top' | 'bottom';
  pinnedTopRows?: readonly unknown[];
  pinnedBottomRows?: readonly unknown[];
  pinnedRowsInTotals?: boolean;
  rowNumbers?: TreeRowNumbersOptions;
  rowClassRules?: Record<string, (context: TreeRowRuleContext) => boolean>;
  rowStyle?: (
    context: TreeRowRuleContext,
  ) => Record<string, string> | undefined;
  rowDescription?: (context: TreeRowRuleContext) => string | undefined;
  levelClasses?: readonly string[];
  rowTemplate?:
    | ((context: TreeRowTemplateContext) => TemplateResult | undefined)
    | Record<string, (context: TreeRowTemplateContext) => TemplateResult>;
  rowTemplateSelector?: (node: TreeNode) => string | undefined;
  templateContext?: Record<string, unknown>;
  detailPanel?: TreeDetailPanelOptions;
  spanRespectsPinning?: boolean;
  fullWidthParentRows?: boolean | ((node: TreeNode) => boolean);
  fullWidthTemplate?: (
    context: TreeRowTemplateContext,
  ) => TemplateResult | string;
  rowTooltip?: (row: unknown) => string | undefined;
  tooltipShowDelay?: number;
  tooltipOnOverflowOnly?: boolean;
}
