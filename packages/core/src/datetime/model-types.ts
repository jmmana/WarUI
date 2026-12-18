import { type InvalidReason, type ValueType, type IsoFormat, type IsoPrecision, type Precision, parseValue, serializeValue } from './codec.js';
import type { OverlapPolicy } from './zone.js';
import type { WarDateAdapter } from './adapter.js';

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
