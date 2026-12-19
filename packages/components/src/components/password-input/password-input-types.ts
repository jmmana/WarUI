import { list } from './password-input-converters.js';

export interface WarPasswordVisibilityDetail {
  visible: boolean;
}

/** State of the field. It never carries the password. */
export interface WarPasswordInputChangeDetail {
  filled: boolean;
  valid: boolean;
  score: number;
}

export interface WarPasswordInputStrengthDetail {
  score: number;
  previous: number;
}

export interface WarPasswordInputDiagnostics {
  filled: boolean;
  valid: boolean;
  score: number;
  visible: boolean;
  locked: boolean;
  check: 'idle' | 'checking' | 'ok' | 'found' | 'failed';
  unmet: readonly string[];
}

/** Returns an error message, or an empty string when the value is accepted. */
export type WarPasswordInputValidator = (value: string) => string;

/** Resolves `true` when the value appears in a breach list. */
export type WarPasswordInputBreachCheck = (value: string) => Promise<boolean>;
