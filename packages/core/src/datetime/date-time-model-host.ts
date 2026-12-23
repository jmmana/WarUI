import type { DateTimeModel } from './date-time-model.js';
import { type ValueType } from './codec.js';
import type { DateTimeConfig, DateTimeCallbacks, InvalidDetail } from './model-types.js';

/** Private members of DateTimeModel that the extracted functions use. */
export interface DateTimeModelInternals {
  boundsBroken: boolean;
  readonly callbacks: DateTimeCallbacks;
  cfg: DateTimeConfig;
  committedMs: number | null;
  deferred: { raw: unknown } | undefined;
  draft: { ms: number | null } | undefined;
  initialDefault: unknown;
  invalidState: InvalidDetail | undefined;
  isControlled: boolean;
  lastInputKey: string | undefined;
  lastRequest: number | null | undefined;
  resolved: ValueType | undefined;
  readonly warned: Set<string>;
}

/** The DateTimeModel instance seen with its internals. */
export type DateTimeModelHost = Pick<DateTimeModel, keyof DateTimeModel> & DateTimeModelInternals;

/** Returns the instance typed with its internals. */
export function getDateTimeModelHost(model: DateTimeModel): DateTimeModelHost {
  return model as unknown as DateTimeModelHost;
}
