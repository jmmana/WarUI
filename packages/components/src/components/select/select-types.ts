/** Detail of `war-change` and `war-before-change`. */
export interface WarSelectChangeDetail {
  value: unknown;
  previousValue: unknown;
  option: unknown;
  previousOption: unknown;
  reason: 'select' | 'reset' | 'clear' | 'deselect' | 'api';
  source: 'pointer' | 'keyboard' | 'programmatic';
  /** Values added by a multiple selection change. */
  added?: unknown[];
  /** Values removed by a multiple selection change. */
  removed?: unknown[];
}

/** Why the list is closing. */
export interface WarSelectCloseDetail {
  reason:
    | 'select'
    | 'escape'
    | 'outside'
    | 'tab'
    | 'blur'
    | 'trigger'
    | 'api'
    | 'locked';
}

/** Returns an error message, or nothing when the value is acceptable. */
export type WarSelectValidator = (
  value: unknown,
  option: unknown,
) => string | null | undefined;

/** State handed to `renderOption`. */
export interface WarSelectOptionState {
  label: string;
  selected: boolean;
  query: string;
  ranges: readonly (readonly [number, number])[];
}

/** Value of the row that creates an option from the query. */
export const CREATE = Symbol('create');
