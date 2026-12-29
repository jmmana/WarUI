/** What a validator of a property says. */

/** One thing a validator says; a warning does not reject the value. */
export interface WarPropertyValidationResult {
  readonly message: string;
  /** `error` unset. */
  readonly severity?: 'error' | 'warning';
}

/** A message, results, or nothing when all is well. */
export type WarPropertyValidateOutcome =
  | string
  | WarPropertyValidationResult
  | readonly WarPropertyValidationResult[]
  | null
  | undefined;
