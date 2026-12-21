import { type ValueType, isPlain, type InvalidReason } from './codec.js';
import { type WallParts, wallParts } from './zone.js';

import type { DateTimeConfig, DateTimeCallbacks, InvalidDetail, DateTimeValidity, DateTimeChangeSource } from './model-types.js';

import { getDateTimeModelHost } from './date-time-model-host.js';
import { getConfigValue, checkConfigIssues, resolveDateAdapter } from './date-time-config.js';
import { parseModelValue, serializeModelValue, boundToLimits, normalizeModelMs } from './date-time-value-codec.js';
import { receiveExternalValue, applyInput, applyInvalidInput, commitDraft, revertDraft, clearValue, setModelValue, resetModel, updateModel } from './date-time-commit.js';
import { convertToWall, convertToInstant, wallOf, selectDateParts, completeDateParts } from './date-time-wall.js';

/**
 * Framework-free value model of the date-time picker: controlled and uncontrolled values,
 * value types, normalization, commit workflow and invalid-input state. Internally the value is
 * milliseconds: an instant for `date`, `iso`, `epoch` and `adapter`; a wall-clock time for the
 * plain types.
 */
export class DateTimeModel {
  private cfg: DateTimeConfig;
  private readonly callbacks: DateTimeCallbacks;
  private isControlled: boolean;
  private committedMs: number | null = null;
  private draft: { ms: number | null } | undefined;
  private invalidState: InvalidDetail | undefined;
  private resolved: ValueType | undefined;
  private text = '';
  private deferred: { raw: unknown } | undefined;
  private readonly warned = new Set<string>();
  private initialDefault: unknown;
  private lastInputKey: string | undefined;
  private lastRequest: number | null | undefined;

  constructor(config: DateTimeConfig = {}, callbacks: DateTimeCallbacks = {}) {
    this.cfg = { ...config };
    this.callbacks = callbacks;
    this.initialDefault = config.defaultValue;
    checkConfigIssues(getDateTimeModelHost(this));
    this.isControlled = config.value !== undefined;
    if (this.isControlled) receiveExternalValue(getDateTimeModelHost(this), config.value, true);
    else {
      const parsed = parseModelValue(getDateTimeModelHost(this), config.defaultValue);
      if (parsed.kind === 'ok') this.committedMs = normalizeModelMs(getDateTimeModelHost(this), parsed.ms).ms;
      else if (parsed.kind === 'invalid')
        this.invalidState = {
          text: String(config.defaultValue),
          reason: parsed.reason,
        };
    }
  }

  private boundsBroken = false;

  /** The type values are parsed as and kept in. `date` while an `auto` type is unresolved. */
  get valueType(): ValueType {
    const configured = getConfigValue(getDateTimeModelHost(this), 'valueType');
    return configured === 'auto' ? (this.resolved ?? 'date') : configured;
  }

  /** The type resolved by `auto` detection, or `undefined` until the first value. */
  get resolvedValueType(): ValueType | undefined {
    const configured = getConfigValue(getDateTimeModelHost(this), 'valueType');
    return configured === 'auto' ? this.resolved : configured;
  }

  /** The type of emitted values. */
  get emitType(): ValueType {
    const emitAs = this.cfg.emitAs;
    if (emitAs === undefined || emitAs === 'mirror') return this.valueType;
    if (emitAs === 'adapter' && !resolveDateAdapter(getDateTimeModelHost(this))) return 'date';
    return emitAs;
  }

  /** `true` when internal milliseconds are wall-clock time (plain values). */
  get plain(): boolean {
    return isPlain(this.valueType);
  }

  get controlled(): boolean {
    return this.isControlled;
  }

  // ---- state -------------------------------------------------------------------------------

  /** The committed value in the emitted type, or `emptyValue`. */
  get value(): unknown {
    return serializeModelValue(getDateTimeModelHost(this), this.committedMs);
  }

  getValue(): unknown {
    return this.value;
  }

  /** Committed internal milliseconds. */
  get ms(): number | null {
    return this.committedMs;
  }

  get isEmpty(): boolean {
    return this.committedMs === null;
  }

  /** The draft (uncommitted) value when one is pending, otherwise the committed one. */
  get displayMs(): number | null {
    return this.draft ? this.draft.ms : this.committedMs;
  }

  get hasPending(): boolean {
    return this.draft !== undefined || this.invalidState !== undefined;
  }

  get invalid(): InvalidDetail | undefined {
    return this.invalidState;
  }

  get inputText(): string {
    return this.invalidState?.text ?? this.text;
  }

  setInputText(text: string): void {
    this.text = text;
  }

  get validity(): DateTimeValidity {
    const ms = this.committedMs;
    const min = this.boundsBroken ? undefined : boundToLimits(getDateTimeModelHost(this), this.cfg.min);
    const max = this.boundsBroken ? undefined : boundToLimits(getDateTimeModelHost(this), this.cfg.max);
    const out = {
      valueMissing: getConfigValue(getDateTimeModelHost(this), 'required') && ms === null && !this.invalidState,
      badInput: this.invalidState !== undefined,
      rangeUnderflow: ms !== null && min !== undefined && ms < min,
      rangeOverflow: ms !== null && max !== undefined && ms > max,
    };
    return { ...out, valid: !Object.values(out).some(Boolean) };
  }

  // ---- user workflow -----------------------------------------------------------------------

  /** A parseable intermediate or final value from the UI (`null` clears). */
  input(
    ms: number | null,
    options: { source?: DateTimeChangeSource; text?: string } = {},
  ): boolean {
    return applyInput(getDateTimeModelHost(this), ms, options);
  }

  /** Text that cannot become a value. The raw text is kept until the next edit or value. */
  inputInvalid(text: string, reason: InvalidReason): void {
    return applyInvalidInput(getDateTimeModelHost(this), text, reason);
  }

  /** Commits the pending draft. Returns whether the committed value changed. */
  commit(source: DateTimeChangeSource = 'commit'): boolean {
    return commitDraft(getDateTimeModelHost(this), source);
  }

  /** Drops uncommitted edits and invalid text (Escape). Never emits `valueChange`. */
  revert(): void {
    return revertDraft(getDateTimeModelHost(this));
  }

  clear(options: { silent?: boolean } = {}): boolean {
    return clearValue(getDateTimeModelHost(this), options);
  }

  /** Imperative set. In controlled mode it only requests the change. */
  setValue(
    raw: unknown,
    options: { silent?: boolean; commit?: boolean } = {},
  ): boolean {
    return setModelValue(getDateTimeModelHost(this), raw, options);
  }

  /** Form reset: restores `defaultValue` (uncontrolled) or asks the host (controlled). */
  reset(): void {
    return resetModel(getDateTimeModelHost(this));
  }

  // ---- updates from the host ----------------------------------------------------------------

  update(patch: DateTimeConfig): void {
    return updateModel(getDateTimeModelHost(this), patch);
  }

  /** Wall-clock milliseconds of an internal value (the picker's own zone). */
  toWall(ms: number): number {
    return convertToWall(getDateTimeModelHost(this), ms);
  }

  /** Internal value of wall-clock milliseconds (applies the DST and overlap policies). */
  toInstant(wall: number): number {
    return convertToInstant(getDateTimeModelHost(this), wall);
  }

  /** The configured limits as internal values; undefined when absent or inconsistent. */
  get limits(): { min?: number; max?: number } {
    if (this.boundsBroken) return {};
    const min = boundToLimits(getDateTimeModelHost(this), this.cfg.min);
    const max = boundToLimits(getDateTimeModelHost(this), this.cfg.max);
    return {
      ...(min === undefined ? {} : { min }),
      ...(max === undefined ? {} : { max }),
    };
  }

  /** Wall-clock parts of the displayed value. */
  get parts(): WallParts | undefined {
    const ms = this.displayMs;
    return ms === null ? undefined : wallParts(wallOf(getDateTimeModelHost(this), ms));
  }

  /**
   * A date picked in the UI. The time comes from the current value when
   * `preserveTimeOnDateChange` is on, otherwise from `defaultTime`.
   */
  selectDate(
    date: Pick<WallParts, 'year' | 'month' | 'day'>,
    source: DateTimeChangeSource = 'selection',
  ): boolean {
    return selectDateParts(getDateTimeModelHost(this), date, source);
  }

  /** Completes a partial entry. Missing parts come from the current value, else `referenceDate`. */
  completeParts(partial: Partial<WallParts>): number | undefined {
    return completeDateParts(getDateTimeModelHost(this), partial);
  }
}
