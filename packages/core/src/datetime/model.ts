import {
  type WarDateAdapter,
  getDefaultAdapter,
  resolveAdapter,
} from './adapter.js';
import {
  type CodecOptions,
  type InvalidReason,
  type IsoFormat,
  type IsoPrecision,
  type Parsed,
  type Precision,
  type ValueType,
  convertKind,
  formatWall,
  inferType,
  isPlain,
  normalizePrecision,
  parseValue,
  serializeValue,
} from './codec.js';
import {
  type OverlapPolicy,
  instantToWall,
  isValidZone,
  partsToWall,
  resolveZone,
  wallParts,
  wallToInstant,
  type WallParts,
} from './zone.js';

/** Why a value changed. */
export type DateTimeChangeSource =
  | 'selection'
  | 'typing'
  | 'commit'
  | 'clear'
  | 'api'
  | 'normalization'
  | 'reset'
  | 'mode-change';

export interface ValueChange {
  /** The new value in the emitted type (or `emptyValue`). */
  value: unknown;
  previousValue: unknown;
  source: DateTimeChangeSource;
  /** With `dateOnly`: the new value as a `yyyy-MM-dd` calendar day. */
  date?: string | null;
}

export interface InvalidDetail {
  text: string;
  reason: InvalidReason;
}

export interface RangeViolation {
  attempted: unknown;
  bound: 'min' | 'max';
  limit: unknown;
  policy: 'clamp' | 'reject';
}

export interface ExternalConflict {
  pendingText: string;
  pendingValue: unknown;
  incoming: unknown;
  policy: ExternalUpdatePolicy;
}

export type ExternalUpdatePolicy = 'overwrite' | 'defer' | 'ignore';

export interface DateTimeConfig {
  value?: unknown;
  defaultValue?: unknown;
  valueType?: ValueType | 'auto';
  emitAs?: ValueType | 'mirror';
  isoFormat?: IsoFormat;
  isoPrecision?: IsoPrecision;
  epochUnit?: 'ms' | 's';
  timeZone?: string;
  overlap?: OverlapPolicy;
  precision?: Precision;
  precisionMode?: 'truncate' | 'round';
  minuteStep?: number;
  min?: unknown;
  max?: unknown;
  outOfRange?: 'clamp' | 'reject';
  required?: boolean;
  emptyValue?: unknown;
  commitOn?: 'input' | 'explicit';
  normalizeOnReceive?: boolean;
  adapter?: WarDateAdapter | string;
  parseValue?: (raw: unknown) => unknown;
  serializeValue?: (value: unknown) => unknown;
  /** Emit `{ start, end }` for the period of the stored value (coarse modes, `periodValue="range"`). */
  periodRange?: (ms: number) => { start: number; end: number } | undefined;
  referenceDate?: Date | number;
  defaultTime?: string;
  preserveTimeOnDateChange?: boolean;
  isEqual?: (a: unknown, b: unknown) => boolean;
  equalityGranularity?: Precision;
  externalUpdatePolicy?: ExternalUpdatePolicy;
  devWarnings?: boolean;
  /** Adds the calendar day (`date`) to change details. */
  dateOnly?: boolean;
  id?: string;
  now?: () => number;
}

export interface DateTimeCallbacks {
  onValueInput?: (change: ValueChange) => void;
  onValueChange?: (change: ValueChange) => void;
  onInvalid?: (detail: InvalidDetail) => void;
  onRangeViolation?: (violation: RangeViolation) => void;
  onValueTypeResolved?: (type: ValueType) => void;
  onExternalUpdateConflict?: (conflict: ExternalConflict) => void;
  onResetRequest?: () => void;
  onWarn?: (message: string, level: 'warn' | 'error') => void;
}

export interface DateTimeValidity {
  valueMissing: boolean;
  badInput: boolean;
  rangeUnderflow: boolean;
  rangeOverflow: boolean;
  valid: boolean;
}

type Defaults = {
  [
    K in
      | 'valueType'
      | 'isoFormat'
      | 'isoPrecision'
      | 'epochUnit'
      | 'overlap'
      | 'precision'
      | 'precisionMode'
      | 'minuteStep'
      | 'outOfRange'
      | 'required'
      | 'emptyValue'
      | 'commitOn'
      | 'normalizeOnReceive'
      | 'preserveTimeOnDateChange'
      | 'equalityGranularity'
      | 'externalUpdatePolicy'
      | 'devWarnings'
  ]-?: NonNullable<DateTimeConfig[K]> | null;
};

const DEFAULTS: Defaults = {
  valueType: 'auto',
  isoFormat: 'utc',
  isoPrecision: 'millisecond',
  epochUnit: 'ms',
  overlap: 'earlier',
  precision: 'millisecond',
  precisionMode: 'truncate',
  minuteStep: 1,
  outOfRange: 'clamp',
  required: false,
  emptyValue: null,
  commitOn: 'input',
  normalizeOnReceive: false,
  preserveTimeOnDateChange: true,
  equalityGranularity: 'millisecond',
  externalUpdatePolicy: 'overwrite',
  devWarnings: true,
};

function isProduction(): boolean {
  const env = (globalThis as { process?: { env?: Record<string, string> } })
    .process?.env;
  return env?.NODE_ENV === 'production';
}

const TIME = /^(\d{2}):(\d{2})(?::(\d{2}))?$/;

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
    this.checkConfig();
    this.isControlled = config.value !== undefined;
    if (this.isControlled) this.receive(config.value, true);
    else {
      const parsed = this.parse(config.defaultValue);
      if (parsed.kind === 'ok') this.committedMs = this.normalize(parsed.ms).ms;
      else if (parsed.kind === 'invalid')
        this.invalidState = {
          text: String(config.defaultValue),
          reason: parsed.reason,
        };
    }
  }

  // ---- configuration -------------------------------------------------------------------

  private get<K extends keyof Defaults>(
    key: K,
  ): NonNullable<DateTimeConfig[K]> {
    return (this.cfg[key] ?? DEFAULTS[key]) as NonNullable<DateTimeConfig[K]>;
  }

  private warn(
    key: string,
    message: string,
    level: 'warn' | 'error' = 'warn',
  ): void {
    if (!this.get('devWarnings') || isProduction() || this.warned.has(key))
      return;
    this.warned.add(key);
    const id = this.cfg.id ? `[${this.cfg.id}] ` : '';
    this.callbacks.onWarn?.(`${id}${message}`, level);
  }

  private checkConfig(): void {
    const min = this.bound(this.cfg.min);
    const max = this.bound(this.cfg.max);
    this.boundsBroken = min !== undefined && max !== undefined && min > max;
    if (this.boundsBroken)
      this.warn(
        'min-max',
        'min is greater than max: the range constraints are ignored. Fix: swap or remove one bound.',
        'error',
      );
    if (this.cfg.emitAs === 'adapter' && !this.adapter())
      this.warn(
        'emit-adapter',
        'emitAs="adapter" needs an adapter. Fix: pass `adapter` or call setDefaultAdapter().',
        'error',
      );
    if (this.cfg.timeZone && !isValidZone(resolveZone(this.cfg.timeZone)))
      this.warn('zone', `Unknown time zone "${this.cfg.timeZone}".`, 'error');
  }

  private boundsBroken = false;

  private adapter(): WarDateAdapter | undefined {
    const configured = this.cfg.adapter;
    return configured !== undefined
      ? resolveAdapter(configured)
      : getDefaultAdapter();
  }

  private zone(): string {
    const zone = resolveZone(this.cfg.timeZone);
    return isValidZone(zone) ? zone : resolveZone('local');
  }

  private codec(): CodecOptions {
    return {
      zone: this.zone(),
      overlap: this.get('overlap'),
      epochUnit: this.get('epochUnit'),
      isoFormat: this.get('isoFormat'),
      isoPrecision: this.get('isoPrecision'),
      adapter: this.adapter(),
    };
  }

  /** The type values are parsed as and kept in. `date` while an `auto` type is unresolved. */
  get valueType(): ValueType {
    const configured = this.get('valueType');
    return configured === 'auto' ? (this.resolved ?? 'date') : configured;
  }

  /** The type resolved by `auto` detection, or `undefined` until the first value. */
  get resolvedValueType(): ValueType | undefined {
    const configured = this.get('valueType');
    return configured === 'auto' ? this.resolved : configured;
  }

  /** The type of emitted values. */
  get emitType(): ValueType {
    const emitAs = this.cfg.emitAs;
    if (emitAs === undefined || emitAs === 'mirror') return this.valueType;
    if (emitAs === 'adapter' && !this.adapter()) return 'date';
    return emitAs;
  }

  /** `true` when internal milliseconds are wall-clock time (plain values). */
  get plain(): boolean {
    return isPlain(this.valueType);
  }

  get controlled(): boolean {
    return this.isControlled;
  }

  // ---- parse / serialize ------------------------------------------------------------------

  private parse(rawValue: unknown): Parsed {
    const raw =
      typeof rawValue === 'object' &&
      rawValue !== null &&
      !(rawValue instanceof Date) &&
      'start' in rawValue &&
      'end' in rawValue
        ? (rawValue as { start: unknown }).start
        : rawValue;
    let input = raw;
    let type = this.valueType;
    if (this.cfg.parseValue) {
      try {
        input = this.cfg.parseValue(raw);
      } catch {
        return { kind: 'invalid', reason: 'unparseable' };
      }
      type =
        input instanceof Date || input === null
          ? 'date'
          : this.adapter()
            ? 'adapter'
            : type;
    } else if (raw === '' && typeof raw === 'string')
      this.warn(
        'empty-string',
        'An empty string value is treated as empty. Fix: pass null.',
      );
    if (
      !this.cfg.parseValue &&
      this.get('valueType') === 'auto' &&
      this.resolved === undefined
    ) {
      const inferred = inferType(raw);
      if (inferred) {
        const attempt = parseValue(raw, inferred, this.codec());
        if (attempt.kind === 'ok') {
          this.resolved = inferred;
          this.callbacks.onValueTypeResolved?.(inferred);
        }
        return attempt;
      }
    }
    return parseValue(input, type, this.codec());
  }

  private serialize(ms: number | null): unknown {
    if (ms === null) return this.get('emptyValue');
    const range = this.cfg.periodRange?.(ms);
    if (range) {
      const one = (value: number): unknown =>
        serializeValue(
          convertKind(value, this.plain, isPlain(this.emitType)),
          this.emitType,
          this.codec(),
        );
      return { start: one(range.start), end: one(range.end) };
    }
    const converted = convertKind(ms, this.plain, isPlain(this.emitType));
    const value = serializeValue(converted, this.emitType, this.codec());
    return this.cfg.serializeValue ? this.cfg.serializeValue(value) : value;
  }

  private day(ms: number | null): { date?: string | null } {
    if (!this.cfg.dateOnly) return {};
    if (ms === null) return { date: null };
    const wall = this.plain ? ms : instantToWall(ms, this.zone());
    return { date: formatWall(wall, 'date') };
  }

  // ---- state -------------------------------------------------------------------------------

  /** The committed value in the emitted type, or `emptyValue`. */
  get value(): unknown {
    return this.serialize(this.committedMs);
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
    const min = this.boundsBroken ? undefined : this.bound(this.cfg.min);
    const max = this.boundsBroken ? undefined : this.bound(this.cfg.max);
    const out = {
      valueMissing: this.get('required') && ms === null && !this.invalidState,
      badInput: this.invalidState !== undefined,
      rangeUnderflow: ms !== null && min !== undefined && ms < min,
      rangeOverflow: ms !== null && max !== undefined && ms > max,
    };
    return { ...out, valid: !Object.values(out).some(Boolean) };
  }

  // ---- normalization ----------------------------------------------------------------------

  private bound(raw: unknown): number | undefined {
    if (raw === undefined || raw === null || raw === '') return undefined;
    const type =
      this.get('valueType') === 'auto' ? inferType(raw) : this.valueType;
    if (!type) return undefined;
    const parsed = parseValue(raw, type, this.codec());
    if (parsed.kind !== 'ok') return undefined;
    return convertKind(parsed.ms, isPlain(type), this.plain);
  }

  private wallOffset(ms: number): number {
    return this.plain ? 0 : instantToWall(ms, this.zone()) - ms;
  }

  private applyPrecision(ms: number): number {
    const offset = this.wallOffset(ms);
    const wall = normalizePrecision(ms + offset, {
      precision: this.get('precision'),
      minuteStep: this.get('minuteStep'),
      mode: this.get('precisionMode'),
    });
    return this.plain
      ? wall
      : wallToInstant(wall, this.zone(), this.get('overlap'));
  }

  private normalize(ms: number): {
    ms: number;
    violation?: RangeViolation;
    rejected: boolean;
  } {
    let next = this.applyPrecision(ms);
    if (this.boundsBroken) return { ms: next, rejected: false };
    const min = this.bound(this.cfg.min);
    const max = this.bound(this.cfg.max);
    const policy = this.get('outOfRange');
    const bound =
      min !== undefined && next < min
        ? 'min'
        : max !== undefined && next > max
          ? 'max'
          : undefined;
    if (!bound) return { ms: next, rejected: false };
    const limit = bound === 'min' ? (min as number) : (max as number);
    const violation: RangeViolation = {
      attempted: this.serialize(next),
      bound,
      limit: this.serialize(limit),
      policy,
    };
    if (policy === 'reject') return { ms: next, violation, rejected: true };
    next = limit;
    return { ms: next, violation, rejected: false };
  }

  private equal(a: number | null, b: number | null): boolean {
    if (this.cfg.isEqual)
      return this.cfg.isEqual(this.serialize(a), this.serialize(b));
    if (a === null || b === null) return a === b;
    const step = {
      precision: this.get('equalityGranularity'),
      minuteStep: 1,
      mode: 'truncate' as const,
    };
    return normalizePrecision(a, step) === normalizePrecision(b, step);
  }

  // ---- emission ----------------------------------------------------------------------------

  private emitChange(
    next: number | null,
    previous: number | null,
    source: DateTimeChangeSource,
  ): void {
    this.callbacks.onValueChange?.({
      value: this.serialize(next),
      ...this.day(next),
      previousValue: this.serialize(previous),
      source,
    });
  }

  private commitMs(
    next: number | null,
    source: DateTimeChangeSource,
    silent = false,
  ): boolean {
    const previous = this.committedMs;
    this.draft = undefined;
    this.invalidState = undefined;
    this.lastInputKey = undefined;
    if (this.equal(previous, next)) return false;
    if (this.isControlled) {
      if (this.lastRequest !== undefined && this.equal(this.lastRequest, next))
        return false;
      this.lastRequest = next;
    } else this.committedMs = next;
    if (!silent) this.emitChange(next, previous, source);
    this.flushDeferred();
    return true;
  }

  private flushDeferred(): void {
    if (!this.deferred) return;
    const { raw } = this.deferred;
    this.deferred = undefined;
    this.receive(raw, false);
  }

  private receive(raw: unknown, initial: boolean): void {
    const parsed = this.parse(raw);
    this.draft = undefined;
    this.lastRequest = undefined;
    if (parsed.kind === 'empty') {
      this.committedMs = null;
      this.invalidState = undefined;
    } else if (parsed.kind === 'invalid') {
      this.committedMs = null;
      this.invalidState = { text: String(raw), reason: parsed.reason };
      this.callbacks.onInvalid?.(this.invalidState);
    } else {
      this.invalidState = undefined;
      this.committedMs = parsed.ms;
      if (this.get('normalizeOnReceive')) {
        const normalized = this.normalize(parsed.ms);
        if (!normalized.rejected && normalized.ms !== parsed.ms) {
          this.emitChange(normalized.ms, parsed.ms, 'normalization');
        }
      }
    }
    if (initial) this.lastInputKey = undefined;
  }

  // ---- user workflow -----------------------------------------------------------------------

  /** A parseable intermediate or final value from the UI (`null` clears). */
  input(
    ms: number | null,
    options: { source?: DateTimeChangeSource; text?: string } = {},
  ): boolean {
    const source = options.source ?? 'selection';
    this.invalidState = undefined;
    let next = ms;
    if (ms !== null) {
      const normalized = this.normalize(ms);
      if (normalized.violation)
        this.callbacks.onRangeViolation?.(normalized.violation);
      if (normalized.rejected) {
        this.invalidState = {
          text: options.text ?? String(this.serialize(ms)),
          reason: 'out-of-range',
        };
        this.callbacks.onInvalid?.(this.invalidState);
        return false;
      }
      next = normalized.ms;
    }
    this.draft = { ms: next };
    const key = `${next}`;
    if (key !== this.lastInputKey) {
      this.lastInputKey = key;
      this.callbacks.onValueInput?.({
        value: this.serialize(next),
        ...this.day(next),
        previousValue: this.serialize(this.committedMs),
        source,
      });
    }
    if (this.get('commitOn') === 'input') return this.commitMs(next, source);
    return false;
  }

  /** Text that cannot become a value. The raw text is kept until the next edit or value. */
  inputInvalid(text: string, reason: InvalidReason): void {
    this.invalidState = { text, reason };
    this.draft = undefined;
    this.callbacks.onInvalid?.({ text, reason });
  }

  /** Commits the pending draft. Returns whether the committed value changed. */
  commit(source: DateTimeChangeSource = 'commit'): boolean {
    if (this.invalidState || !this.draft) return false;
    return this.commitMs(this.draft.ms, source);
  }

  /** Drops uncommitted edits and invalid text (Escape). Never emits `valueChange`. */
  revert(): void {
    this.draft = undefined;
    this.lastRequest = undefined;
    this.invalidState = undefined;
    this.lastInputKey = undefined;
    this.flushDeferred();
  }

  clear(options: { silent?: boolean } = {}): boolean {
    return this.commitMs(null, 'clear', options.silent === true);
  }

  /** Imperative set. In controlled mode it only requests the change. */
  setValue(
    raw: unknown,
    options: { silent?: boolean; commit?: boolean } = {},
  ): boolean {
    const parsed = this.parse(raw);
    if (parsed.kind === 'invalid') {
      this.inputInvalid(String(raw), parsed.reason);
      return false;
    }
    const ms = parsed.kind === 'ok' ? this.normalize(parsed.ms).ms : null;
    if (this.isControlled) {
      this.warn(
        'controlled-set',
        'setValue() on a controlled picker only requests the change. Fix: update the `value` property instead.',
      );
      if (options.silent !== true && !this.equal(this.committedMs, ms))
        this.emitChange(ms, this.committedMs, 'api');
      return false;
    }
    if (options.commit === false) {
      this.draft = { ms };
      if (options.silent !== true)
        this.callbacks.onValueInput?.({
          value: this.serialize(ms),
          ...this.day(ms),
          previousValue: this.serialize(this.committedMs),
          source: 'api',
        });
      return false;
    }
    return this.commitMs(ms, 'api', options.silent === true);
  }

  /** Form reset: restores `defaultValue` (uncontrolled) or asks the host (controlled). */
  reset(): void {
    if (this.isControlled) {
      this.callbacks.onResetRequest?.();
      return;
    }
    const parsed = this.parse(this.initialDefault);
    const next = parsed.kind === 'ok' ? this.normalize(parsed.ms).ms : null;
    this.commitMs(next, 'reset');
  }

  // ---- updates from the host ----------------------------------------------------------------

  update(patch: DateTimeConfig): void {
    const hasValue = 'value' in patch;
    const { value, ...rest } = patch;
    Object.assign(this.cfg, rest);
    if ('defaultValue' in rest && !this.isControlled) {
      // Changing defaultValue after mount does not change the displayed value (documented).
    }
    this.checkConfig();
    if (!hasValue) return;
    if (value === undefined) {
      if (this.isControlled)
        this.warn(
          'to-uncontrolled',
          'The `value` was set to undefined on a controlled picker. The picker stays controlled with its last value. Fix: use null for an empty controlled picker.',
        );
      return;
    }
    if (!this.isControlled) {
      this.warn(
        'to-controlled',
        'The picker switched from uncontrolled to controlled. It now follows `value`. Fix: choose one mode for the whole lifetime.',
      );
      this.isControlled = true;
    }
    this.applyExternal(value);
  }

  private applyExternal(incoming: unknown): void {
    if (this.hasPending) {
      const policy = this.get('externalUpdatePolicy');
      this.callbacks.onExternalUpdateConflict?.({
        pendingText: this.inputText,
        pendingValue: this.draft ? this.serialize(this.draft.ms) : undefined,
        incoming,
        policy,
      });
      if (policy === 'ignore') return;
      if (policy === 'defer') {
        this.deferred = { raw: incoming };
        return;
      }
    }
    this.deferred = undefined;
    this.receive(incoming, false);
  }

  // ---- helpers for pickers -----------------------------------------------------------------

  private now(): number {
    return this.cfg.now?.() ?? Date.now();
  }

  /** Wall-clock milliseconds of an internal value (the picker's own zone). */
  toWall(ms: number): number {
    return this.wallOf(ms);
  }

  /** Internal value of wall-clock milliseconds (applies the DST and overlap policies). */
  toInstant(wall: number): number {
    return this.instantOf(wall);
  }

  /** The configured limits as internal values; undefined when absent or inconsistent. */
  get limits(): { min?: number; max?: number } {
    if (this.boundsBroken) return {};
    const min = this.bound(this.cfg.min);
    const max = this.bound(this.cfg.max);
    return {
      ...(min === undefined ? {} : { min }),
      ...(max === undefined ? {} : { max }),
    };
  }

  private wallOf(ms: number): number {
    return this.plain ? ms : instantToWall(ms, this.zone());
  }

  private instantOf(wall: number): number {
    return this.plain
      ? wall
      : wallToInstant(wall, this.zone(), this.get('overlap'));
  }

  /** Wall-clock parts of the displayed value. */
  get parts(): WallParts | undefined {
    const ms = this.displayMs;
    return ms === null ? undefined : wallParts(this.wallOf(ms));
  }

  private defaultTimeParts(): Pick<WallParts, 'hour' | 'minute' | 'second'> {
    const text = this.cfg.defaultTime;
    if (text === undefined) return { hour: 0, minute: 0, second: 0 };
    const m = TIME.exec(text);
    const ok =
      m && Number(m[1]) < 24 && Number(m[2]) < 60 && Number(m[3] ?? 0) < 60;
    if (!ok) {
      this.warn('default-time', `Invalid defaultTime "${text}": using 00:00.`);
      return { hour: 0, minute: 0, second: 0 };
    }
    return {
      hour: Number(m[1]),
      minute: Number(m[2]),
      second: Number(m[3] ?? 0),
    };
  }

  /**
   * A date picked in the UI. The time comes from the current value when
   * `preserveTimeOnDateChange` is on, otherwise from `defaultTime`.
   */
  selectDate(
    date: Pick<WallParts, 'year' | 'month' | 'day'>,
    source: DateTimeChangeSource = 'selection',
  ): boolean {
    const current = this.displayMs;
    const time =
      current !== null && this.get('preserveTimeOnDateChange')
        ? (({ hour, minute, second, millisecond }) => ({
            hour,
            minute,
            second,
            millisecond,
          }))(wallParts(this.wallOf(current)))
        : { ...this.defaultTimeParts(), millisecond: 0 };
    const wall = partsToWall({ ...date, ...time });
    if (wall === undefined) {
      this.inputInvalid(
        `${date.year}-${date.month}-${date.day}`,
        'impossible-date',
      );
      return false;
    }
    return this.input(this.instantOf(this.truncateWall(wall)), { source });
  }

  private truncateWall(wall: number): number {
    return normalizePrecision(wall, {
      precision: this.get('precision'),
      minuteStep: this.get('minuteStep'),
      mode: this.get('precisionMode'),
    });
  }

  /** Completes a partial entry. Missing parts come from the current value, else `referenceDate`. */
  completeParts(partial: Partial<WallParts>): number | undefined {
    const base = this.displayMs ?? this.cfg.referenceDate;
    const reference =
      base === undefined
        ? this.now()
        : typeof base === 'number'
          ? base
          : base.getTime();
    const from = wallParts(
      this.displayMs !== null
        ? this.wallOf(reference)
        : instantToWall(reference, this.zone()),
    );
    const wall = partsToWall({ ...from, ...partial });
    return wall === undefined ? undefined : this.instantOf(wall);
  }
}
