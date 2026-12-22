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
}

/** Descriptors by property key. */
export type WarPropertyDescriptors = Readonly<
  Record<string, WarPropertyDescriptor>
>;

/** Why a value changes. */
export type WarPropertyChangeSource =
  | 'user'
  | 'api'
  | 'reset'
  | 'undo'
  | 'redo';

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
