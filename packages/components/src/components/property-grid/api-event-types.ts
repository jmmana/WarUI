/** Payloads of the events of `createPropertyGridApi` (PROP-A27-F19). */
import type { WarPropertyGridState } from './view-state-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { WarPropertyApiState, WarPropertyStatePart } from './api-types.js';

/** What every payload carries. */
export interface WarPropertyGridEvent<Type extends string = string> {
  readonly type: Type;
  /** The property it is about, in `pathSyntax`; empty for the whole grid. */
  readonly path: string;
  /** `user`, `api`, `restore`, `undo`, `reset` or `paste`. */
  readonly source: string;
  readonly timestamp: number;
  readonly grid: WarPropertyGrid;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}

export interface WarPropertyGridStateChangeEvent extends WarPropertyGridEvent<'stateChange'> {
  readonly changedParts: readonly WarPropertyStatePart[];
  readonly state: WarPropertyApiState & WarPropertyGridState;
}

export interface WarPropertyBeforeChangeEvent extends WarPropertyGridEvent<'beforeChange'> {
  readonly oldValue: unknown;
  readonly newValue: unknown;
  readonly reason: string;
  /** Commits `value` in place of the one proposed. */
  setValue(value: unknown): void;
  /** Holds the change; a rejection or `false` cancels it. */
  waitUntil(promise: PromiseLike<unknown>): void;
}

export interface WarPropertyValueEvent extends WarPropertyGridEvent<'change'> {
  readonly oldValue: unknown;
  readonly newValue: unknown;
  readonly transformed: boolean;
  readonly batchId: string | undefined;
}

export interface WarPropertyEditStartEvent extends WarPropertyGridEvent<'editStart'> {
  readonly reason: string;
}

export interface WarPropertyEditEndEvent extends WarPropertyGridEvent<'editEnd'> {
  readonly reason: 'commit' | 'cancel' | 'blur' | 'tab' | 'api';
  readonly committed: boolean;
}

export interface WarPropertyExpandEvent extends WarPropertyGridEvent<
  'expand' | 'beforeExpand'
> {
  readonly expanded: boolean;
  readonly trigger: 'user' | 'keyboard' | 'api' | 'search' | 'restore';
  /** False for what only a search opened. */
  readonly persistent: boolean;
  waitUntil(promise: PromiseLike<unknown>): void;
}

export interface WarPropertySelectionDescriptor {
  readonly name: string;
  readonly displayName: string;
  readonly description: string;
  readonly type: string;
  readonly readOnly: boolean;
}

export interface WarPropertySelectionEvent extends WarPropertyGridEvent<'selectionChange'> {
  readonly previousPath: string | null;
  readonly descriptor: WarPropertySelectionDescriptor | null;
}

export interface WarPropertyGridEventMap {
  beforeChange: WarPropertyBeforeChangeEvent;
  change: WarPropertyValueEvent;
  changeBatch: WarPropertyGridEvent<'changeBatch'> & {
    readonly changes: readonly {
      readonly path: string;
      readonly oldValue: unknown;
      readonly newValue: unknown;
    }[];
  };
  editStart: WarPropertyEditStartEvent;
  editEnd: WarPropertyEditEndEvent;
  beforeExpand: WarPropertyExpandEvent;
  expand: WarPropertyExpandEvent;
  selectionChange: WarPropertySelectionEvent;
  sortChange: WarPropertyGridEvent<'sortChange'> & {
    readonly sortMode: string;
  };
  searchChange: WarPropertyGridEvent<'searchChange'> & {
    readonly searchText: string;
  };
  splitterChange: WarPropertyGridEvent<'splitterChange'> & {
    readonly splitterWidth: number;
  };
  stateChange: WarPropertyGridStateChangeEvent;
  stateError: WarPropertyGridEvent<'stateError'> & {
    readonly operation: 'load' | 'save' | 'clear';
    readonly error: unknown;
  };
  stateReset: WarPropertyGridEvent<'stateReset'> & {
    readonly parts: readonly WarPropertyStatePart[];
  };
  refreshed: WarPropertyGridEvent<'refreshed'> & {
    readonly changed: readonly string[];
  };
  validationChange: WarPropertyGridEvent<'validationChange'> & {
    readonly valid: boolean;
  };
  validationRun: WarPropertyGridEvent<'validationRun'> & {
    readonly reason: string;
  };
  validatorError: WarPropertyGridEvent<'validatorError'> & {
    readonly error: unknown;
  };
  beforeCommit: WarPropertyGridEvent<'beforeCommit'> & {
    readonly oldValue: unknown;
    readonly newValue: unknown;
    /** Puts `value` in place of the typed one, before the rules. */
    setValue(value: unknown): void;
  };
  commitBlocked: WarPropertyGridEvent<'commitBlocked'> & {
    readonly value: unknown;
    readonly errors: readonly import('./validation-rule-types.js').WarValidationResult[];
  };
  asyncValidationStart: WarPropertyGridEvent<'asyncValidationStart'> & {
    readonly value: unknown;
  };
  asyncValidationEnd: WarPropertyGridEvent<'asyncValidationEnd'> & {
    readonly value: unknown;
    readonly durationMs: number;
  };
  asyncValidationAborted: WarPropertyGridEvent<'asyncValidationAborted'>;
  objectValidationComplete: WarPropertyGridEvent<'objectValidationComplete'> & {
    readonly valid: boolean;
    readonly results: readonly import('./validation-rule-types.js').WarValidationResult[];
  };
}

export interface WarPropertyListenerOptions {
  readonly signal?: AbortSignal;
  /** Higher runs first; then in the order of registration. */
  readonly priority?: number;
  readonly once?: boolean;
}
