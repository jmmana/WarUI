/** Types of the values a send transforms and keeps. */
import type { WarFormValues } from './form-types.js';

/** A step of `transformValues` or `transformPipeline`. */
export type WarFormTransform = (
  values: WarFormValues,
  context: WarFormSubmitContext,
) => WarFormValues | void | Promise<WarFormValues | void>;

/** What the last send with a handler carried. */
export interface WarFormLastSubmission {
  values: WarFormValues;
  rawValues: WarFormValues;
  intent: string | undefined;
}

/** Why a submit button is blocked. */
export type WarFormBlockedReason = 'pending' | 'invalid' | 'pristine';

/** `retryPolicy`: how often a failed send goes again by itself, and when. */
export interface WarFormRetryPolicy {
  /** Sends in all, the first one too; 3 when unset. */
  maxAttempts?: number;
  /** The first wait in ms, doubled each time; 1000 when unset. */
  baseDelay?: number;
  /** No wait is longer than this, in ms; 30000 when unset. */
  maxDelay?: number;
  /** Waits a random time between half of the delay and all of it; on when unset. */
  jitter?: boolean;
}

/** An answer of a send that a newer one had passed. */
export interface WarFormStaleResult {
  submissionId: number;
  status: 'success' | 'error' | 'aborted';
  result?: unknown;
  error?: unknown;
}

export interface WarFormSubmitContext {
  /** The native form data, when war-form has a `<form>`. */
  formData: FormData | undefined;
  form: HTMLFormElement | null;
  submitter: HTMLElement | null;
  /** Aborted if the form leaves the page while the handler runs. */
  signal: AbortSignal;
  /** The `submit` event that started this; null without a `<form>`. */
  event: SubmitEvent | null;
  /** `data-intent` or `name="intent"` of the button, or `submit(intent)`. */
  intent: string | undefined;
  /** The values as they were before `transformValues` and its pipeline. */
  rawValues?: WarFormValues;
  /** Higher for each send of this form on this page. */
  submissionId?: number;
  /** The same for a retry of the same values, new for anything else. */
  idempotencyKey?: string;
  /** Tells the form how far the send is, 0 to 1. */
  reportProgress?: (fraction: number) => void;
}

/** The transitions of a send that a reader hears of. */
export type WarFormAnnouncement =
  'submitting' | 'saved' | 'failed' | 'cancelled' | 'retrying';

/** What `submitForResult()` answers; the names are those of `submitStatus`. */
export interface WarFormSubmitResult {
  status: 'idle' | 'success' | 'error' | 'aborted';
  result: unknown;
  error: unknown;
}

/** One send in `getSubmissionHistory()`. */
export interface WarFormHistoryEntry {
  submissionId: number;
  intent: string | undefined;
  startedAt: number;
  endedAt?: number;
  status: 'pending' | 'success' | 'error' | 'aborted';
  states: { status: string; at: number }[];
  /** How often the handler was called for it. */
  attempts: number;
  rawValues: WarFormValues;
  values: WarFormValues;
  error?: string;
}
