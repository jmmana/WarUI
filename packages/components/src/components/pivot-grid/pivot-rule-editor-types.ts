import type { WarPivotGridConditionalRule } from './pivot-rules.js';

export interface WarPivotGridRuleEditorLabels {
  title?: string;
  apply?: string;
  cancel?: string;
  add?: string;
  remove?: string;
  readOnly?: string;
}


export interface WarPivotGridRuleEditorOptions {
  enabled?: boolean;
  allowedRuleTypes?: readonly WarPivotGridConditionalRule['type'][];
  allowFormatEditing?: boolean;
  labels?: WarPivotGridRuleEditorLabels;
}


export interface WarPivotGridRulesDiff {
  added: readonly string[];
  removed: readonly string[];
  changed: readonly string[];
}


export const OPS = [
  'gt',
  'gte',
  'lt',
  'lte',
  'eq',
  'neq',
  'between',
  'notBetween',
  'topN',
  'bottomN',
  'aboveAverage',
  'belowAverage',
  'isEmpty',
];


export interface RuleEditorProps {
  draft: readonly WarPivotGridConditionalRule[];
  options: WarPivotGridRuleEditorOptions;
  locale: string | undefined;
  error: string | undefined;
  requireDescription: boolean;
  onChange(index: number, patch: Partial<WarPivotGridConditionalRule>): void;
  onAdd(): void;
  onRemove(index: number): void;
  onMove(index: number, delta: number): void;
  onApply(): void;
  onCancel(): void;
}
