/** The types of `resetAll` and of the modified filter. */

import type { WarPropertyDescriptor } from './property-descriptor-types.js';

/** The shape `getChanges` answers with, and what it compares against. */
export interface WarPropertyChangesOptions {
  readonly format?: 'object' | 'jsonPatch' | 'list';
  readonly against?: 'original' | 'default';
}

/** What `confirmReset` and `confirm` are told. */
export interface WarPropertyResetPlan {
  readonly count: number;
  readonly paths: readonly string[];
  readonly target: 'default' | 'original';
}

export interface WarPropertyResetAll {
  /** `false` leaves no undo step. */
  readonly undoable?: boolean;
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

/** What one reset call is about. */
export type WarPropertyResetScope = 'property' | 'category' | 'all';

/** The detail of `war-before-reset`; take paths out of the list to keep them. */
export interface WarPropertyBeforeReset {
  readonly scope: WarPropertyResetScope;
  readonly paths: string[];
  readonly waitUntil: (answer: PromiseLike<unknown>) => void;
}

/** What a reset wrote, left out and could not write. */
export interface WarPropertyResetResult {
  readonly scope: WarPropertyResetScope;
  readonly reset: readonly string[];
  readonly skipped: readonly string[];
  readonly failed: readonly string[];
}

/** Options of `resetCategory`. */
export interface WarPropertyCategoryReset {
  readonly target?: 'default' | 'original';
  readonly undoable?: boolean;
}

/** Options of `resetToDefault`. */
export interface WarPropertyResetOne {
  readonly deep?: boolean;
  readonly undoable?: boolean;
}

/** How a changed row shows what it held before. */
export type WarPropertyInlineDiff =
  'off' | 'tooltip' | 'strikethrough' | 'secondLine';

/** The text of one old or new value. */
export type WarPropertyDiffFormatter = (
  value: unknown,
  info: {
    readonly path: string;
    readonly descriptor: WarPropertyDescriptor;
  },
) => string;

/** One pending change; a password is masked in `previous` and `value`. */
export interface WarPropertySummaryEntry {
  readonly path: string;
  readonly keys: readonly string[];
  readonly label: string;
  readonly previous: unknown;
  readonly value: unknown;
  /** Both as text, the way the panel writes them. */
  readonly previousText: string;
  readonly text: string;
}
