/** Types of the values a send transforms and keeps. */
import type { WarFormSubmitContext, WarFormValues } from './form-types.js';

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
