import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  DateTimeModel,
  formatWall,
  partsToWall,
  type DateTimeConfig,
  type DateTimeChangeSource,
  type ExternalUpdatePolicy,
  type InvalidReason,
  type IsoFormat,
  type IsoPrecision,
  type OverlapPolicy,
  type Precision,
  type ValueType,
  type WarDateAdapter,
  instantToWall,
  resolveZone,
} from '@warlockcode/warui-core';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

let nextId = 0;
export type DateTimeMode = 'date' | 'time' | 'datetime';
export type SubmitFormat = 'value' | 'iso' | 'date' | 'epoch';

const TEXT =
  /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/;
const TIME_TEXT = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/;

/**
 * Date and time picker. This area provides the value model: controlled and uncontrolled values,
 * value types, normalization, commit workflow, invalid state and form participation.
 * @tag war-date-time-picker
 * @attr {string} default-value - Initial value of an uncontrolled picker (a string).
 * @attr {string} value-type - Value type: auto, date, iso, epoch, plain-date, plain-time or adapter.
 * @attr {string} emit-as - Emitted type: mirror (default) or any value type.
 * @attr {string} mode - date, time or datetime.
 * @attr {boolean} plain-values - Emit zone-free plain values for the mode.
 * @attr {string} iso-format - ISO output: utc, local, offset or date.
 * @attr {string} iso-precision - ISO output precision: minute, second or millisecond.
 * @attr {string} epoch-unit - Epoch unit: ms or s.
 * @attr {string} time-zone - IANA zone, UTC or local.
 * @attr {string} overlap - Repeated wall time policy: earlier or later.
 * @attr {string} precision - Finest unit kept: day, minute, second or millisecond.
 * @attr {string} precision-mode - truncate or round.
 * @attr {number} minute-step - Minute step used by precision normalization.
 * @attr {string} min - Minimum value (a string in the value type).
 * @attr {string} max - Maximum value (a string in the value type).
 * @attr {string} out-of-range - clamp or reject.
 * @attr {string} commit-on - input (every parseable value commits) or explicit.
 * @attr {boolean} normalize-on-receive - Emit one change when a received value is normalized.
 * @attr {string} default-time - Time applied when a date is picked without a prior time.
 * @attr {boolean} preserve-time-on-date-change - Keep the time when the date changes (default true).
 * @attr {string} equality-granularity - Granularity used to suppress equal emissions.
 * @attr {string} external-update-policy - overwrite, defer or ignore while editing.
 * @attr {string} submit-format - Form value: value, iso, date or epoch.
 * @attr {string} empty-submit - omit or empty: what an empty value submits.
 * @attr {string} name - Form field name.
 * @attr {boolean} disabled - Disable the control.
 * @attr {boolean} readonly - Show the value but block edits.
 * @attr {boolean} required - A value is required.
 * @attr {boolean} clearable - Show a clear button.
 * @attr {string} label - Accessible name.
 * @attr {string} placeholder - Placeholder text.
 * @attr {boolean} dev-warnings - Log development warnings (default true).
 * @fires {CustomEvent<{value: unknown, previousValue: unknown, source: string}>} war-value-input - A parseable intermediate value.
 * @fires {CustomEvent<{value: unknown, previousValue: unknown, source: string}>} war-value-change - A committed value that differs from the last one.
 * @fires {CustomEvent<{text: string, reason: string}>} war-invalid - The text cannot become a value.
 * @fires {CustomEvent<{attempted: unknown, bound: string, limit: unknown, policy: string}>} war-range-violation - A value broke min or max.
 * @fires {CustomEvent<{type: string}>} war-value-type-resolved - Auto type detection resolved.
 * @fires {CustomEvent<{pendingText: string, pendingValue: unknown, incoming: unknown, policy: string}>} war-external-update-conflict - The host set a value while the user was editing.
 * @fires {CustomEvent<void>} war-reset-request - A form reset asked a controlled picker to reset.
 * @csspart base - Wrapper of the input and the clear button.
 * @csspart input - The text input.
 * @csspart clear - The clear button.
 */
export class WarDateTimePicker extends WarElement {
  static readonly formAssociated = true;
  static override properties = {
    value: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    valueType: { attribute: 'value-type', reflect: true },
    emitAs: { attribute: 'emit-as' },
    mode: { reflect: true },
    plainValues: { type: Boolean, attribute: 'plain-values' },
    isoFormat: { attribute: 'iso-format' },
    isoPrecision: { attribute: 'iso-precision' },
    epochUnit: { attribute: 'epoch-unit' },
    timeZone: { attribute: 'time-zone' },
    overlap: {},
    precision: {},
    precisionMode: { attribute: 'precision-mode' },
    minuteStep: { type: Number, attribute: 'minute-step' },
    min: {},
    max: {},
    outOfRange: { attribute: 'out-of-range' },
    commitOn: { attribute: 'commit-on' },
    normalizeOnReceive: { type: Boolean, attribute: 'normalize-on-receive' },
    adapter: { attribute: false },
    parseValue: { attribute: false },
    serializeValue: { attribute: false },
    referenceDate: { attribute: false },
    defaultTime: { attribute: 'default-time' },
    preserveTimeOnDateChange: {
      type: Boolean,
      attribute: 'preserve-time-on-date-change',
    },
    isEqual: { attribute: false },
    equalityGranularity: { attribute: 'equality-granularity' },
    externalUpdatePolicy: { attribute: 'external-update-policy' },
    emptyValue: { attribute: false },
    submitFormat: { attribute: 'submit-format' },
    emptySubmit: { attribute: 'empty-submit' },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    clearable: { type: Boolean },
    label: {},
    placeholder: {},
    devWarnings: { type: Boolean, attribute: 'dev-warnings' },
    now: { attribute: false },
    tick: { state: true },
    editing: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding: 0 var(--war-control-padding-inline);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
      }
      :host([disabled]) [part='base'] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
      }
      [part='base'][data-invalid] {
        border-color: var(--war-color-danger);
      }
      [part='input'] {
        flex: 1;
        min-inline-size: 8rem;
        border: 0;
        outline: none;
        background: transparent;
        color: inherit;
        font: inherit;
      }
      [part='clear'] {
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
    `,
  ];

  declare value: unknown;
  declare defaultValue: unknown;
  declare valueType: ValueType | 'auto';
  declare emitAs: ValueType | 'mirror' | undefined;
  declare mode: DateTimeMode;
  declare plainValues: boolean;
  declare isoFormat: IsoFormat | undefined;
  declare isoPrecision: IsoPrecision | undefined;
  declare epochUnit: 'ms' | 's' | undefined;
  declare timeZone: string | undefined;
  declare overlap: OverlapPolicy | undefined;
  declare precision: Precision | undefined;
  declare precisionMode: 'truncate' | 'round' | undefined;
  declare minuteStep: number | undefined;
  declare min: unknown;
  declare max: unknown;
  declare outOfRange: 'clamp' | 'reject' | undefined;
  declare commitOn: 'input' | 'explicit' | undefined;
  declare normalizeOnReceive: boolean;
  declare adapter: WarDateAdapter | string | undefined;
  declare parseValue: ((raw: unknown) => unknown) | undefined;
  declare serializeValue: ((value: unknown) => unknown) | undefined;
  declare referenceDate: Date | number | undefined;
  declare defaultTime: string | undefined;
  declare preserveTimeOnDateChange: boolean;
  declare isEqual: ((a: unknown, b: unknown) => boolean) | undefined;
  declare equalityGranularity: Precision | undefined;
  declare externalUpdatePolicy: ExternalUpdatePolicy | undefined;
  declare emptyValue: unknown;
  declare submitFormat: SubmitFormat;
  declare emptySubmit: 'omit' | 'empty';
  declare name: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare required: boolean;
  declare clearable: boolean;
  declare label: string;
  declare placeholder: string;
  declare devWarnings: boolean;
  declare now: (() => number) | undefined;
  declare private tick: number;
  declare private editing: string | undefined;

  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private readonly uid = `war-date-time-picker-${++nextId}`;
  private model: DateTimeModel | undefined;

  constructor() {
    super();
    this.value = undefined;
    this.defaultValue = undefined;
    this.valueType = 'auto';
    this.mode = 'datetime';
    this.plainValues = false;
    this.normalizeOnReceive = false;
    this.preserveTimeOnDateChange = true;
    this.submitFormat = 'value';
    this.emptySubmit = 'omit';
    this.name = '';
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.clearable = false;
    this.label = '';
    this.placeholder = '';
    this.devWarnings = true;
    this.tick = 0;
  }

  // ---- imperative API ---------------------------------------------------------------------

  private api(method: string): DateTimeModel {
    if (!this.model)
      throw new Error(
        `war-date-time-picker: ${method}() was called before the element was mounted. Wait for the element to connect and update first.`,
      );
    return this.model;
  }

  /** The committed value in the emitted type (never uncommitted text). */
  getValue(): unknown {
    return this.api('getValue').getValue();
  }

  getInputText(): string {
    return this.api('getInputText').inputText;
  }

  setValue(
    value: unknown,
    options: { silent?: boolean; commit?: boolean } = {},
  ): boolean {
    const changed = this.api('setValue').setValue(value, options);
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  /**
   * Enters partial wall-clock parts as typing would. Missing parts come from the current value,
   * or from `referenceDate` (or now) while the picker is empty.
   */
  enterParts(parts: {
    year?: number;
    month?: number;
    day?: number;
    hour?: number;
    minute?: number;
    second?: number;
    millisecond?: number;
  }): boolean {
    const model = this.api('enterParts');
    const ms = model.completeParts(parts);
    if (ms === undefined) return false;
    const changed = model.input(ms, { source: 'typing' });
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  /** Picks a calendar date as if the user chose it, applying `defaultTime` or the current time. */
  selectDate(date: { year: number; month: number; day: number }): boolean {
    const changed = this.api('selectDate').selectDate(date, 'selection');
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  clear(options: { silent?: boolean } = {}): boolean {
    const changed = this.api('clear').clear(options);
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  commit(): boolean {
    const changed = this.api('commit').commit();
    this.editing = undefined;
    this.refresh();
    return changed;
  }

  /** The resolved value type, once `auto` detection has seen a value. */
  get resolvedValueType(): ValueType | undefined {
    return this.model?.resolvedValueType;
  }

  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }

  override focus(options?: FocusOptions): void {
    this.input?.focus(options);
  }

  formResetCallback(): void {
    this.model?.reset();
    this.editing = undefined;
    this.refresh();
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabled = disabled || this.disabled;
  }

  // ---- internals --------------------------------------------------------------------------

  private get input(): HTMLInputElement | null {
    return this.renderRoot.querySelector<HTMLInputElement>('[part=input]');
  }

  private get locked(): boolean {
    return this.disabled || this.readonly;
  }

  private refresh(): void {
    this.tick++;
    this.syncForm();
  }

  private config(): DateTimeConfig {
    const plain = this.plainValues;
    const valueType: ValueType | 'auto' =
      plain && this.mode === 'date'
        ? 'plain-date'
        : plain && this.mode === 'time'
          ? 'plain-time'
          : this.valueType;
    const floating = plain && this.mode === 'datetime';
    const precision: Precision | undefined =
      this.precision ?? (this.mode === 'date' ? 'day' : undefined);
    const base: DateTimeConfig = {
      defaultValue: this.defaultValue,
      valueType: floating && valueType === 'auto' ? 'iso' : valueType,
      isoFormat: floating ? 'local' : this.isoFormat,
      timeZone: floating ? 'UTC' : this.timeZone,
      required: this.required,
      normalizeOnReceive: this.normalizeOnReceive,
      preserveTimeOnDateChange: this.preserveTimeOnDateChange,
      devWarnings: this.devWarnings,
      id: this.id || this.uid,
    };
    const optional: Partial<DateTimeConfig> = {
      emitAs: this.emitAs,
      isoPrecision: this.isoPrecision,
      epochUnit: this.epochUnit,
      overlap: this.overlap,
      precision,
      precisionMode: this.precisionMode,
      minuteStep: this.minuteStep,
      min: this.min,
      max: this.max,
      outOfRange: this.outOfRange,
      commitOn: this.commitOn,
      adapter: this.adapter,
      parseValue: this.parseValue,
      serializeValue: this.serializeValue,
      referenceDate: this.referenceDate,
      defaultTime: this.defaultTime,
      isEqual: this.isEqual,
      equalityGranularity: this.equalityGranularity,
      externalUpdatePolicy: this.externalUpdatePolicy,
      emptyValue: this.emptyValue,
      now: this.now,
    };
    for (const [key, value] of Object.entries(optional))
      if (value !== undefined) (base as Record<string, unknown>)[key] = value;
    return base;
  }

  private createModel(): DateTimeModel {
    const config = this.config();
    if (this.value !== undefined) config.value = this.value;
    return new DateTimeModel(config, {
      onValueInput: (d) => this.emit('value-input', d),
      onValueChange: (d) => this.emit('value-change', d),
      onInvalid: (d) => this.emit('invalid', d),
      onRangeViolation: (d) => this.emit('range-violation', d),
      onValueTypeResolved: (type) => this.emit('value-type-resolved', { type }),
      onExternalUpdateConflict: (d) => this.emit('external-update-conflict', d),
      onResetRequest: () => this.emit('reset-request', undefined),
      onWarn: (message, level) => {
        if (level === 'error') console.error(message);
        else console.warn(message);
      },
    });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.model) {
      this.model = this.createModel();
      return;
    }
    const patch = this.config();
    delete patch.defaultValue;
    if (changed.has('value')) patch.value = this.value;
    this.model.update(patch);
  }

  protected override updated(): void {
    this.syncForm();
  }

  private format(ms: number | null): string {
    const model = this.model;
    if (ms === null || !model) return '';
    const wall = model.plain
      ? ms
      : instantToWall(ms, resolveZone(this.timeZone));
    const fine =
      this.precision === 'millisecond'
        ? 'millisecond'
        : this.precision === 'second'
          ? 'second'
          : 'minute';
    if (this.mode === 'date') return formatWall(wall, 'date');
    if (this.mode === 'time') return formatWall(wall, fine).slice(11);
    return formatWall(wall, fine, ' ');
  }

  private syncForm(): void {
    const internals = this.internals;
    const model = this.model;
    if (!internals || !model) return;
    const empty = model.isEmpty;
    if (
      this.disabled ||
      this.name === '' ||
      (empty && this.emptySubmit === 'omit')
    )
      internals.setFormValue(null);
    else if (empty) internals.setFormValue('');
    else {
      const ms = model.ms ?? 0;
      const value = model.value;
      const text =
        this.submitFormat === 'epoch'
          ? String(ms)
          : this.submitFormat === 'date'
            ? formatWall(
                model.plain
                  ? ms
                  : instantToWall(ms, resolveZone(this.timeZone)),
                'date',
              )
            : this.submitFormat === 'iso'
              ? new Date(ms).toISOString()
              : value instanceof Date
                ? value.toISOString()
                : String(value);
      internals.setFormValue(text);
    }
    const v = model.validity;
    if (v.valid) internals.setValidity({});
    else
      internals.setValidity(
        {
          valueMissing: v.valueMissing,
          badInput: v.badInput,
          rangeUnderflow: v.rangeUnderflow,
          rangeOverflow: v.rangeOverflow,
        },
        v.valueMissing
          ? 'Please fill in this field.'
          : v.badInput
            ? 'Enter a valid date.'
            : 'The value is out of range.',
        this.input ?? undefined,
      );
  }

  private parseText(
    text: string,
  ): { ms: number } | { reason: InvalidReason } | 'empty' {
    const model = this.api('input');
    if (text.trim() === '') return 'empty';
    const time = this.mode === 'time' ? TIME_TEXT.exec(text.trim()) : undefined;
    const full = this.mode === 'time' ? undefined : TEXT.exec(text.trim());
    if (this.mode === 'time' ? !time : !full) return { reason: 'unparseable' };
    if (this.mode === 'date' && full?.[4] !== undefined)
      return { reason: 'unparseable' };
    if (this.mode === 'datetime' && full?.[4] === undefined)
      return { reason: 'unparseable' };
    const m = (time ?? full) as RegExpExecArray;
    const offset = this.mode === 'time' ? 0 : 3;
    const parts = {
      ...(this.mode === 'time'
        ? {}
        : { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) }),
      ...(this.mode === 'date'
        ? {}
        : {
            hour: Number(m[1 + offset]),
            minute: Number(m[2 + offset]),
            second: Number(m[3 + offset] ?? 0),
            millisecond: Number((m[4 + offset] ?? '0').padEnd(3, '0')),
          }),
    };
    if (this.mode === 'date') {
      const wall = partsToWall({ ...parts, hour: 0 });
      if (wall === undefined) return { reason: 'impossible-date' };
      return { ms: -1 };
    }
    const ms = model.completeParts(parts);
    return ms === undefined ? { reason: 'impossible-date' } : { ms };
  }

  private applyText(
    text: string,
    source: DateTimeChangeSource,
    final: boolean,
  ): void {
    const model = this.api('input');
    const parsed = this.parseText(text);
    if (parsed === 'empty') {
      if (final || model.ms !== null) model.input(null, { source, text });
    } else if ('reason' in parsed) {
      if (final) model.inputInvalid(text, parsed.reason);
    } else if (this.mode === 'date') {
      const m = TEXT.exec(text.trim()) as RegExpExecArray;
      model.selectDate(
        { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) },
        source,
      );
    } else model.input(parsed.ms, { source, text });
  }

  private readonly onInput = (event: Event): void => {
    if (this.locked || !this.model) return;
    const text = (event.target as HTMLInputElement).value;
    this.editing = text;
    this.applyText(text, 'typing', false);
    this.refresh();
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    const model = this.model;
    if (this.locked || !model) return;
    if (event.key === 'Enter') {
      const text = this.editing;
      if (text !== undefined) this.applyText(text, 'typing', true);
      model.commit();
      this.editing = undefined;
      this.refresh();
    } else if (event.key === 'Escape') {
      model.revert();
      this.editing = undefined;
      this.refresh();
    }
  };

  private readonly onBlur = (): void => {
    const model = this.model;
    if (this.locked || !model) return;
    const text = this.editing;
    if (text !== undefined) this.applyText(text, 'typing', true);
    model.commit();
    this.editing = undefined;
    this.refresh();
  };

  private readonly onClear = (): void => {
    this.clear();
    this.input?.focus();
  };

  override render() {
    const model = this.model;
    const text =
      this.editing ??
      model?.invalid?.text ??
      this.format(model?.displayMs ?? null);
    const invalid = model?.validity.badInput === true;
    return html`<div part="base" ?data-invalid=${invalid}>
      <input
        part="input"
        type="text"
        autocomplete="off"
        aria-label=${ifDefined(this.label || undefined)}
        aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
        aria-required=${ifDefined(this.required ? 'true' : undefined)}
        placeholder=${this.placeholder}
        .value=${text}
        ?disabled=${this.disabled}
        ?readonly=${this.readonly}
        @input=${this.onInput}
        @keydown=${this.onKeydown}
        @blur=${this.onBlur}
      />
      ${
        this.clearable && model && !model.isEmpty && !this.locked
          ? html`<button
              part="clear"
              type="button"
              aria-label="Clear"
              @click=${this.onClear}
            >
              ×
            </button>`
          : nothing
      }
    </div>`;
  }
}

defineWarElement('date-time-picker', WarDateTimePicker);
