import type { WarPivotGridCellKind } from './pivot-format.js';

export type WarPivotGridRuleOperator =
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'eq'
  | 'neq'
  | 'between'
  | 'notBetween'
  | 'topN'
  | 'bottomN'
  | 'aboveAverage'
  | 'belowAverage'
  | 'isEmpty'
  | 'isNotEmpty';


export type WarPivotGridStylePreset = 'good' | 'warning' | 'bad' | 'neutral';


/** CSS properties a rule may set; applied through custom properties. */
export interface WarPivotGridRuleStyle {
  preset?: WarPivotGridStylePreset;
  background?: string;
  color?: string;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
}


export interface WarPivotGridRuleScope {
  fields?: readonly string[];
  /** Defaults to `['value']`; totals must be opted in. */
  cellKinds?: readonly WarPivotGridCellKind[];
  /** Row depths (0 based) the rule covers. */
  levels?: readonly number[];
  /** Cells compared with each other: the whole table, one row or one column. */
  domain?: 'table' | 'row' | 'column';
}


interface RuleBase {
  id?: string;
  enabled?: boolean;
  priority?: number;
  stopIfTrue?: boolean;
  scope?: WarPivotGridRuleScope;
  className?: string;
  description?: string;
  includeEmpty?: boolean;
  /** `exact` (default) or `approximate` percentile statistics. */
  statsMode?: 'exact' | 'approximate';
  /** Registered predicate id, so the rule can be saved. */
  predicateId?: string;
  predicate?: (cell: WarPivotGridRuleCell) => boolean;
}


export interface WarPivotGridThresholdRule extends RuleBase {
  type: 'threshold';
  operator: WarPivotGridRuleOperator;
  value?: number;
  value2?: number;
  /** `between` is inclusive unless this is set. */
  exclusive?: boolean;
  n?: number;
  style?: WarPivotGridRuleStyle;
}


export interface WarPivotGridColorAnchor {
  kind: 'min' | 'max' | 'number' | 'percentile' | 'percent';
  value?: number;
  color?: string;
}


export interface WarPivotGridColorScaleRule extends RuleBase {
  type: 'colorScale';
  min?: WarPivotGridColorAnchor;
  mid?: WarPivotGridColorAnchor;
  max?: WarPivotGridColorAnchor;
  interpolation?: 'linear' | 'step';
  autoContrastText?: boolean;
}


export interface WarPivotGridDataBarRule extends RuleBase {
  type: 'dataBar';
  fill?: 'solid' | 'gradient';
  positiveColor?: string;
  negativeColor?: string;
  axis?: 'automatic' | 'zero' | 'min';
  /** Percent of the cell used by the shortest and the longest bar. */
  minLength?: number;
  maxLength?: number;
  showValue?: boolean;
  direction?: 'ltr' | 'rtl' | 'context';
}


export interface WarPivotGridIconBand {
  operator: WarPivotGridRuleOperator;
  value?: number;
  value2?: number;
  icon: string;
  label: string;
}


export interface WarPivotGridIconSetRule extends RuleBase {
  type: 'iconSet';
  iconSet?: string;
  bands: readonly WarPivotGridIconBand[];
  iconOnly?: boolean;
  reverseOrder?: boolean;
}


export type WarPivotGridConditionalRule =
  | WarPivotGridThresholdRule
  | WarPivotGridColorScaleRule
  | WarPivotGridDataBarRule
  | WarPivotGridIconSetRule;


/** One icon of a registered set: a path of a 24 unit box, or a glyph. */
export interface WarPivotGridIconDefinition {
  path?: string;
  glyph?: string;
  label?: string;
}


/** What rules and predicates see of one cell. */
export interface WarPivotGridRuleCell {
  key: string;
  rawValue: unknown;
  field: string;
  cellKind: WarPivotGridCellKind;
  rowPath: readonly string[];
  columnPath: readonly string[];
  rowKey: string;
  columnKey: string;
  level: number;
}


export interface PivotCellEffects {
  classes: string[];
  style: Record<string, string>;
  bar?: {
    start: number;
    size: number;
    color: string;
    negative: boolean;
    rtl: boolean | 'context';
    fill: string;
    showValue: boolean;
  };
  icon?: {
    id: string;
    label: string;
    iconOnly: boolean;
    def?: WarPivotGridIconDefinition;
  };
  descriptions: string[];
  ruleIds: string[];
}


export interface WarPivotGridRuleStatus {
  id: string;
  type: string;
  active: boolean;
  matched: number;
  errors: readonly string[];
}
