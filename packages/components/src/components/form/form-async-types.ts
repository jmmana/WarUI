/** Checks that answer later: the functions, and how they are run. */
import type { WarFormCondition } from './form-rule-types.js';
import type { WarFormValidatorContext } from './form-types.js';

/** Returns what a validator returns, later; `signal` says it was replaced. */
export type WarFormAsyncValidator = ((
  value: unknown,
  context: WarFormValidatorContext,
  signal: AbortSignal,
) => unknown) & {
  /** Set on the function: it is asked only while this answers true. */
  when?: WarFormCondition;
};

export interface WarFormAsyncCache {
  /** How long an answer is reused; no limit by default. */
  ttlMs?: number;
  /** Answers kept per validator, the oldest used going first; 50 by default. */
  maxEntries?: number;
  /** What counts as the same value; the value as JSON by default. */
  key?: (value: unknown) => string;
}

export interface WarFormAsyncOptions {
  /** A check still unanswered after this long fails; no limit by default. */
  asyncTimeoutMs?: number;
  /** What a failed or late check says; `error` by default. */
  onAsyncFailure?: 'error' | 'warning' | 'ignore';
  /** `valid` (default) asks only once the other checks pass. */
  asyncWhen?: 'valid' | 'always';
  /** Reuses answers by value; off by default, and never keeps a failure. */
  asyncCache?: WarFormAsyncCache | false;
}
