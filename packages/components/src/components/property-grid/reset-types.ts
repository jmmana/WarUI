/** The types of `resetAll` and of the modified filter. */

/** What `confirmReset` and `confirm` are told. */
/** The shape `getChanges` answers with, and what it compares against. */
export interface WarPropertyChangesOptions {
  readonly format?: 'object' | 'jsonPatch' | 'list';
  readonly against?: 'original' | 'default';
}

export interface WarPropertyResetPlan {
  readonly count: number;
  readonly paths: readonly string[];
  readonly target: 'default' | 'original';
}

export interface WarPropertyResetAll {
  /** Declared defaults, or the values that were loaded; unset: both. */
  readonly target?: 'default' | 'original';
  /** `true` asks in a dialog; a function answers itself. */
  readonly confirm?:
    boolean | ((plan: WarPropertyResetPlan) => boolean | Promise<boolean>);
}

/** Draws the mark of a changed row; what it returns is rendered by Lit. */
export type WarPropertyIndicatorRenderer = (state: {
  readonly path: readonly string[];
  readonly dirty: boolean;
  readonly nonDefault: boolean;
}) => unknown;

export type WarPropertyIndicator =
  'bold' | 'dot' | 'bar' | 'none' | WarPropertyIndicatorRenderer;

export type WarPropertyModifiedFilter = 'off' | 'nonDefault' | 'dirty' | 'any';
