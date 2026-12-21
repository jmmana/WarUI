import type { DateTimeConfig } from './model-types.js';

export type Defaults = {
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


export const DEFAULTS: Defaults = {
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


export function isProduction(): boolean {
  const env = (globalThis as { process?: { env?: Record<string, string> } })
    .process?.env;
  return env?.NODE_ENV === 'production';
}


export const TIME = /^(\d{2}):(\d{2})(?::(\d{2}))?$/;
