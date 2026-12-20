import type { TreeTemplateContext, TreeNumberFormat, TreeDateFormat } from './tree-intl.js';
import type { TemplateResult } from 'lit';
import type { TreeNode } from './tree-model.js';
import type { TreeCellRenderer } from './features/renderers.js';
import type { TreeFilterDefinition } from './tree-query.js';
import type { TreeEditorContext, TreeValidator, TreeAsyncValidator } from './tree-editing.js';

export type TreeColumnTypeName = string;

export type TreePinSide = 'left' | 'right';

/** Pin sides accept the logical `start` and `end` as well. */
export type TreePinInput = TreePinSide | 'start' | 'end';

export const pinSide = (p: unknown): TreePinSide | null =>
  p === true || p === 'left' || p === 'start'
    ? 'left'
    : p === 'right' || p === 'end'
      ? 'right'
      : null;


export interface TreeCellContext extends Partial<TreeTemplateContext> {
  readonly row: unknown;
  readonly value: unknown;
  readonly level: number;
  readonly isExpanded: boolean;
  readonly hasChildren: boolean;
  readonly column: TreeColumnDef;
}

export interface TreeHeaderContext extends Partial<TreeTemplateContext> {
  readonly column: TreeColumnDef;
  readonly sort: unknown;
  readonly filter: unknown;
  readonly groupPath: readonly string[];
}

export interface TreeFooterContext {
  readonly column: TreeColumnDef;
  readonly values: readonly unknown[];
  readonly rows: readonly unknown[];
}


export interface TreeColumnDef {
  readonly id?: string;
  readonly field?: string;
  readonly header?: string;
  readonly type?: TreeColumnTypeName;
  readonly format?: (value: unknown, row: unknown) => string;
  readonly valueFormatter?: (value: unknown, row: unknown) => string;
  readonly numberFormat?: TreeNumberFormat;
  readonly tokens?: Record<string, string>;
  readonly textDirection?: 'auto' | 'ltr' | 'rtl';
  readonly dateFormat?: TreeDateFormat;
  readonly align?: 'start' | 'center' | 'end';
  readonly valueGetter?: (row: unknown) => unknown;
  readonly width?: number;
  readonly flex?: number;
  readonly minWidth?: number;
  readonly maxWidth?: number;
  readonly widthMode?: 'fixed' | 'flex' | 'auto';
  readonly hidden?: boolean;
  readonly hideable?: boolean;
  readonly resizable?: boolean;
  readonly reorderable?: boolean;
  readonly lockPosition?: boolean;
  readonly pinned?: TreePinInput | boolean;
  readonly priority?: number;
  readonly isTreeColumn?: boolean;
  readonly children?: readonly TreeColumnDef[];
  readonly collapsible?: boolean;
  readonly collapsed?: boolean;
  readonly showWhen?: 'open' | 'closed' | 'always';
  readonly marryChildren?: boolean;
  readonly headerTemplate?: (
    context: TreeHeaderContext,
  ) => TemplateResult | string;
  readonly headerTooltip?: string;
  readonly headerClass?: string;
  readonly footerTemplate?: (
    context: TreeFooterContext,
  ) => TemplateResult | string;
  readonly aggregate?:
    | 'sum'
    | 'avg'
    | 'min'
    | 'max'
    | 'count'
    | (string & {})
    | ((rows: readonly unknown[]) => unknown)
    | readonly ('sum' | 'avg' | 'min' | 'max' | 'count')[];
  readonly aggregateScope?: 'leaves' | 'children';
  readonly aggregateWeightField?: string;
  readonly includeParentOwnValue?: boolean;
  readonly countNulls?: boolean;
  readonly aggregateRollup?: boolean;
  readonly aggregateFormatter?: (
    value: unknown,
    context: { column: TreeColumnDef; node: TreeNode; result: unknown },
  ) => TemplateResult | string;
  readonly aggregateCellClass?: string;
  readonly aggregateExplain?: (context: unknown) => string;
  readonly footerAggregate?:
    string | ((rows: readonly unknown[]) => unknown) | readonly string[];
  readonly footerFormatter?: (
    value: unknown,
    context: { column: TreeColumnDef; result: unknown },
  ) => TemplateResult | string;
  readonly cellClassRules?: Record<
    string,
    (context: {
      value: unknown;
      row: unknown;
      node: TreeNode;
      isAggregate: boolean;
      level: number;
      column: TreeColumnDef;
    }) => boolean
  >;
  readonly cellStyle?: (context: {
    value: unknown;
    row: unknown;
    isAggregate: boolean;
    level: number;
  }) => Record<string, string> | undefined;
  readonly cellRuleIndicators?: Record<string, { icon: string; label: string }>;
  readonly rowSpanMergeEqual?: boolean;
  readonly tooltip?: (row: unknown) => string | undefined;
  readonly tooltipField?: string;
  readonly cellTemplate?: (context: TreeCellContext) => TemplateResult | string;
  /** A framework component mounted into each cell (A14-F08). */
  readonly cellRenderer?: TreeCellRenderer;
  readonly cellClass?: string | ((context: TreeCellContext) => string);
  readonly comparator?: (
    a: unknown,
    b: unknown,
    nodeA: TreeNode,
    nodeB: TreeNode,
    context: {
      readonly direction: 'asc' | 'desc';
      readonly column: TreeColumnDef;
      readonly colId: string;
    },
  ) => number;
  readonly sortable?: boolean;
  readonly sortCycle?: string | readonly ('asc' | 'desc' | 'none')[];
  readonly sortNulls?: 'first' | 'last' | 'natural';
  readonly filterable?: boolean;
  readonly filterOperators?: readonly string[];
  readonly filterType?: 'text' | 'number' | 'date' | 'boolean' | 'enum';
  readonly filterValues?: readonly string[];
  readonly filter?: string | TreeFilterDefinition;
  readonly suppressColumnMenu?: boolean;
  readonly menuTabs?: readonly ('filter' | 'set')[];
  readonly wrapText?: boolean;
  readonly colSpan?: number | ((row: unknown) => number);
  readonly currency?: string;
  readonly baseType?: string;
  readonly editable?: boolean;
  readonly editor?: 'text' | 'number' | 'date' | 'select' | 'checkbox';
  readonly editorParams?: {
    min?: number;
    max?: number;
    step?: number;
    options?: readonly unknown[] | ((node: TreeNode) => readonly unknown[]);
    dateFormat?: string;
    valueType?: 'iso' | 'date';
    outOfRange?: 'clamp' | 'reject';
    locale?: string;
    toggleOnClick?: boolean;
  };
  readonly editorSlot?: (context: TreeEditorContext) => TemplateResult;
  readonly valueParser?: (
    raw: unknown,
    context: { node: TreeNode; column: TreeColumnDef; row: unknown },
  ) => unknown;
  readonly validators?: readonly TreeValidator[];
  /** Export and import (A10). */
  readonly exportable?: boolean;
  readonly exportHeader?: string;
  readonly exportFormatter?: (
    value: unknown,
    row: unknown,
    column: TreeColumnDef,
  ) => unknown;
  readonly excelType?: 'string' | 'number' | 'date' | 'boolean';
  readonly excelNumberFormat?: string;
  readonly importParser?: (raw: string, row: Record<string, string>) => unknown;
  /** Returns an error message, or true / undefined when the value is fine. */
  readonly validator?: (
    value: unknown,
    row: Record<string, unknown>,
  ) => string | boolean | undefined;
  readonly asyncValidators?: readonly TreeAsyncValidator[];
}


export interface TreeColumnType extends Partial<TreeColumnDef> {
  readonly extends?: string;
}
