/** Public types of `war-property-grid`. */

/** The kind of a property, which picks its editor. */
export type WarPropertyType =
  | 'text'
  | 'multiline'
  | 'number'
  | 'boolean'
  | 'select'
  | 'color'
  | 'date'
  | 'object'
  | 'array'
  | 'custom';

/** Keys from the root object to a property; array items use their index. */
export type WarPropertyPath = readonly (string | number)[];

/** One choice of a `select` property. */
export type WarPropertyOption =
  | string
  | number
  | boolean
  | { readonly value: unknown; readonly label: string };

/** What a custom editor receives. */
export interface WarPropertyEditorContext {
  readonly value: unknown;
  readonly path: WarPropertyPath;
  /** Accessible name the editor's control should use. */
  readonly label: string;
  readonly readOnly: boolean;
  /** True when the selected objects hold different values. */
  readonly mixed: boolean;
  /** Writes a new value; false when it was invalid or the change was canceled. */
  commit(value: unknown): boolean;
}

/**
 * A custom editor: returns the node (or Lit template) to show in the value
 * cell. It is called again only when the value or the read-only state changes.
 */
export type WarPropertyEditor = (context: WarPropertyEditorContext) => unknown;

/** Optional metadata of one property. Without it the type comes from the value. */
export interface WarPropertyDescriptor {
  readonly label?: string;
  /** A built-in type, or a name registered in `editors`. */
  readonly type?: WarPropertyType | (string & {});
  readonly category?: string;
  readonly description?: string;
  /** Lower numbers come first; properties without it keep their order. */
  readonly order?: number;
  readonly readOnly?: boolean | ((object: object) => boolean);
  readonly hidden?: boolean;
  readonly visibleWhen?: (object: object) => boolean;
  readonly options?: readonly WarPropertyOption[];
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly required?: boolean;
  readonly minLength?: number;
  readonly maxLength?: number;
  /** Regular expression the whole text must match. */
  readonly pattern?: string;
  /**
   * Loads the value the first time its row is opened; the signal aborts when
   * the row closes or the grid leaves the page.
   */
  readonly load?: (signal: AbortSignal) => PromiseLike<unknown>;
  /** Another name for `load`, for a property whose value is a group. */
  readonly lazyChildren?: (signal: AbortSignal) => PromiseLike<unknown>;
  /** Returns a message when the value is not valid. */
  readonly validate?: (
    value: unknown,
    object: object,
  ) => string | null | undefined;
  /** What "reset" restores; without it, the value the grid was given. */
  readonly defaultValue?: unknown;
  /** Descriptors of a nested object. */
  readonly properties?: WarPropertyDescriptors;
  /** Descriptor of each element of an array. */
  readonly items?: WarPropertyDescriptor;
  /** Creates the element that "add" appends to an array. */
  readonly newItem?: () => unknown;
  readonly editor?: WarPropertyEditor;
  /** Translates between the stored value and the text of the editor. */
  readonly converter?: WarPropertyConverter;
  /** Overrides the grid's `bindingMode` for this property and its children. */
  readonly bindingMode?: WarPropertyBindingMode;
}

/** Descriptors by property key. */
export type WarPropertyDescriptors = Readonly<
  Record<string, WarPropertyDescriptor>
>;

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

/** The built-in history; on by default, with 100 steps. */
export interface WarPropertyHistoryOptions {
  readonly enabled?: boolean;
  readonly limit?: number;
}

export interface WarPropertyHistoryState {
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  /** Steps that can be undone and redone. */
  readonly past: number;
  readonly future: number;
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
