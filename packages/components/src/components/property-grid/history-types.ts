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
  'record' | 'undo' | 'redo' | 'clear' | 'evict' | 'jump';

/** One step, as plain data. */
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
