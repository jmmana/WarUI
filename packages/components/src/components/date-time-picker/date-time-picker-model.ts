import type { WarDateAdapter } from '@warlockcode/warui-core/datetime/adapter';
import { getTimeDetail } from './date-time-picker-time-entry.js';
import type { Precision, ValueType } from '@warlockcode/warui-core/datetime/codec';
import { DateTimeModel } from '@warlockcode/warui-core/datetime/model';
import type { DateTimeConfig } from '@warlockcode/warui-core/datetime/model';
import { periodBounds } from '@warlockcode/warui-core/datetime/period';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { timeValueFormatHooks } from './entry.js';
import { getDateFormatConfig } from './date-time-picker-value-format.js';
import { getPeriodMode, getPeriodOptions } from './date-time-picker-periods.js';
import { getStepMinutes } from './date-time-picker-time-limits.js';
import { getPeriodFormatConfig } from './period-format.js';
import { handleMarkDirty } from './date-time-picker-form-state.js';
import { formatMs } from './date-time-picker-formatting.js';

/** Builds the base model config: value type, zone and required flags. */
function getBaseConfig(host: DateTimePickerHost): DateTimeConfig {
  const plain = host.plainValues;
  const valueType: ValueType | 'auto' =
    plain && host.mode === 'date'
      ? 'plain-date'
      : plain && host.mode === 'time'
        ? 'plain-time'
        : host.valueType;
  const floating = plain && host.mode === 'datetime';
  return {
    defaultValue: host.defaultValue,
    valueType: floating && valueType === 'auto' ? 'iso' : valueType,
    isoFormat: floating ? 'local' : host.isoFormat,
    timeZone: floating
      ? 'UTC'
      : host.displayTimeZone === undefined
        ? host.timeZone
        : (host.zones?.displayZone() ?? host.timeZone),
    required: host.required,
    normalizeOnReceive: host.normalizeOnReceive,
    preserveTimeOnDateChange: host.preserveTimeOnDateChange,
    devWarnings: host.devWarnings,
    id: host.id || host.uid,
  };
}

/** Builds the period range resolver, or a no-op when not in range mode. */
function getPeriodRangeResolver(host: DateTimePickerHost): DateTimeConfig['periodRange'] {
  if (!(getPeriodMode(host) && host.periodValue === 'range'))
    return () => undefined;
  return (ms: number) => {
    const model = host.model;
    if (!model) return undefined;
    const b = periodBounds(host.mode, model.toWall(ms), getPeriodOptions(host));
    return { start: model.toInstant(b.start), end: model.toInstant(b.end) };
  };
}

/** Builds the optional model settings; undefined entries are dropped later. */
function getOptionalConfig(host: DateTimePickerHost): Partial<DateTimeConfig> {
  const dayPrecision =
    host.mode === 'date' || (getPeriodMode(host) && host.periodValue !== 'end');
  const precision: Precision | undefined =
    host.precision ?? (dayPrecision ? 'day' : undefined);
  return {
    emitAs: host.emitAs,
    isoPrecision: host.isoPrecision,
    epochUnit: host.epochUnit,
    overlap: host.overlap,
    precision,
    precisionMode:
      host.snapTypedToStep === 'nearest' && host.precisionMode === undefined
        ? ({ nearest: 'round', floor: 'truncate', ceil: 'ceil' } as const)[host.stepRounding]
        : host.precisionMode,
    minuteStep:
      host.snapTypedToStep === 'none' || host.snapTypedToStep === 'reject'
        ? undefined
        : getStepMinutes(host),
    min: host.min,
    max: host.max,
    outOfRange:
      host.outOfRange === ('invalid' as never) ? 'reject' : host.outOfRange,
    commitOn: host.commitTriggers ? 'explicit' : host.commitOn,
    adapter: host.adapter as WarDateAdapter | string | undefined,
    parseValue: host.parseValue && ((raw) => host.parseValue!(raw, host.mode)),
    dateOnly: host.mode === 'date',
    serializeValue:
      host.serializeValue && ((value) => host.serializeValue!(value, host.mode)),
    referenceDate: host.referenceDate,
    defaultTime: host.defaultTime,
    isEqual: host.isEqual,
    equalityGranularity: host.equalityGranularity,
    externalUpdatePolicy: host.externalUpdatePolicy,
    emptyValue: host.emptyValue,
    now: host.now,
    periodRange: getPeriodRangeResolver(host),
  };
}

/** Executes config for WarDateTimePicker. */
export function handleConfig(host: DateTimePickerHost): DateTimeConfig {
  host.zones?.capture(host.value ?? host.defaultValue);
  const base = getBaseConfig(host);
  for (const [key, value] of Object.entries(getOptionalConfig(host)))
    if (value !== undefined) (base as Record<string, unknown>)[key] = value;
  if (host.valueFormat && host.mode === 'time') {
    Object.assign(base, timeValueFormatHooks(host.valueFormat), {
      valueType: 'plain-time',
    });
  } else if (host.valueFormat && host.mode === 'date') {
    Object.assign(base, getDateFormatConfig(host.valueFormat));
  } else {
    Object.assign(base, getPeriodFormatConfig(
      host.mode,
      host.valueFormat,
      () => getPeriodOptions(host).weekStartsOn ?? 1,
      () => ({
        fiscalStart: host.fiscalYearStartMonth,
        yearLabel: host.fiscalYearLabel === 'end-year' ? 'end' : 'start',
      }),
    ));
  }
  return base;
}

/** Executes createModel for WarDateTimePicker. */
export function createModel(host: DateTimePickerHost): DateTimeModel {
  const config = handleConfig(host);
  if (host.value !== undefined) config.value = host.value;
  return new DateTimeModel(config, {
    onValueInput: (d) => host.emit('value-input', d),
    onValueChange: (d) => {
      if (!host.silent) handleMarkDirty(host);
      if (host.serverErrors.length) host.setServerErrors([]);
      if (!host.silent) host.changeCallback?.(host.getValue());
      // A pick on the grid; typed text says its own.
      if (d.source === 'selection')
        host.say(d.value == null ? 'cleared' : 'commit', {
          text: host.model ? formatMs(host, host.model.displayMs) : '',
        });
      host.emit('value-change', {
        ...d,
        formatted: host.model
          ? formatMs(host, host.model.displayMs)
          : undefined,
        validity: host.model?.validity,
        ...(host.zones?.detail(host.model?.ms ?? null) ?? {}),
        ...getTimeDetail(host),
      });
    },
    onInvalid: (d) => host.emit('invalid', d),
    onRangeViolation: (d) => host.emit('range-violation', d),
    onValueTypeResolved: (type) => host.emit('value-type-resolved', { type }),
    onExternalUpdateConflict: (d) => host.emit('external-update-conflict', d),
    onResetRequest: () => host.emit('reset-request', undefined),
    onWarn: (message, level) => {
      if (level === 'error') console.error(message);
      else console.warn(message);
    },
  });
}
