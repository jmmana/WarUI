/** Types of the per-field rules, history, drafts, export and list changes. */

/** A built-in comparison for dirty state, or your own. */
export type WarFormComparator =
  | 'dateDay'
  | 'trimmed'
  | 'numeric'
  | ((first: unknown, second: unknown) => boolean);

export interface WarFormFieldOptions {
  /** When two values count as the same for dirty state. */
  isEqual?: WarFormComparator;
  /** What the field shows to what the form holds; return undefined when it cannot. */
  parse?: (display: unknown) => unknown;
  /** What the form holds to what the field shows. */
  format?: (value: unknown) => unknown;
  /** `blur` (default) or `input`: when typed text is formatted again. */
  formatOn?: 'blur' | 'input';
  /** The message when `parse` cannot read the field. */
  parseMessage?: string;
  /** Overrides `keepValuesOnUnmount` for this field. */
  keepValueOnUnmount?: boolean;
}

export interface WarFormHistoryOptions {
  enabled: boolean;
  /** Steps kept; 50 by default. */
  limit?: number;
  /** Changes of one field closer than this are one step; 500 by default. */
  groupMs?: number;
  /** Ctrl or Cmd with Z, Shift+Z or Y inside the form. */
  shortcuts?: boolean;
}

export interface WarFormPersistOptions {
  /** `local`, `session` or your own `Storage`. */
  storage: 'local' | 'session' | Storage;
  key: string;
  /** Wait after the last change before saving; 500 by default. */
  debounceMs?: number;
  /** Milliseconds a draft stays usable. */
  ttl?: number;
  /** Paths never saved; password fields are never saved. */
  exclude?: readonly string[];
}

/** What `exportState()` gives: safe to turn into JSON. */
export interface WarFormExport {
  version: number;
  values: unknown;
  initialValues?: unknown;
  touched?: string[];
  dirty?: string[];
}

export interface WarFormExportOptions {
  /** Add the starting values and the touched and dirty paths. */
  flags?: boolean;
}

export interface WarFormItemChange {
  index: number;
  value: unknown;
}

export interface WarFormArrayChanges {
  added: WarFormItemChange[];
  removed: WarFormItemChange[];
  moved: { from: number; to: number; value: unknown }[];
  modified: { index: number; from: number; value: unknown }[];
}

/** How list items are matched with where they started. */
export type WarFormArrayDirtyMode = 'index' | 'identity';

export interface WarFormArrayOptions {
  /** The property that identifies an item. */
  idKey?: string;
}
