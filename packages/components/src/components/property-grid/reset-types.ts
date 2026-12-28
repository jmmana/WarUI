/** The types of `resetAll` and of the modified filter. */

/** What `confirmReset` and `confirm` are told. */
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

export type WarPropertyModifiedFilter = 'off' | 'nonDefault' | 'dirty' | 'any';
