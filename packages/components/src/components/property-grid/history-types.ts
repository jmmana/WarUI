/** The types of the history of `war-property-grid`. */
import type { WarPropertyKey } from './property-grid-types.js';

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
  /** False records each commit of a `beginGroup` as a step of its own. */
  readonly autoGroupCompound?: boolean;
  /** Edits of one property this close together make one step; 0 is never. */
  readonly mergeWindowMs?: number;
  /** The label of each entry of `getHistory()` and of the panel. */
  readonly labelFormatter?: (entry: WarPropertyHistoryEntry) => string;
  /** A list of the steps beside the grid; a click goes to one. */
  readonly showPanel?: boolean;
  /** After undo and redo, shows the row that changed. */
  readonly revealOnUndo?: boolean;
  /** And moves the focus to it. */
  readonly focusOnUndo?: 'none' | 'row' | 'editor';
  /** How long the row stays marked, in milliseconds. */
  readonly highlightDuration?: number;
  /** False leaves the live region alone for undo, redo and `goTo`. */
  readonly announce?: boolean;
  /** What is said after undo, redo and `goTo`; `entry` has every value. */
  readonly announceFormatter?: (told: WarPropertyAnnouncement) => string;
  /** Categories whose properties make no step; `historyIgnore: false` wins. */
  readonly ignoreCategories?: readonly string[];
  /** False keeps the step out of the history; `entry` has every value. */
  readonly filter?: (entry: WarPropertyHistoryEntry) => boolean;
  /** Sends `war-validation-change` for what undo and redo wrote. */
  readonly revalidateOnUndo?: boolean;
  /** Your own undo manager, in place of the built-in steps. */
  readonly adapter?: WarPropertyHistoryAdapter;
  /** With an adapter: undo what anyone did, or only this grid's commands. */
  readonly scope?: 'local' | 'global';
  /**
   * What a step keeps of an added, removed or moved item: the `operation`
   * (default), or a `snapshot` of both lists, simpler but heavier.
   */
  readonly collectionStrategy?: 'operation' | 'snapshot';
  /**
   * While a write is pending, `queue` (default) makes undo and redo wait
   * their turn; `block` turns them off.
   */
  readonly asyncMode?: 'queue' | 'block';
  /**
   * What happens after `refresh()` finds a property with steps changed outside:
   * `keep` (default) leaves the steps, `invalidate` drops them, `warn` sends
   * the cancelable `war-history-conflict` before undo or redo. It acts on the
   * steps of the objects shown, and not with `adapter`, which keeps its own.
   */
  readonly onExternalConflict?: 'keep' | 'invalidate' | 'warn';
  /**
   * Turns each value of `exportHistory` into one your storage can hold. With
   * it, steps of passwords are exported too: you decide what they become.
   */
  readonly serializeValue?: (
    value: unknown,
    path: readonly unknown[],
  ) => unknown;
  /** The way back, for each value `importHistory` reads. */
  readonly deserializeValue?: (
    value: unknown,
    path: readonly unknown[],
  ) => unknown;
  /**
   * The undo key in a text editor. `native-first` (default) undoes the typing
   * and leaves the editor once nothing typed is left; `grid-only` drops the
   * typing and undoes a step; `native-only` leaves the key to the editor. An
   * editor of your own may give its focused element `hasLocalUndo()`.
   */
  readonly inEditorUndo?: 'native-first' | 'grid-only' | 'native-only';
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
  'record' | 'undo' | 'redo' | 'clear' | 'evict' | 'jump' | 'import';

/** One write of an exported step. */
export interface WarPropertyHistoryExportChange {
  readonly path: readonly unknown[];
  readonly oldValue?: unknown;
  readonly newValue?: unknown;
  /** With several objects bound, one value per object instead. */
  readonly oldValues?: readonly unknown[];
  readonly newValues?: readonly unknown[];
  /** The objects that were left as they were. */
  readonly skip?: readonly boolean[];
  /** An item added, removed or moved in the list at `path`. */
  readonly list?: {
    readonly kind: 'add' | 'remove' | 'move';
    readonly index: number;
    readonly from?: number;
    readonly item?: unknown;
    readonly length: number;
  };
}

/** One exported step. */
export interface WarPropertyHistoryExportEntry {
  readonly label: string;
  readonly timestamp: number;
  readonly changes: readonly WarPropertyHistoryExportChange[];
}

/**
 * What `exportHistory` gives: the steps, the oldest first, and how many of
 * them are applied.
 */
export interface WarPropertyHistoryExport {
  readonly version: 1;
  readonly index: number;
  readonly entries: readonly WarPropertyHistoryExportEntry[];
}

/** One step, as plain data. Values are as stored, those of passwords too. */
export interface WarPropertyHistoryEntry {
  readonly label: string;
  /** As in `war-change`: a Map key or a symbol keeps its own form. */
  readonly paths: readonly (readonly WarPropertyKey[])[];
  /** When it was made, in milliseconds since 1970. */
  readonly timestamp: number;
  /** `redo` for a step that was undone. */
  readonly kind: 'undo' | 'redo';
  /** What `goTo` takes to stand right after this step. */
  readonly index: number;
  readonly changes: readonly WarPropertyHistoryChange[];
}

/** One property of a step, as copies. */
export interface WarPropertyHistoryChange {
  readonly path: readonly WarPropertyKey[];
  readonly oldValue: unknown;
  readonly newValue: unknown;
}

/** What `announceFormatter` is given. */
export interface WarPropertyAnnouncement {
  readonly kind: 'undo' | 'redo' | 'empty' | 'skipped';
  /** The step, when exactly one was taken. */
  readonly entry?: WarPropertyHistoryEntry;
  /** The messages that the change brought, as `name: message`. */
  readonly errors: readonly string[];
}

/** One step as given to an adapter. Holds the values, of passwords too. */
export interface WarPropertyHistoryCommand {
  readonly label: string;
  readonly paths: WarPropertyHistoryEntry['paths'];
  readonly changes: WarPropertyHistoryEntry['changes'];
  /** The grid element that made it. */
  readonly source: HTMLElement;
  /**
   * Repeats it; false when the data no longer fits or it was canceled. A
   * promise when the property has `setValueAsync`.
   */
  readonly apply: () => boolean | Promise<boolean>;
  /** Takes it back; calling it twice does nothing the second time. */
  readonly revert: () => boolean | Promise<boolean>;
}

/**
 * An undo manager of the app. For `scope: 'local'`, `undo`, `redo`, `canUndo`
 * and `canRedo` declare `source` as their first parameter, without a default.
 */
export interface WarPropertyHistoryAdapter {
  record(command: WarPropertyHistoryCommand, scope?: 'local'): void;
  undo(source?: HTMLElement): unknown;
  redo(source?: HTMLElement): unknown;
  canUndo(source?: HTMLElement): boolean;
  canRedo(source?: HTMLElement): boolean;
  /** Called so that the buttons follow; answers how to stop. */
  subscribe(listener: () => void): () => void;
}

/**
 * Saves a value elsewhere, once per edited object. The grid writes it, and
 * records the step, when this resolves; a rejection leaves the old value.
 */
export type WarPropertyAsyncSetter = (
  value: unknown,
  context: {
    readonly object: object;
    readonly path: readonly WarPropertyKey[];
    /** Aborted on `loadTimeoutMs` and when the grid leaves the page. */
    readonly signal: AbortSignal;
  },
) => PromiseLike<unknown>;

/** The detail of `war-history-operation-failed`. */
export interface WarPropertyOperationFailure {
  readonly path: readonly WarPropertyKey[];
  readonly operation: 'record' | 'undo' | 'redo';
  /** What `setValueAsync` rejected with. */
  readonly error: unknown;
}

/** The detail of `war-history-conflict`, sent before an undo or redo. */
export interface WarPropertyHistoryConflict {
  readonly path: readonly WarPropertyKey[];
  /** What the history had written there. */
  readonly expected: unknown;
  /** What `refresh()` found instead. */
  readonly found: unknown;
  readonly direction: 'undo' | 'redo';
}

/** The detail of `war-collection-change`. */
export interface WarPropertyCollectionChange {
  readonly kind: 'add' | 'remove' | 'move' | 'replace';
  /** The list. */
  readonly path: readonly WarPropertyKey[];
  readonly index: number;
  /** Where a moved item was. */
  readonly from?: number;
  readonly item: unknown;
}
