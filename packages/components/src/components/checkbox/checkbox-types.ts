
export type WarCheckboxCause =
  'pointer' | 'keyboard' | 'programmatic' | 'reset';

export interface WarCheckboxChangeDetail {
  checked: boolean;
  indeterminate: boolean;
  value: string;
  previousChecked: boolean;
  previousIndeterminate: boolean;
  cause: WarCheckboxCause;
}

export interface WarCheckboxContextMenuDetail {
  clientX: number;
  clientY: number;
}

export interface WarCheckboxGroupChangeDetail {
  name: string;
  checkedValues: string[];
  selectedCount: number;
  selectionSummary: 'none' | 'partial' | 'all';
}

export interface WarCheckboxMetricsDetail {
  operation: 'selectGroup';
  count: number;
  checked: boolean;
  durationMs: number;
}

export type WarCheckboxSelectionSummary = 'none' | 'partial' | 'all';

export type WarCheckboxValidateOn = 'change' | 'blur' | 'submit';

export type WarCheckboxValidator = (
  value: string,
  checked: boolean,
) => string | null | undefined;
