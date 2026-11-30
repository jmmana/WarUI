/** Why the committed value changed. */
export type ValueChangeReason = 'select' | 'custom' | 'clear';

/** Why the input text changed. */
export type InputChangeReason = 'input' | 'commit' | 'clear' | 'reset' | 'revert';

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
  /** Controlled committed value. `undefined` means uncontrolled; `null` is a controlled empty value. */
  value?: T | null;
  /** Controlled input text. `undefined` means uncontrolled. */
  inputValue?: string;
  getOptionLabel?: (value: T) => string;
  allowCustomValue?: boolean;
  createCustomValue?: (text: string) => T;
  blurBehavior?: BlurBehavior;
  isEqual?: (a: T, b: T) => boolean;
  /** Resolves typed text to an existing option, used when free text exactly matches a label. */
  findOptionByLabel?: (text: string) => T | undefined;
  onValueChange?: (value: T | null, detail: ValueChangeDetail) => void;
  onInputValueChange?: (text: string, detail: InputChangeDetail) => void;
  /** Receives development warnings. Defaults to `console.warn`. */
  onWarn?: (message: string) => void;
}

/** Mount-time options: the props plus defaults that are read exactly once. */
export interface ValueModelOptions<T> extends ValueModelProps<T> {
  defaultValue?: T | null;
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
  private warned = new Set<string>();
  private readonly listeners = new Set<Listener>();

  constructor(options: ValueModelOptions<T> = {}) {
    const { defaultValue, defaultInputValue, ...props } = options;
    this.props = props;
    this.ownValue = props.value !== undefined ? props.value : (defaultValue ?? null);
    this.ownText =
      props.inputValue !== undefined
        ? props.inputValue
        : (defaultInputValue ?? this.labelOf(this.value));
  }

  /** The committed value, or `null` when empty. */
  get value(): T | null {
    return this.props.value !== undefined ? this.props.value : this.ownValue;
  }

  /** The text shown in the input. */
  get inputValue(): string {
    return this.props.inputValue !== undefined ? this.props.inputValue : this.ownText;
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
      this.warn('label-type', 'getOptionLabel returned a non-string value; coerced with String().');
      // The spec requires String() coercion for non-string labels.
      // eslint-disable-next-line @typescript-eslint/no-base-to-string
      return label === null || label === undefined ? '' : String(label);
    } catch {
      this.warn('label-throw', 'getOptionLabel threw an error; an empty label was used.');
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
    const labelChanged = 'getOptionLabel' in next && next.getOptionLabel !== this.props.getOptionLabel;
    this.props = { ...this.props, ...next };
    for (const key of Object.keys(next) as (keyof ValueModelProps<T>)[]) {
      if (next[key] === undefined && key !== 'value' && key !== 'inputValue') {
        delete this.props[key];
      }
    }
    const value = this.value;
    const valueChanged = !this.same(previousValue, value);
    if (this.props.inputValue === undefined && (valueChanged || (labelChanged && !wasUncommitted))) {
      this.ownText = this.labelOf(value);
    }
    // Leaving controlled mode keeps the last controlled value as the uncontrolled one.
    if (wasControlled && !this.isValueControlled) this.ownValue = previousValue;
    this.notify();
  }

  /** User typing. Emits `inputValueChange` with reason `input`; never emits `valueChange`. */
  input(text: string): void {
    if (this.composing) return;
    this.setText(text, 'input');
  }

  /** Starts IME composition. Text events are withheld until {@link compositionEnd}. */
  compositionStart(): void {
    this.composing = true;
  }

  /** Ends IME composition with the final text and emits a single `input` event. */
  compositionEnd(text: string): void {
    this.composing = false;
    this.setText(text, 'input');
  }

  /** Commits an option: one `valueChange` (if it differs) and the label as the input text. */
  select(option: T): void {
    this.commitValue(option, 'select');
  }

  /**
   * Enter with no highlighted option. In strict mode nothing happens. In free mode the text is
   * resolved to an exactly matching option or committed as a custom value. Empty and
   * whitespace-only text never commits.
   */
  commitText(): CommitTextResult {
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

  /** Clears the value and the text. Emits only for what actually changed. */
  clear(): void {
    if (this.value !== null) this.emitValue(null, 'clear');
    // A controlled parent may have ignored the clear; then the text reverts instead.
    if (this.value === null) this.setText('', 'clear');
    else this.setText(this.labelOf(this.value), 'revert');
  }

  /**
   * Applies {@link BlurBehavior} to uncommitted text. Window blur and clicks on options never
   * apply it, and nothing happens when the text already matches the committed label.
   */
  blur(source: BlurSource = 'focus-leave'): void {
    if (source !== 'focus-leave' || this.composing || !this.hasUncommittedText) return;
    switch (this.props.blurBehavior ?? 'revert') {
      case 'keep':
        return;
      case 'clear':
        this.clear();
        return;
      case 'commit':
        if (!this.props.allowCustomValue) {
          this.warn('blur-commit', "blurBehavior 'commit' requires allowCustomValue; reverting instead.");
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
    if (current === null || !this.same(current, next)) {
      this.emitValue(next, reason);
    }
    // In controlled mode the parent may have applied, or ignored, the change by now.
    const applied = this.value !== null && this.same(this.value, next);
    this.setText(this.labelOf(this.value), applied ? 'commit' : 'revert');
  }

  private emitValue(value: T | null, reason: ValueChangeReason): void {
    if (!this.isValueControlled) this.ownValue = value;
    this.notify();
    this.props.onValueChange?.(value, { reason });
  }

  private setText(text: string, reason: InputChangeReason): void {
    if (text === this.inputValue) return;
    if (this.props.inputValue === undefined) this.ownText = text;
    this.notify();
    this.props.onInputValueChange?.(text, { reason });
  }

  private same(a: T | null, b: T | null): boolean {
    if (a === null || b === null) return a === b;
    return this.props.isEqual ? this.props.isEqual(a, b) : Object.is(a, b);
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }

  private warn(key: string, message: string): void {
    if (this.warned.has(key)) return;
    this.warned.add(key);
    (this.props.onWarn ?? ((m: string) => console.warn(`[warui] ${m}`)))(message);
  }
}
