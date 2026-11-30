/** Why the committed value changed. */
export type ValueChangeReason = 'select' | 'custom' | 'clear';

/** Why the input text changed. */
export type InputChangeReason =
  'input' | 'commit' | 'clear' | 'reset' | 'revert';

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

export interface ValueChangeDetail {
  reason: ValueChangeReason;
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
  onValueChange?: (value: T | EmptyValue, detail: ValueChangeDetail) => void;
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
  private warned = new Set<string>();
  private readonly listeners = new Set<Listener>();

  constructor(options: ValueModelOptions<T> = {}) {
    const { defaultValue, defaultInputValue, ...props } = options;
    this.props = props;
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
  }

  /** The committed value, or `null` when empty. */
  get value(): T | null {
    return this.props.value !== undefined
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
    return this.props.inputValue !== undefined
      ? this.props.inputValue
      : this.ownText;
  }

  get isValueControlled(): boolean {
    return this.props.value !== undefined;
  }

  get isInputValueControlled(): boolean {
    return this.props.inputValue !== undefined;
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
    const wasControlled = this.isValueControlled;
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
      this.props.inputValue === undefined &&
      (valueChanged || (labelChanged && !wasUncommitted))
    ) {
      this.ownText = this.labelOf(value);
    }
    // Leaving controlled mode keeps the last controlled value as the uncontrolled one.
    if (wasControlled && !this.isValueControlled) this.ownValue = previousValue;
    this.notify();
  }

  /** User typing. Emits `inputValueChange` with reason `input`; never emits `valueChange`. */
  input(text: string): void {
    if (this.composing || !this.interactive) return;
    this.setText(text, 'input');
  }

  /** Starts IME composition. Text events are withheld until {@link compositionEnd}. */
  compositionStart(): void {
    this.composing = true;
  }

  /** Ends IME composition with the final text and emits a single `input` event. */
  compositionEnd(text: string): void {
    this.composing = false;
    if (!this.interactive) return;
    this.setText(text, 'input');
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
    const custom = this.props.createCustomValue
      ? this.props.createCustomValue(text)
      : (text as unknown as T);
    this.commitValue(custom, 'custom');
    return 'custom';
  }

  /**
   * Clears the value and the text. Emits only for what actually changed and returns whether
   * anything did. Blocked while read-only or disabled.
   */
  clear(): boolean {
    if (!this.interactive) return false;
    const hadValue = this.value !== null;
    const hadText = this.inputValue !== '';
    if (hadValue) this.emitValue(null, 'clear');
    // A controlled parent may have ignored the clear; then the text reverts instead.
    if (this.value === null) this.setText('', 'clear');
    else this.setText(this.labelOf(this.value), 'revert');
    if (hadValue || hadText) this.props.onCleared?.({ hadValue });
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

  /**
   * Programmatic value change for uncontrolled models. Silent, and allowed while read-only or
   * disabled. In controlled mode the host owns the value, so this only warns.
   */
  setValue(value: T | EmptyValue): void {
    if (this.isValueControlled) {
      this.warn(
        'set-value-controlled',
        'setValue() has no effect in controlled mode; update the value prop instead.',
      );
      return;
    }
    this.ownValue = this.normalize(value);
    this.ownText = this.labelOf(this.ownValue);
    this.notify();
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
    if (source !== 'focus-leave' || this.composing || !this.hasUncommittedText)
      return;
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

  private commitValue(next: T, reason: ValueChangeReason): void {
    const current = this.value;
    if (current === null || !this.same(next, current)) {
      this.emitValue(next, reason);
    }
    // In controlled mode the parent may have applied, or ignored, the change by now.
    const applied = this.value !== null && this.same(next, this.value);
    this.setText(this.labelOf(this.value), applied ? 'commit' : 'revert');
  }

  private emitValue(value: T | null, reason: ValueChangeReason): void {
    if (!this.isValueControlled) this.ownValue = value;
    this.notify();
    this.props.onValueChange?.(value === null ? this.emptyOutput() : value, {
      reason,
    });
  }

  private setText(text: string, reason: InputChangeReason): void {
    if (text === this.inputValue) return;
    if (this.props.inputValue === undefined) this.ownText = text;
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
  }

  private warn(key: string, message: string): void {
    if (this.warned.has(key)) return;
    this.warned.add(key);
    (this.props.onWarn ?? ((m: string) => console.warn(`[warui] ${m}`)))(
      message,
    );
  }
}
