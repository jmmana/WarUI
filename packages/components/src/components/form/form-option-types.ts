import type {
  WarFormAsyncOptions,
  WarFormAsyncValidator,
} from './form-async-types.js';
import type { WarFormValidateOn } from './form-types.js';
import type { WarFormResult, WarFormRules } from './form-rule-types.js';
/** Types of the per-field rules, history, drafts, export and list changes. */

/** A built-in comparison for dirty state, or your own. */
export type WarFormComparator =
  | 'dateDay'
  | 'trimmed'
  | 'numeric'
  | ((first: unknown, second: unknown) => boolean);

/** What `parse` is told about the field. */
export interface WarFormParseContext {
  path: string;
  /** What the form holds before this text. */
  previous: unknown;
}

/** What `register()` gives to spread onto a native control. */
export interface WarFormRegistration {
  name: string;
  /** Sets `name` on the control; null or undefined is ignored. */
  ref: (element: Element | null | undefined) => void;
  onChange: () => void;
  onBlur: () => void;
}

/** What a field subscriber is told. */
export interface WarFormFieldSubscription {
  value: unknown;
  dirty: boolean;
  touched: boolean;
  /** The first message shown for the field. */
  error: string | undefined;
  /** False while the field has an error. */
  valid?: boolean;
  /** True once the field has been checked. */
  validated?: boolean;
  /** The rules that are on now, past their `when`. */
  activeRules?: readonly string[];
  /** True while an async check of the field is on its way. */
  pending?: boolean;
  /** The number of the newest async run of the field. */
  validationRunId?: number;
  /** True when the errors of the field are on screen. */
  showErrors?: boolean;
  /** The first of `errors`. */
  firstError?: WarFormResult | undefined;
  /** What the checks say about the field, each with its rule key. */
  errors: readonly WarFormResult[];
  /** True while the field has an error. */
  invalid: boolean;
  /** Said about the field without blocking the submit. */
  warnings: readonly WarFormResult[];
  infos: readonly WarFormResult[];
  /** True while an async default is on its way. */
  isLoadingDefault: boolean;
}

export type WarFormFieldSlice = keyof WarFormFieldSubscription;

export interface WarFormSubscribeFieldOptions {
  /** The parts that count as a change; all four by default. */
  slices?: readonly WarFormFieldSlice[];
}

export interface WarFormWatchOptions {
  /** The patterns, instead of the first argument of `watch`. */
  paths?: readonly string[];
  /** Only a new value at a matched path counts, not a change inside it. */
  exact?: boolean;
  /** Makes the result from the matched values, by path. */
  compute?: (values: Record<string, unknown>) => unknown;
  /** How results compare: `reference` (default), `shallow`, `deep` or yours. */
  equality?:
    | 'reference'
    | 'shallow'
    | 'deep'
    | ((first: unknown, second: unknown) => boolean);
  /** Also calls the listener once at the start. */
  immediate?: boolean;
}

export interface WarFormFocusOptions {
  /** Also selects the text of a text input. */
  select?: boolean;
}

export interface WarFormRenameOptions {
  /** False starts the new path empty; true by default. */
  preserveValue?: boolean;
}

/** One field as `getFieldRegistry()` tells it. */
export interface WarFormRegistryEntry {
  readonly path: string;
  readonly binding: 'native' | 'custom' | 'controller' | 'adapter' | 'detached';
  readonly mode: WarFormFieldMode;
  readonly transforms: readonly string[];
  readonly unmountPolicy: WarFormUnmountPolicy;
  readonly isDirty: boolean;
  readonly isTouched: boolean;
  readonly error: string | undefined;
  readonly elements: readonly HTMLElement[];
}

/** `keep-all` (default), `keep-value` (no messages or rules) or `remove`. */
export type WarFormUnmountPolicy = 'keep-all' | 'keep-value' | 'remove';

export interface WarFormUnregisterOptions {
  keepValue?: boolean;
  keepError?: boolean;
  /** Keeps the start, so the removed value still counts as a change. */
  keepDirty?: boolean;
}

/** A path as text, or as its keys: `['feature.flags']` is one key. */
export type WarFormPath = string | readonly string[];

/** `controlled` tells field subscribers of each keystroke, `uncontrolled` on change. */
export type WarFormFieldMode = 'controlled' | 'uncontrolled';

export interface WarFormFieldOptions extends WarFormAsyncOptions {
  /** Overrides `externalErrorClearOn` of the form. */
  externalErrorClearOn?: WarFormExternalClearOn;
  /** Checks that answer later, after those of `asyncValidators` of the form. */
  asyncValidators?: readonly WarFormAsyncValidator[];
  /** Built-in checks: required, length, pattern, range, email, URL and match. */
  rules?: WarFormRules;
  /** When this field is checked; `validateOn` of the form when absent. */
  validateOn?: WarFormValidateOn;
  /** `firstError` stops at the first broken rule; `all` lists every one. */
  validationStrategy?: 'firstError' | 'all';
  /** The fields that make this one be checked again; `[]` for none. */
  dependsOn?: readonly string[];
  /** Overrides `debounceMs` of the form. */
  debounceMs?: number;
  /** When field subscribers hear of typing; `defaultFieldMode` when absent. */
  mode?: WarFormFieldMode;
  /** The value the field starts with when the form gives none. */
  defaultValue?: unknown;
  /** `auto` (default): one box is a boolean, several are a list. */
  checkboxMode?: 'auto' | 'boolean' | 'array';
  /** What a ticked box of this path stands for in a list. */
  value?: unknown;
  /** The text as a number; NaN and a field error when it is none. */
  valueAsNumber?: boolean;
  /** A date input as a Date at local midnight. */
  valueAsDate?: boolean;
  /** What an empty field holds. */
  emptyAs?: '' | null | undefined;
  /** Holds the text without surrounding spaces; the field keeps them. */
  trim?: boolean;
  /** When two values count as the same for dirty state. */
  isEqual?: WarFormComparator;
  /** What the field shows to what the form holds; a throw or undefined is an error. */
  parse?: (display: unknown, context: WarFormParseContext) => unknown;
  /** What the form holds to what the field shows; never stored. */
  format?: (value: unknown) => unknown;
  /** `blur` (default), `change` or `never`: when typed text is formatted again. */
  formatOn?: 'change' | 'blur' | 'never';
  /** False leaves the caret where the browser puts it after formatting. */
  preserveCaret?: boolean;
  /** The message when `parse` cannot read the field. */
  parseMessage?: string;
  /** What stays of the field when it leaves the page. */
  unmountPolicy?: WarFormUnmountPolicy;
  /** Disables the elements; a disabled field is not sent or checked. */
  disabled?: boolean;
  /** Read-only elements: sent, and never changed by the user. */
  readOnly?: boolean;
  /** The property of the element that holds the value; `value` by default. */
  valueProperty?: string;
  /** The event of the element that says the value changed. */
  changeEvent?: string;
  /** The event of the element that says it was left. */
  blurEvent?: string;
  /** False warns when a second element takes this path; true by default. */
  shared?: boolean;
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

export interface WarFormErrorSummaryOptions {
  /** True unless said otherwise. */
  enabled?: boolean;
  /** `top` (default) or `bottom` of the form. */
  position?: 'top' | 'bottom';
  /** Warnings in a list of their own. */
  includeWarnings?: boolean;
}

/** One line of the error summary, in the order of the page. */
export interface WarFormSummaryItem {
  /** `''` for the whole form, `@name` for a group. */
  path: string;
  message: string;
  label?: string | undefined;
  severity: 'error' | 'warning';
}

/** When a message from outside goes: at a change, a recheck, or by hand. */
export type WarFormExternalClearOn = 'change' | 'revalidate' | 'manual';

export interface WarFormExternalOptions {
  /** What was sent: a field edited since then gets no message. */
  sentValues?: Readonly<Record<string, unknown>>;
}

/** The options of `validate()`, `validateField()` and `validateGroup()`. */
export interface WarFormCheckOptions {
  /** False computes the answer without showing anything. */
  showErrors?: boolean;
  /** True leaves the async validators out. */
  skipAsync?: boolean;
  /** True takes the user to the first error. */
  focus?: boolean;
}

/** What is true of the form, of one field or of one group. */
export interface WarFormStateFlags {
  readonly valid: boolean;
  readonly invalid: boolean;
  readonly pending: boolean;
  readonly touched: boolean;
  readonly dirty: boolean;
  /** True once it has been checked. */
  readonly validated: boolean;
}

/** `form.state`; `war-form-validation-state-change` carries two of them. */
export interface WarFormValidationState extends WarFormStateFlags {
  readonly fields: Readonly<Record<string, WarFormStateFlags>>;
  readonly groups: Readonly<Record<string, WarFormStateFlags>>;
}
