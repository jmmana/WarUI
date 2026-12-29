/** The metadata that describes a property, and the editor contract. */
import type { WarPropertyAsyncSetter } from './history-types.js';
import type {
  WarPropertyBindingMode,
  WarPropertyConverter,
} from './property-grid-types.js';
import type { WarPropertyValidateOutcome } from './validation-types.js';
export type * from './validation-types.js';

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
  | 'custom'
  // Other names of `text` and `select`.
  | 'string'
  | 'enum';

/** Keys from the root object to a property; array items use their index. */
export type WarPropertyPath = readonly (string | number)[];

/** One choice of a `select` property. */
export type WarPropertyOption =
  | string
  | number
  | boolean
  | {
      readonly value: unknown;
      readonly label: string;
      /** Translated by `translateText`; `label` is the fallback. */
      readonly labelKey?: string;
      /** Shown, but it cannot be chosen. */
      readonly disabled?: boolean;
      /** A short text, such as an emoji, before the label. */
      readonly icon?: string;
    };

/** What a value must satisfy. They also set up the editor. */
export interface WarPropertyConstraints {
  readonly required?: boolean;
  readonly min?: number;
  readonly max?: number;
  /** Values are `min` (or 0) plus a whole number of steps. */
  readonly step?: number;
  readonly minLength?: number;
  readonly maxLength?: number;
  /** Regular expression the whole text must match. */
  readonly pattern?: string;
  /** Fewest and most items of an array. */
  readonly minItems?: number;
  readonly maxItems?: number;
  /** No two items of an array may be equal. */
  readonly uniqueItems?: boolean;
  /** Replaces the message; `{label}`, `{min}`, `{max}` and `{value}`. */
  readonly message?: string;
  /** The number must be greater, or lower, than this. */
  readonly exclusiveMin?: number;
  readonly exclusiveMax?: number;
  /** A text that must look like an email or a web address. */
  readonly format?: 'email' | 'uri';
  /** Like `message`, translated by `translateText`. */
  readonly messageKey?: string;
  /** Texts by the schema keyword of the rule that is broken. */
  readonly messages?: Readonly<Record<string, string>>;
}

/** What a custom editor receives. */
export interface WarPropertyEditorContext {
  readonly value: unknown;
  readonly path: WarPropertyPath;
  /** Accessible name the editor's control should use. */
  readonly label: string;
  readonly readOnly: boolean;
  /** The descriptor's `editorOptions`, as given. */
  readonly editorOptions?: unknown;
  /** The descriptor's `meta`. */
  readonly meta?: Readonly<Record<string, unknown>>;
  /** True when the selected objects hold different values. */
  readonly mixed: boolean;
  /** Writes a new value; false when it was invalid or the change was canceled. */
  commit(value: unknown): boolean;
  /** What the editor returned last time: give it back to update it in place. */
  readonly previous?: unknown;
  /** Names the undo step of the next commit, or of the group. */
  setTransactionLabel(label: string): void;
  /** The commits until `endGroup` are one undo step. */
  beginGroup(label?: string): void;
  endGroup(): void;
}

/**
 * A custom editor: returns the node (or Lit template) to show in the value
 * cell. It is called again only when the value or the read-only state changes.
 */
export type WarPropertyEditor = (context: WarPropertyEditorContext) => unknown;

/** Optional metadata of one property. Without it the type comes from the value. */
export interface WarPropertyDescriptor<Meta = Record<string, unknown>> {
  /**
   * Data of your own: units, icons, permission tags. It reaches editors,
   * predicates and `war-value-change`; the grid never reads it.
   */
  readonly meta?: Meta;
  /** Its changes make no undo step; false overrides an ignored parent. */
  readonly historyIgnore?: boolean;
  /** How close edits of it merge into one undo step; `auto` is the grid's. */
  readonly historyMerge?: 'auto' | 'never' | number;
  /** Saves the value elsewhere before the grid writes it. */
  readonly setValueAsync?: WarPropertyAsyncSetter;
  readonly label?: string;
  /** A built-in type, or a name registered in `editors`. */
  readonly type?: WarPropertyType | (string & {});
  readonly category?: string;
  readonly description?: string;
  /** Translation keys; the literal text is the fallback. */
  readonly labelKey?: string;
  readonly descriptionKey?: string;
  readonly categoryKey?: string;
  /** The short text of the info button. */
  readonly tooltip?: string;
  /** A page of documentation, linked from the description panel. */
  readonly docUrl?: string;
  /** `markdown` reads what `help.markdownFeatures` names; else `help.format`. */
  readonly descriptionFormat?: 'plain' | 'markdown';
  /** Like `properties`; also a list with `key`. */
  readonly children?:
    WarPropertyDescriptors | readonly WarPropertyDescriptorEntryLike[];
  /** Text of the row of a nested object: `'{top} {left}'` or a function. */
  readonly summary?: string | ((value: never) => string);
  /** The row starts open. */
  readonly expanded?: boolean;
  /** Like `items`: the descriptor of each element of an array. */
  readonly itemDescriptor?: WarPropertyDescriptor;
  /** Name of each element: `'{name}'` or a function; else `[index]`. */
  readonly itemLabel?: string | ((item: never, index: number) => string);
  /** Lower numbers come first; properties without it keep their order. */
  readonly order?: number;
  readonly readOnly?: boolean | ((object: object) => boolean);
  readonly readOnlyWhen?: (
    object: object,
    descriptor: WarPropertyDescriptor,
  ) => boolean;
  /** Why it cannot be edited; shown as a tooltip and read aloud. */
  readonly readOnlyReason?: string;
  readonly hidden?: boolean;
  /** `false` hides it, whatever `visibleWhen` says. */
  readonly visible?: boolean;
  readonly visibleWhen?: (
    object: object,
    descriptor: WarPropertyDescriptor,
  ) => boolean;
  readonly options?: readonly WarPropertyOption[];
  /** Loads the options on focus, and again for what is typed in a combo. */
  readonly optionsProvider?: (
    search: string,
    signal: AbortSignal,
  ) => PromiseLike<readonly WarPropertyOption[]>;
  /** False asks the provider every time. */
  readonly cacheOptions?: boolean;
  /** Accepts a value that is not one of the `options`. */
  readonly allowCustomValue?: boolean;
  /** Limits, or a function of the object that returns them. */
  readonly constraints?:
    | WarPropertyConstraints
    | ((
        object: never,
        descriptor: WarPropertyDescriptor,
      ) => WarPropertyConstraints);
  /** What a function of this descriptor reads; else every change. */
  readonly dependsOn?: readonly string[];
  /** Replaces the comparison of the value with `defaultValue`. */
  readonly isDefault?: (value: unknown, defaultValue: unknown) => boolean;
  /** `false`: never reset or reverted. */
  readonly resettable?: boolean;
  readonly excludeFromResetAll?: boolean;
  /** When two values count as the same, for the changed and dirty marks. */
  readonly equals?: (a: unknown, b: unknown) => boolean;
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
  /** Returns a message, or results, when the value has something wrong. */
  readonly validate?: (
    value: unknown,
    object: object,
  ) => WarPropertyValidateOutcome;
  /**
   * What "reset" restores; without it, the value the grid was given. A
   * function is called for a fresh value each time. One with parameters, or
   * with `dependsOn`, is computed: it gets the object, the descriptor and
   * `defaultContext`, and must not return a promise.
   */
  readonly defaultValue?: unknown;
  /** Says whether there is a default; else the `defaultValue` key does. */
  readonly hasDefault?: boolean;
  /** Descriptors of a nested object. */
  readonly properties?: WarPropertyDescriptors;
  /** Descriptor of each element of an array. */
  readonly items?: WarPropertyDescriptor;
  /** How the rows under this one are sorted; `inherit` follows the grid. */
  readonly childSortMode?: WarPropertySortMode | 'inherit';
  /** Creates the element that "add" appends to an array. */
  readonly newItem?: () => unknown;
  /** A function, or the name of a built-in or registered editor. */
  readonly editor?: WarPropertyEditor | string;
  /** Handed to the editor as it is. */
  readonly editorOptions?: unknown;
  /** Translates between the stored value and the text of the editor. */
  readonly converter?: WarPropertyConverter;
  /** Overrides the grid's `bindingMode` for this property and its children. */
  readonly bindingMode?: WarPropertyBindingMode;
}

/** An entry of a `children` list. */
export type WarPropertyDescriptorEntryLike<Meta = Record<string, unknown>> =
  WarPropertyDescriptor<Meta> & {
    readonly key: string;
  };

/** Descriptors by property key. */
export type WarPropertyDescriptors = Readonly<
  Record<string, WarPropertyDescriptor>
>;

/** A descriptor that names its property, for the list form. */
export interface WarPropertyDescriptorEntry<
  Meta = Record<string, unknown>,
> extends WarPropertyDescriptor<Meta> {
  /** A property name, or a dotted path such as `style.width`. */
  readonly key: string;
}

/** `order`: by `descriptor.order`; `custom`: `sorting.comparator`. */
export type WarPropertySortMode =
  'order' | 'alphabetical' | 'declaration' | 'custom';

/** Category names first to last, or a number for each name. */
export type WarPropertyCategoryOrder =
  readonly string[] | Readonly<Record<string, number>>;

export type WarPropertyDescriptorSource =
  'explicit' | 'decorators' | 'schema' | 'inferred';

/** Which keys a merge lists. */
export type WarPropertyMergeStrategy = 'union' | 'explicit' | 'intersection';

export interface WarPropertySchemaOptions {
  /** `false` ignores `required`. */
  readonly requiredAsConstraint?: boolean;
  /** The language of the diagnostics. */
  readonly locale?: string;
  /** `false` ignores the `x-war-*` keywords. */
  readonly extensions?: boolean;
  /** The object the composition words are decided with. */
  readonly value?: unknown;
  /** How far a `$ref` is followed; 8 unless said. */
  readonly maxRefDepth?: number;
  /** Gives the schema of a `$ref` to another document; nothing is fetched. */
  readonly refResolver?: (ref: string) => unknown;
  /** What names the branches of `oneOf`: a `const`, `title` or the number. */
  readonly variantSelector?: 'const' | 'title' | 'index';
  /** The branch picked by hand, by dotted path. */
  readonly variants?: Readonly<Record<string, number>>;
  /** Texts of your own for the rules, by keyword, with `{min}` or `{max}`. */
  readonly messageOverrides?: Readonly<Record<string, string>>;
  /** Keywords of your own, each with what it adds to the descriptor. */
  readonly keywordMapping?: Readonly<
    Record<string, (value: unknown, schema: object) => object>
  >;
}

/** A mistake in the descriptors; the code is stable. */
export interface WarPropertyDescriptorDiagnostic {
  readonly code: string;
  readonly severity: 'error' | 'warning' | 'info';
  /** The key, dotted, or a JSON Pointer into the schema. */
  readonly path: string;
  readonly source: string;
  readonly message: string;
  /** How to fix it. */
  readonly hint: string;
}
