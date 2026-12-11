/** Detail of `war-change` and `war-before-change`. */
export interface WarSelectChangeDetail {
  value: unknown;
  previousValue: unknown;
  option: unknown;
  previousOption: unknown;
  reason:
    'select' | 'reset' | 'clear' | 'deselect' | 'api' | 'reorder' | 'orphaned';
  source: 'pointer' | 'keyboard' | 'programmatic';
  /** The bulk action that made the change, or `option`. */
  action?: 'option' | 'selectAll' | 'clearAll' | 'apply';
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
    | 'locked'
    | 'scroll';
}

/** Returns an error message, or nothing when the value is acceptable. */
export type WarSelectValidator = (
  value: unknown,
  option: unknown,
  context: { values: Record<string, unknown> },
) => string | null | undefined;

/** A schema implementing the Standard Schema interface. */
export interface WarSelectSchema {
  '~standard': {
    validate(
      value: unknown,
    ):
      | { issues?: readonly { message: string }[] }
      | Promise<{ issues?: readonly { message: string }[] }>;
  };
}

/** State handed to `renderOption`. */
export interface WarSelectOptionState {
  label: string;
  selected: boolean;
  query: string;
  ranges: readonly (readonly [number, number])[];
  option: unknown;
  /** The label split at the matches. */
  segments: readonly { text: string; match: boolean }[];
  /** Highlighted by keyboard or pointer. */
  active: boolean;
  disabled: boolean;
  index: number;
  group: string;
  multiple: boolean;
}

/** Value of the row that creates an option from the query. */
export const CREATE = Symbol('create');

/** What a method did, or why it did nothing. */
export interface WarSelectResult {
  ok: boolean;
  reason?: 'disabled' | 'readonly' | 'vetoed' | 'limit';
  /** Values that match no option. */
  notFound?: unknown[];
  /** Values left out by `maxSelected`. */
  overflow?: unknown[];
}

/** Thrown for invalid method arguments. */
export class WarSelectError extends Error {
  constructor(
    readonly code: 'invalid-argument' | 'not-found',
    message: string,
  ) {
    super(message);
    this.name = 'WarSelectError';
  }
}
