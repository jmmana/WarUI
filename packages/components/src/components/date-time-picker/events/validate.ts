import { getCommitted, getInput, isMountedOrThrow, type PickerEvents } from './context.js';
import { computeViolations, ERROR_PRIORITY } from './error-codes.js';
import type { WarDateTimeErrorCode } from './types.js';
import { handleReportValidation } from '../date-time-picker-validation.js';

export interface WarDateTimeResolveOptions {
  /** Shows the error on the field and raises `error`. */
  reveal?: boolean;
  /** Checks the typed text too. */
  includePending?: boolean;
}

export interface WarDateTimeValidationReport {
  valid: boolean;
  /** The highest-priority code. */
  error: WarDateTimeErrorCode | null;
  /** Every violation, highest priority first. */
  details: { code: WarDateTimeErrorCode; message: string }[];
}

/** `resolveValidation()`: every violation, the async validator included. */
export async function resolveValidation(ctx: PickerEvents, options: WarDateTimeResolveOptions = {}): Promise<WarDateTimeValidationReport> {
  isMountedOrThrow(ctx);
  ctx.host.validate({ reveal: !!options.reveal });
  const found = computeViolations(ctx.host);
  const text = getInput(ctx)?.value ?? '';
  if (options.includePending && text && !ctx.host.parseDate(text)) found.set('invalidDate', ctx.host.validationMessage);
  const value = getCommitted(ctx);
  if (ctx.host.asyncValidator && typeof value === 'string') {
    try {
      const message = await ctx.host.asyncValidator(value, new AbortController().signal);
      if (message) found.set('custom', message);
    } catch (error) {
      found.set('custom', error instanceof Error ? error.message : String(error));
    }
  }
  if (options.reveal) handleReportValidation(ctx.host);
  const details = ERROR_PRIORITY.filter((code) => found.has(code)).map((code) => ({ code, message: found.get(code)! }));
  return { valid: !details.length, error: details[0]?.code ?? null, details };
}
