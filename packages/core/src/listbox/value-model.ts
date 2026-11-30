import { isDevelopment } from './dev.js';

/** Why the committed value changed. */
export type ValueChangeReason =
  'select' | 'custom' | 'clear' | 'reset' | 'exactMatch' | 'restore' | 'api';

/** Why the input text changed. */
export type InputChangeReason =
  'input' | 'commit' | 'clear' | 'reset' | 'revert' | 'api';

/** What "no selection" looks like to the host. `0` and `false` are real values, never empty. */
export type EmptyValue = null | undefined | '';

/** What a second Escape does once the listbox is already closed. */
export type EscapeBehavior = 'close-only' | 'revert' | 'clear';

/** Outcome of {@link ValueModel.escape}. */
export type EscapeResult =
  'ignored' | 'closed' | 'reverted' | 'cleared' | 'none';

/** Plain subset of the native `ValidityState` that the model can compute. */
export interface ModelValidity {
  valueMissing: boolean;
  customError: boolean;
  valid: boolean;
}

/** What happens to uncommitted typed text when focus leaves the control. */
export type BlurBehavior = 'revert' | 'keep' | 'commit' | 'clear';

/** Where a blur came from. Only a real focus move out of the control applies {@link BlurBehavior}. */
export type BlurSource = 'focus-leave' | 'window' | 'option-click';

export interface ValueChangeDetail<T = unknown> {
  reason: ValueChangeReason;
  /** The value before this change, as the host sees it. */
  previousValue: T | EmptyValue;
  /** The committed option, for `select` and `exactMatch`. */
  option?: T;
}

/** A pending user commit that {@link ValueModelProps.beforeValueChange} may veto. */
export interface BeforeValueChange<T> {
  value: T | EmptyValue;
  previousValue: T | EmptyValue;
  reason: ValueChangeReason;
  preventDefault(): void;
}

/** Pristine/dirty and untouched/touched flags, as in form libraries. */
export interface ModelState {
  dirty: boolean;
  touched: boolean;
}

export interface ValueSetOptions {
  /** Defaults to `true`. `false` makes the change silent. */
  emitEvent?: boolean;
}

export interface InputChangeDetail {
  reason: InputChangeReason;
}

/** Props that can be updated after construction (the controlled-props channel). */
export interface ValueModelProps<T> {
  /**
   * Controlled committed value. `undefined` means uncontrolled; `null` and `''` are controlled
   * empty values.
   */
  value?: T | EmptyValue;
  /** Controlled input text. `undefined` means uncontrolled. */
  inputValue?: string;
  getOptionLabel?: (value: T) => string;
  allowCustomValue?: boolean;
  createCustomValue?: (text: string) => T;
  blurBehavior?: BlurBehavior;
  /** Decides whether an option equals the value. Called as `compareWith(option, value)`. */
  compareWith?: (option: T, value: T) => boolean;
  /** What an empty selection is emitted as. Defaults to `null`. */
  emptyValue?: EmptyValue;
  escapeBehavior?: EscapeBehavior;
  /** Whether the host shows a clear button (it is still hidden when empty, read-only or disabled). */
  clearable?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Message for `valueMissing`. */
  valueMissingMessage?: string;
  /** Resolves typed text to an existing option, used when free text exactly matches a label. */
  findOptionByLabel?: (text: string) => T | undefined;
  onValueChange?: (value: T | EmptyValue, detail: ValueChangeDetail<T>) => void;
  /**
   * Called before a user commit (`select`, `custom`, `clear`, `exactMatch`). Call
   * `preventDefault()` or return `false` to veto; return a promise to decide asynchronously.
   * A promise that rejects or outlives `vetoTimeoutMs` vetoes the change.
   */
  beforeValueChange?: (change: BeforeValueChange<T>) => unknown;
  /** Milliseconds an async veto may take. Defaults to 3000. */
  vetoTimeoutMs?: number;
  /** Form field name used by {@link ValueModel.formEntries}. */
  name?: string;
  /** Maps the committed value to its submitted string. */
  serializeValue?: (value: T) => string;
  /**
   * Parses free text into a value. Returning `null`, or throwing, rejects the commit and calls
   * `onParseError`. Takes precedence over `createCustomValue`.
   */
  parseInput?: (text: string) => T | null;
  onParseError?: (text: string, error?: unknown) => void;
  /** Maps a custom or parsed value to an equal existing option, using the host's options. */
  findOptionByValue?: (candidate: T) => T | undefined;
  /** Finds every option whose label exactly matches the (NFC-normalized) text. */
  findOptionsByLabel?: (text: string, caseSensitive: boolean) => readonly T[];
  /** Commits automatically when the typed text exactly matches exactly one option. */
  commitOnExactMatch?: boolean;
  matchCaseSensitive?: boolean;
  /** Turns a serialized form value back into a value (state restoration). Defaults to identity. */
  deserializeValue?: (serialized: string) => T;
  /** Fires when `dirty` or `touched` flips. */
  onStateChange?: (state: ModelState) => void;
  /** Fires after a clear that changed something. */
  onCleared?: (detail: { hadValue: boolean }) => void;
  /** Fires when {@link ValueModel.checkValidity} finds the model invalid (the `invalid` event). */
  onInvalid?: () => void;
  onInputValueChange?: (text: string, detail: InputChangeDetail) => void;
  /** Receives development warnings. Defaults to `console.warn`. */
  onWarn?: (message: string) => void;
}

/** Mount-time options: the props plus defaults that are read exactly once. */
export interface ValueModelOptions<T> extends ValueModelProps<T> {
  defaultValue?: T | EmptyValue;
  defaultInputValue?: string;
}

export type CommitTextResult = 'select' | 'custom' | 'none';

type Listener = () => void;

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

/**
 * Framework-free model for a text input bound to a committed value.
 *
 * The typed text (`inputValue`) and the committed selection (`value`) are independent state with
 * separate events. Either can be controlled by the host. Changes pushed in through {@link update}
 * never emit events; only user actions (typing, selecting, blurring, clearing) do.
 */
export class ValueModel<T> {
  private props: ValueModelProps<T>;
  private ownValue: T | null;
  private ownText: string;
  private composing = false;
  private customMessage = '';
  private validated = false;
  private commitToken = 0;
  private baseline: T | null = null;
  private touchedFlag = false;
  private lastState: ModelState = { dirty: false, touched: false };
  private pendingTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly valueControlled: boolean;
  private readonly textControlled: boolean;
  private readonly defaultValueState: T | null;
  private warned = new Set<string>();
  private readonly listeners = new Set<Listener>();

  constructor(options: ValueModelOptions<T> = {}) {
    const { defaultValue, defaultInputValue, ...props } = options;
    this.props = props;
    this.valueControlled = props.value !== undefined;
    this.textControlled = props.inputValue !== undefined;
    this.defaultValueState = this.normalize(defaultValue);
    this.ownValue = this.normalize(
      props.value !== undefined ? props.value : defaultValue,
    );
    if (
      props.emptyValue === undefined &&
      'emptyValue' in props &&
      props.value !== undefined
    ) {
      this.warn(
        'empty-undefined',
        'emptyValue=undefined cannot be applied in controlled mode: undefined means uncontrolled.',
      );
    }
    this.ownText =
      props.inputValue !== undefined
        ? props.inputValue
        : (defaultInputValue ?? this.labelOf(this.value));
    this.baseline = this.value;
  }

  /** The committed value, or `null` when empty. */
  get value(): T | null {
    return this.valueControlled
      ? this.normalize(this.props.value)
      : this.ownValue;
  }

  /** The committed value as the host sees it: the value, or the configured empty value. */
  get outputValue(): T | EmptyValue {
    const value = this.value;
    return value === null ? this.emptyOutput() : value;
  }

  /** The text shown in the input. */
  get inputValue(): string {
    return this.textControlled ? (this.props.inputValue ?? '') : this.ownText;
  }

  get isValueControlled(): boolean {
    return this.valueControlled;
  }

  get isInputValueControlled(): boolean {
    return this.textControlled;
  }

  /** True while the text differs from the label of the committed value. */
  get hasUncommittedText(): boolean {
    return this.inputValue !== this.labelOf(this.value);
  }

  /** The trimmed text that Enter would commit as a custom value, or `null` when it cannot. */
  get pendingCustomText(): string | null {
    if (!this.props.allowCustomValue) return null;
    const text = this.inputValue.trim();
    return text === '' ? null : text;
  }

  get isComposing(): boolean {
    return this.composing;
  }

  /** The label for a value using `getOptionLabel`, with coercion and error containment. */
  labelOf(value: T | null): string {
    if (value === null) return '';
    const getLabel = this.props.getOptionLabel;
    if (!getLabel) return typeof value === 'string' ? value : String(value);
    try {
      const label: unknown = getLabel(value);
      if (typeof label === 'string') return label;
      this.warn(
        'label-type',
        'getOptionLabel returned a non-string value; coerced with String().',
      );
      // The spec requires String() coercion for non-string labels.
      // eslint-disable-next-line @typescript-eslint/no-base-to-string
      return label === null || label === undefined ? '' : String(label);
    } catch {
      this.warn(
        'label-throw',
        'getOptionLabel threw an error; an empty label was used.',
      );
      return '';
    }
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Applies new props from the host. Never emits `valueChange` or `inputValueChange`.
   * An externally changed value replaces the text; a changed label function re-renders the
   * text only when the user has no uncommitted typing.
   */
  update(next: ValueModelProps<T>): void {
    const previousValue = this.value;
    next = this.lockModes(next);
    const previousLabel = this.labelOf(previousValue);
    const wasUncommitted = this.inputValue !== previousLabel;
    const labelChanged =
      'getOptionLabel' in next &&
      next.getOptionLabel !== this.props.getOptionLabel;
    this.props = { ...this.props, ...next };
    for (const key of Object.keys(next) as (keyof ValueModelProps<T>)[]) {
      if (next[key] === undefined && key !== 'value' && key !== 'inputValue') {
        delete this.props[key];
      }
    }
    const value = this.value;
    const valueChanged =
      previousValue === null || value === null
        ? previousValue !== value
        : !this.same(value, previousValue);
    if (
      !this.textControlled &&
      (valueChanged || (labelChanged && !wasUncommitted))
    ) {
      this.ownText = this.labelOf(value);
    }
    this.notify();
  }

  /** User typing. Emits `inputValueChange` with reason `input`; never emits `valueChange`. */
  input(text: string): void {
    if (this.composing || !this.interactive) return;
    this.typed(text);
  }

  /** Starts IME composition. Text events are withheld until {@link compositionEnd}. */
  compositionStart(): void {
    this.composing = true;
  }

  /** Ends IME composition with the final text and emits a single `input` event. */
  compositionEnd(text: string): void {
    this.composing = false;
    if (!this.interactive) return;
    this.typed(text);
  }

  /** Commits an option: one `valueChange` (if it differs) and the label as the input text. */
  select(option: T): void {
    if (!this.interactive) return;
    this.commitValue(option, 'select');
  }

  /**
   * Enter with no highlighted option. In strict mode nothing happens. In free mode the text is
   * resolved to an exactly matching option or committed as a custom value. Empty and
   * whitespace-only text never commits.
   */
  commitText(): CommitTextResult {
    if (!this.interactive) return 'none';
    const text = this.pendingCustomText;
    if (text === null) return 'none';
    const match = this.props.findOptionByLabel?.(this.inputValue);
    if (match !== undefined) {
      this.commitValue(match, 'select');
      return 'select';
    }
    let custom: T;
    if (this.props.parseInput) {
      let parsed: T | null | undefined;
      try {
        parsed = this.props.parseInput(text);
      } catch (error) {
        this.props.onParseError?.(text, error);
        return 'none';
      }
      if (parsed === null || parsed === undefined) {
        this.props.onParseError?.(text);
        return 'none';
      }
      custom = parsed;
    } else {
      custom = this.props.createCustomValue
        ? this.props.createCustomValue(text)
        : (text as unknown as T);
    }
    const existing = this.props.findOptionByValue?.(custom);
    if (existing !== undefined) {
      this.commitValue(existing, 'select');
      return 'select';
    }
    this.commitValue(custom, 'custom');
    return 'custom';
  }

  /** Same as {@link commitText}: commits the typed text (the programmatic `commit()`). */
  commit(): CommitTextResult {
    return this.commitText();
  }

  /**
   * Clears the value and the text. Emits only for what actually changed and returns whether
   * anything did. Blocked while read-only or disabled.
   */
  clear(): boolean {
    if (!this.interactive) return false;
    const hadValue = this.value !== null;
    const hadText = this.inputValue !== '';
    if (hadValue) {
      this.commitValue(null, 'clear');
    } else if (hadText) {
      this.setText('', 'clear');
      this.props.onCleared?.({ hadValue: false });
    }
    return hadValue || hadText;
  }

  /**
   * Escape. Never changes the value while the listbox is open. With the listbox closed, a second
   * Escape follows `escapeBehavior`. Ignored during IME composition. When the result is
   * `closed`, `reverted` or `cleared` the host should stop propagation (for example to a dialog).
   */
  escape(listboxOpen: boolean): EscapeResult {
    if (this.composing) return 'ignored';
    if (listboxOpen) return 'closed';
    switch (this.props.escapeBehavior ?? 'close-only') {
      case 'revert':
        if (!this.interactive || !this.hasUncommittedText) return 'none';
        this.revert();
        return 'reverted';
      case 'clear':
        return this.clear() ? 'cleared' : 'none';
      default:
        return 'none';
    }
  }

  /** The committed value as the host sees it (the empty value when none). */
  getValue(): T | EmptyValue {
    return this.outputValue;
  }

  /**
   * Programmatic value change; allowed while read-only or disabled and never vetoed. Emits
   * `valueChange` with reason `api` unless `emitEvent` is `false`. In controlled mode the host
   * owns the value: this only emits the event and does not change state.
   */
  setValue(value: T | EmptyValue, options: ValueSetOptions = {}): void {
    const emit = options.emitEvent !== false;
    const next = this.normalize(value);
    if (this.valueControlled) {
      if (emit) this.emitValue(next, 'api');
      else
        this.warn(
          'set-value-controlled',
          'setValue() with emitEvent=false has no effect in controlled mode; update the value prop instead.',
        );
      return;
    }
    const current = this.value;
    const differs =
      next === null || current === null
        ? next !== current
        : !this.same(next, current);
    if (emit && differs) this.emitValue(next, 'api');
    this.ownValue = next;
    if (!this.textControlled) {
      const label = this.labelOf(next);
      if (emit) this.setText(label, 'api');
      else this.ownText = label;
    }
    this.notify();
  }

  /**
   * Programmatic text change. Emits `inputValueChange` with reason `api` unless `emitEvent` is
   * `false`. Does not run auto-commit.
   */
  setInputValue(text: string, options: ValueSetOptions = {}): void {
    if (options.emitEvent !== false) {
      this.setText(text, 'api');
    } else if (!this.textControlled) {
      this.ownText = text;
      this.notify();
    }
  }

  /**
   * Form reset: restores `defaultValue` (or the empty value), discards pending text and clears
   * the validation state. In controlled mode the host receives `valueChange` with reason
   * `reset`. A vetoable commit in flight is cancelled.
   */
  reset(): void {
    this.cancelPending();
    const target = this.defaultValueState;
    const current = this.value;
    const differs =
      target === null || current === null
        ? target !== current
        : !this.same(target, current);
    if (differs) this.emitValue(target, 'reset');
    this.setText(this.labelOf(this.value), 'reset');
    this.validated = false;
    this.baseline = target;
    this.touchedFlag = false;
    this.notify();
  }

  /** The string submitted for the committed value: `''` when empty. */
  get formValue(): string {
    const value = this.value;
    if (value === null) return '';
    const serialize = this.props.serializeValue;
    if (!serialize) {
      if (typeof value === 'object' || typeof value === 'function') {
        this.warn(
          'serialize-object',
          'Object values need serializeValue; the option label was submitted instead.',
        );
        return this.labelOf(value);
      }
      return String(value);
    }
    const serialized: unknown = serialize(value);
    if (typeof serialized === 'string') return serialized;
    this.warn(
      'serialize-type',
      'serializeValue returned a non-string value; coerced with String().',
    );
    if (serialized === null || serialized === undefined) return '';
    // eslint-disable-next-line @typescript-eslint/no-base-to-string
    return String(serialized);
  }

  /**
   * The entries this control contributes to `FormData`: `[name, formValue]`. Nothing when it has
   * no name or is disabled; read-only controls are submitted.
   */
  formEntries(): [string, string][] {
    const { name, disabled } = this.props;
    if (!name || disabled) return [];
    return [[name, this.formValue]];
  }

  /**
   * The value differs from the baseline (the initial value, the default after a reset, or the
   * value at the last `markAsPristine()`), judged with `compareWith`. Typing alone never sets it.
   */
  get dirty(): boolean {
    const value = this.value;
    const base = this.baseline;
    if (value === null || base === null) return value !== base;
    return !this.same(value, base);
  }

  /** Focus has left the control at least once. */
  get touched(): boolean {
    return this.touchedFlag;
  }

  get state(): ModelState {
    return { dirty: this.dirty, touched: this.touched };
  }

  /** Makes the current value the new baseline. */
  markAsPristine(): void {
    this.baseline = this.value;
    this.notify();
  }

  markAsUntouched(): void {
    this.touchedFlag = false;
    this.notify();
  }

  /** The state a browser stores for form restoration: the serialized value. */
  get formState(): string {
    return this.formValue;
  }

  /**
   * Restores a serialized value (back navigation, `formStateRestoreCallback`). Emits one
   * `valueChange` with reason `restore` when the value differs, and treats the restored value as
   * the baseline so restoration never makes the control dirty. A throwing `deserializeValue`
   * is ignored with a warning. A key that is missing from the options is still restored;
   * pair with `ValueResolver` to show its label.
   */
  restore(serialized: string): void {
    let next: T | null;
    try {
      next = this.props.deserializeValue
        ? this.normalize(this.props.deserializeValue(serialized))
        : this.normalize(serialized as unknown as T);
    } catch {
      this.warn(
        'deserialize-throw',
        'deserializeValue threw an error; the restored state was ignored.',
      );
      return;
    }
    const current = this.value;
    const differs =
      next === null || current === null
        ? next !== current
        : !this.same(next, current);
    if (differs) this.emitValue(next, 'restore');
    if (!this.valueControlled) this.ownValue = next;
    if (!this.textControlled) this.ownText = this.labelOf(this.value);
    this.baseline = next;
    this.notify();
  }

  /**
   * Browser autofill text. It is ordinary typing: it never commits a value by itself, so strict
   * mode cannot be bypassed. Only an exact unique match with `commitOnExactMatch` selects an
   * existing option.
   */
  autofill(text: string): void {
    this.input(text);
  }

  /** True when the option equals the committed value according to `compareWith`. */
  isSelected(option: T): boolean {
    const value = this.value;
    return value !== null && this.same(option, value);
  }

  /** The user can edit, commit and clear. False while read-only or disabled. */
  get interactive(): boolean {
    return !this.props.readOnly && !this.props.disabled;
  }

  /** The clear button is visible: `clearable`, interactive and something to clear. */
  get showClearButton(): boolean {
    return (
      this.props.clearable === true &&
      this.interactive &&
      (this.value !== null || this.inputValue !== '')
    );
  }

  /** Read-only and disabled controls are barred from constraint validation, as in HTML. */
  get willValidate(): boolean {
    return !this.props.readOnly && !this.props.disabled;
  }

  /** `required` is judged on the committed value only. Uncommitted text never counts. */
  get validity(): ModelValidity {
    const valueMissing =
      this.willValidate && this.props.required === true && this.value === null;
    const customError = this.willValidate && this.customMessage !== '';
    return { valueMissing, customError, valid: !valueMissing && !customError };
  }

  get validationMessage(): string {
    const { valueMissing, customError } = this.validity;
    if (customError) return this.customMessage;
    return valueMissing
      ? (this.props.valueMissingMessage ??
          'Please select an item from the list.')
      : '';
  }

  /** `aria-invalid` state: set after the first failed validation, then tracks validity. */
  get invalid(): boolean {
    return this.validated && !this.validity.valid;
  }

  setCustomValidity(message: string): void {
    this.customMessage = message;
    this.notify();
  }

  /** Returns validity and fires `onInvalid` when invalid. The first failure turns `invalid` on. */
  checkValidity(): boolean {
    const { valid } = this.validity;
    if (!valid) {
      this.validated = true;
      this.notify();
      this.props.onInvalid?.();
    }
    return valid;
  }

  /**
   * Applies {@link BlurBehavior} to uncommitted text. Window blur and clicks on options never
   * apply it, and nothing happens when the text already matches the committed label.
   */
  blur(source: BlurSource = 'focus-leave'): void {
    if (source !== 'focus-leave') return;
    this.markTouched();
    if (this.composing || !this.hasUncommittedText) return;
    switch (this.props.blurBehavior ?? 'revert') {
      case 'keep':
        return;
      case 'clear':
        this.clear();
        return;
      case 'commit':
        if (!this.props.allowCustomValue) {
          this.warn(
            'blur-commit',
            "blurBehavior 'commit' requires allowCustomValue; reverting instead.",
          );
          this.revert();
        } else if (this.commitText() === 'none') {
          this.revert();
        }
        return;
      default:
        this.revert();
    }
  }

  private revert(): void {
    this.setText(this.labelOf(this.value), 'revert');
  }

  private commitValue(
    next: T | null,
    reason: ValueChangeReason,
    option?: T,
  ): void {
    this.cancelPending();
    const current = this.value;
    const changes =
      next === null || current === null
        ? next !== current
        : !this.same(next, current);
    if (!changes) {
      this.finishCommit(next);
      return;
    }
    const gate = this.props.beforeValueChange;
    if (!gate) {
      this.applyCommit(next, reason, option);
      return;
    }
    const token = ++this.commitToken;
    let canceled = false;
    let result: unknown;
    try {
      result = gate({
        value: next === null ? this.emptyOutput() : next,
        previousValue: this.outputValue,
        reason,
        preventDefault: () => {
          canceled = true;
        },
      });
    } catch {
      this.warn(
        'veto-throw',
        'beforeValueChange threw an error; the change was cancelled.',
      );
      this.revert();
      return;
    }
    const decide = (vetoed: boolean): void => {
      if (token !== this.commitToken) return;
      if (vetoed || canceled) this.revert();
      else this.applyCommit(next, reason, option);
    };
    if (isPromiseLike(result)) {
      this.pendingTimer = setTimeout(() => {
        this.warn(
          'veto-timeout',
          'beforeValueChange did not settle in time; the change was cancelled.',
        );
        decide(true);
      }, this.props.vetoTimeoutMs ?? 3000);
      result.then(
        (resolved) => {
          clearTimeout(this.pendingTimer);
          decide(resolved === false);
        },
        () => {
          clearTimeout(this.pendingTimer);
          this.warn(
            'veto-reject',
            'beforeValueChange rejected; the change was cancelled.',
          );
          decide(true);
        },
      );
    } else {
      decide(result === false);
    }
  }

  private applyCommit(
    next: T | null,
    reason: ValueChangeReason,
    option?: T,
  ): void {
    this.emitValue(
      next,
      reason,
      reason === 'select' || reason === 'exactMatch'
        ? (option ?? next ?? undefined)
        : undefined,
    );
    this.finishCommit(next);
    if (reason === 'clear') this.props.onCleared?.({ hadValue: true });
  }

  /** In controlled mode the parent may have applied, or ignored, the change by now. */
  private finishCommit(next: T | null): void {
    const value = this.value;
    const applied =
      next === null ? value === null : value !== null && this.same(next, value);
    const reason = applied ? (next === null ? 'clear' : 'commit') : 'revert';
    this.setText(this.labelOf(value), reason);
  }

  private cancelPending(): void {
    this.commitToken++;
    clearTimeout(this.pendingTimer);
  }

  private emitValue(
    value: T | null,
    reason: ValueChangeReason,
    option?: T,
  ): void {
    const previousValue = this.outputValue;
    if (!this.valueControlled) this.ownValue = value;
    this.notify();
    const detail: ValueChangeDetail<T> = { reason, previousValue };
    if (option !== undefined) detail.option = option;
    this.props.onValueChange?.(
      value === null ? this.emptyOutput() : value,
      detail,
    );
  }

  private typed(text: string): void {
    this.setText(text, 'input');
    this.autoCommit(text);
  }

  /** Commits when the text exactly matches exactly one option (NFC-normalized). */
  private autoCommit(raw: string): void {
    const { commitOnExactMatch, findOptionsByLabel } = this.props;
    if (!commitOnExactMatch || !findOptionsByLabel) return;
    const text = raw.normalize('NFC');
    if (text.trim() === '') return;
    const matches = findOptionsByLabel(
      text,
      this.props.matchCaseSensitive === true,
    );
    const match = matches.length === 1 ? matches[0] : undefined;
    if (match === undefined) return;
    const current = this.value;
    if (current !== null && this.same(match, current)) return;
    this.commitValue(match, 'exactMatch', match);
  }

  /**
   * A controlled or uncontrolled mode is fixed at construction. Trying to switch it warns once
   * per instance and the offending prop is ignored.
   */
  private lockModes(next: ValueModelProps<T>): ValueModelProps<T> {
    const switchedValue =
      'value' in next && (next.value !== undefined) !== this.valueControlled;
    const switchedText =
      'inputValue' in next &&
      (next.inputValue !== undefined) !== this.textControlled;
    if (!switchedValue && !switchedText) return next;
    this.warn(
      'mode-switch',
      'A value or inputValue prop switched between controlled and uncontrolled; the initial mode is kept and the change ignored.',
    );
    const copy = { ...next };
    if (switchedValue) delete copy.value;
    if (switchedText) delete copy.inputValue;
    return copy;
  }

  private setText(text: string, reason: InputChangeReason): void {
    if (text === this.inputValue) return;
    if (!this.textControlled) this.ownText = text;
    this.notify();
    this.props.onInputValueChange?.(text, { reason });
  }

  private same(option: T, value: T): boolean {
    const compare = this.props.compareWith;
    if (!compare) return Object.is(option, value);
    try {
      return compare(option, value);
    } catch {
      this.warn(
        'compare-throw',
        'compareWith threw an error; the values were treated as different.',
      );
      return false;
    }
  }

  private normalize(value: T | EmptyValue): T | null {
    return value === null || value === undefined || value === '' ? null : value;
  }

  private emptyOutput(): EmptyValue {
    return 'emptyValue' in this.props ? this.props.emptyValue : null;
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
    this.emitState();
  }

  private markTouched(): void {
    if (this.touchedFlag) return;
    this.touchedFlag = true;
    this.notify();
  }

  private emitState(): void {
    const state = this.state;
    if (
      state.dirty === this.lastState.dirty &&
      state.touched === this.lastState.touched
    )
      return;
    this.lastState = state;
    this.props.onStateChange?.(state);
  }

  private warn(key: string, message: string): void {
    if (!isDevelopment() || this.warned.has(key)) return;
    this.warned.add(key);
    (this.props.onWarn ?? ((m: string) => console.warn(`[warui] ${m}`)))(
      message,
    );
  }
}
