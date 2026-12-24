/** Public types of `war-property-grid`. */
import type { WarPropertyPath } from './property-descriptor-types.js';

export type * from './property-descriptor-types.js';

/** A descriptor as `getResolvedDescriptors` reports it: plain data. */
export interface WarPropertyResolvedDescriptor {
  /** The path, joined with dots. */
  readonly key: string;
  readonly label: string;
  /** `unknown` for `null` and `undefined`. */
  readonly type: string;
  readonly category?: string;
  readonly readOnly?: boolean;
}

/** How descriptors are worked out from the values. */
export interface WarPropertyInferenceRules {
  /**
   * Reads `#abc` and `#aabbcc` texts (`^#(?:[\da-f]{3}|[\da-f]{6})$`, any
   * case) as colours and `^\d{4}-\d{2}-\d{2}$` texts as dates.
   */
  readonly semanticStrings?: boolean;
  /** Globs (`*`, `?`) over whole keys; `exclude` wins over `include`. */
  readonly include?: string | readonly string[];
  readonly exclude?: string | readonly string[];
  /**
   * Label of a key without one. `sentence` (the default) makes `htmlURL`
   * into `Html URL`: words split at case changes, `_` and `-`; a run of
   * capitals or digits stays as it is.
   */
  readonly labelStrategy?:
    | 'sentence'
    | 'title'
    | 'raw'
    | ((key: string, path: readonly string[]) => string);
  /** `prefix` groups the top keys that start with the same word. */
  readonly categoryStrategy?:
    'prefix' | ((key: string, path: readonly string[]) => string | undefined);
}

/** Why a value changes. */
export type WarPropertyChangeSource =
  'user' | 'api' | 'reset' | 'undo' | 'redo';

/** Detail of `war-change`, sent before the value is written. */
export interface WarPropertyChangeDetail {
  readonly path: WarPropertyPath;
  /** Undefined when the selected objects held different values. */
  readonly oldValue: unknown;
  readonly value: unknown;
  readonly source: WarPropertyChangeSource;
  /** The edited objects, in a list of its own. */
  readonly targets: readonly object[];
}

/** One invalid property. */
export interface WarPropertyError {
  readonly path: WarPropertyPath;
  readonly message: string;
}

export type WarPropertyGridView = 'categorized' | 'alphabetical';

/**
 * `twoWay` writes edits back; `oneWay` shows the source and blocks edits;
 * `oneWayToSource` writes edits without reading the source again.
 */
export type WarPropertyBindingMode = 'twoWay' | 'oneWay' | 'oneWayToSource';

/** Which keys become rows. By default only own enumerable string keys. */
export interface WarPropertyDiscovery {
  readonly includeInherited?: boolean;
  readonly includeNonEnumerable?: boolean;
  readonly includeSymbols?: boolean;
  /** Also the getters and setters declared by the class of the object. */
  readonly includeAccessors?: boolean;
  /** Returns false to leave a property out. */
  readonly filter?: (
    key: string | symbol,
    descriptor: PropertyDescriptor,
    owner: object,
  ) => boolean;
  /** `custom` follows the descriptors' `order`; a list or a comparator sorts keys. */
  readonly order?:
    | 'insertion'
    | 'alphabetical'
    | 'custom'
    | readonly (string | symbol)[]
    | ((a: string | symbol, b: string | symbol) => number);
}

/** One committed change. */
export interface ChangeRecord {
  /** Keys from the root: array positions are numbers, symbol keys are symbols. */
  readonly path: readonly WarPropertyKey[];
  /** Undefined when the selected objects held different values. */
  readonly prev: unknown;
  readonly next: unknown;
  readonly source: WarPropertyChangeSource;
  /** The next root value; with `objects`, the next list. */
  readonly root: unknown;
  /** Shared by the records written together. */
  readonly batchId?: string;
  /** Index of the edited object, when several are bound. */
  readonly target?: number;
  /** The grid that made the change. */
  readonly changeOrigin?: string;
}

/** What `setProperty` may do besides writing. */
export interface WarPropertySetOptions {
  /** Creates the missing objects of the path instead of throwing. */
  readonly createMissing?: boolean;
}

/** Text shown and typed for a stored value. */
export interface WarPropertyConverter {
  format(value: unknown, context: { readonly locale: string }): string;
  /** Throws (or returns NaN) when the text is not valid. */
  parse(text: string, context: { readonly locale: string }): unknown;
}

/** A text a converter refused. */
export interface WarPropertyParseError {
  readonly path: WarPropertyPath;
  readonly text: string;
  readonly message: string;
}

/** A change that `beforeChange` may stop or alter. */
export interface ProposedChange {
  readonly path: readonly WarPropertyKey[];
  readonly prev: unknown;
  readonly next: unknown;
  readonly source: WarPropertyChangeSource;
}

/** `reject` may carry the reason to announce; `value` replaces the value. */
export type ChangeDecision =
  | 'accept'
  | 'reject'
  | { readonly reject: string }
  | { readonly value: unknown };

/** What the array buttons and keys may do, and what "add" appends. */
export interface WarPropertyArrayOptions {
  readonly allowAdd?: boolean;
  readonly allowRemove?: boolean;
  readonly allowReorder?: boolean;
  readonly itemFactory?: (
    path: readonly WarPropertyKey[],
    list: readonly unknown[],
  ) => unknown;
}

/** One change of an array. */
export interface WarPropertyArrayChange {
  readonly type: 'insert' | 'remove' | 'move' | 'set';
  readonly path: readonly WarPropertyKey[];
  readonly index: number;
  /** New position of a moved item. */
  readonly to?: number;
  readonly value?: unknown;
}

/** One operation of an RFC 6902 JSON Patch. */
export interface WarPropertyPatchOperation {
  readonly op: 'add' | 'remove' | 'replace' | 'move';
  readonly path: string;
  readonly from?: string;
  readonly value?: unknown;
}

/**
 * The keys that undo and redo, such as `Mod+Z` or `Alt+Backspace`; `Mod` is
 * Ctrl or Cmd. A map replaces all the default keys.
 */
export interface WarPropertyKeyMap {
  readonly undo?: string | readonly string[];
  readonly redo?: string | readonly string[];
}

/** The built-in history; on by default, with 100 steps. */
export interface WarPropertyHistoryOptions {
  readonly enabled?: boolean;
  /** Steps kept, to undo and to redo; 0 keeps all of them. */
  readonly limit?: number;
  /** False leaves the keys to the page. */
  readonly keyboard?: boolean | WarPropertyKeyMap;
  /** Undo and redo buttons, also without `toolbar`. */
  readonly showToolbar?: boolean;
  /** `never` keeps the steps when another object is bound. */
  readonly resetOn?: 'never' | 'selectionChange';
  /** Each object keeps its own steps; wins over `resetOn`. */
  readonly perObject?: boolean;
  /** Another object keeps the steps; those that no longer fit are skipped. */
  readonly keepOnReplace?: boolean;
}

export interface WarPropertyHistoryState {
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  /** Steps that can be undone and redone. */
  readonly past: number;
  readonly future: number;
  /** The names of the steps that can be undone, oldest first. */
  readonly labels: readonly string[];
  /** Where the next undo is: the steps before it. */
  readonly index: number;
  /** All the steps, to undo and to redo. */
  readonly length: number;
  readonly reason: WarPropertyHistoryReason;
}

/** What changed the steps. */
export type WarPropertyHistoryReason =
  'record' | 'undo' | 'redo' | 'clear' | 'evict';

/** One step, as plain data. */
export interface WarPropertyHistoryEntry {
  readonly label: string;
  /** As in `war-change`: a Map key or a symbol keeps its own form. */
  readonly paths: readonly (readonly WarPropertyKey[])[];
  /** When it was made, in milliseconds since 1970. */
  readonly timestamp: number;
}

/** One step of a path in records: a Map entry is told apart from a property. */
export type WarPropertyKey =
  string | number | symbol | { readonly mapKey: unknown };

/** A read-only row whose value comes from the others. */
export interface WarPropertyComputed {
  readonly key: string;
  readonly label?: string;
  readonly category?: string;
  /** Receives the object; may read other computed keys. */
  readonly get: (root: never) => unknown;
  /** Paths it reads, matched by prefix; without them it follows every change. */
  readonly deps?: readonly string[];
}

/** An outside change of the value being typed. */
export interface WarPropertyConflict {
  readonly path: readonly WarPropertyKey[];
  readonly mine: string;
  readonly theirs: unknown;
}

/** Any observable store, without depending on one. */
export interface WarPropertyStore {
  getSnapshot(): unknown;
  subscribe(listener: () => void): () => void;
  update(
    path: readonly (string | number)[],
    value: unknown,
    info: { readonly origin: string },
  ): void;
}

/** How Maps and Sets show; both are rows unless set to false. */
export interface WarPropertyCollectionOptions {
  readonly map?: boolean;
  readonly set?: boolean;
  /** Lets the text keys of a Map be renamed. */
  readonly mapKeyEditable?: boolean;
}

export interface WarPropertyDiagnostic {
  readonly code: string;
  readonly message: string;
  readonly path: readonly string[];
}

export interface WarPropertyDiagnosticsOptions {
  readonly enabled?: boolean;
  readonly overlay?: boolean;
  readonly slowGetterMs?: number;
}

/** `ProposedChange`, under the prefix the framework wrappers import. */
export type WarPropertyProposedChange = ProposedChange;
/** `ChangeDecision`, under the prefix the framework wrappers import. */
export type WarPropertyChangeDecision = ChangeDecision;
