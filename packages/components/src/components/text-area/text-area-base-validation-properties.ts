import { stringListConverter } from './text-area-converters.js';
import { DEFAULT_DEBOUNCE_MS } from './text-area-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseHistoryProperties } from './text-area-base-history-properties.js';

/** Pattern, validator, blocklist, message and validation timing properties of the text area.
 *
 * @attr {string} pattern-message - Custom error message when `pattern` fails.
 * @attr {string} blocklist - Comma-separated or array list of forbidden words or characters.
 * @attr {boolean} sanitize-blocklist - Removes blocklisted terms automatically instead of only flagging.
 * @attr {string} blocklist-message - Custom error message when blocklisted terms are found.
 * @attr {string} error - External error message shown below the field.
 * @attr {string} hint - Helper text shown below the field.
 * @attr {string} success - Success message shown below the field when valid.
 * @attr {string} warn - Non-blocking warning message shown below the field.
 * @attr {'input' | 'blur' | 'submit' | 'always'} validate-on - Timing rule for displaying validation errors.
 * @attr {number} debounce - Debounce delay in milliseconds for `asyncValidator`.
 * @attr {boolean} touched - True after the user blurs the textarea; cleared on `reset()`.
 */
export abstract class TextAreaBaseValidationProperties extends TextAreaBaseHistoryProperties {
  static override properties: PropertyDeclarations = {
    patternMessage: { type: String, attribute: 'pattern-message' },

    validators: { attribute: false },

    blocklist: {
      converter: stringListConverter,
    },

    sanitizeBlocklist: {
      type: Boolean,
      attribute: 'sanitize-blocklist',
      reflect: true,
    },

    blocklistMessage: { type: String, attribute: 'blocklist-message' },

    error: { type: String },

    hint: { type: String },

    success: { type: String },

    warn: { type: String },

    warnRules: { attribute: false },

    validateOn: { type: String, attribute: 'validate-on', reflect: true },

    asyncValidator: { attribute: false },

    debounce: { type: Number },

    touched: { type: Boolean, reflect: true },
  };

  declare patternMessage: string;

  declare validators: readonly (
    | ((value: string) =>
        | string
        | boolean
        | null
        | undefined
        | {
            valid: boolean;
            message?: string;
            suggestion?: string;
            highlights?: readonly { start: number; end: number; label?: string }[];
          })
    | {
        id?: string;
        pattern?: string | RegExp;
        mode?: 'match' | 'forbid' | 'require';
        validate?: (value: string) =>
          | boolean
          | {
              valid: boolean;
              highlights?: readonly { start: number; end: number; label?: string }[];
            };
        message: string;
        suggestion?: string;
      }
  )[];

  declare blocklist: readonly string[] | string;

  declare sanitizeBlocklist: boolean;

  declare blocklistMessage: string;

  declare error: string;

  declare hint: string;

  declare success: string;

  declare warn: string;

  declare warnRules: readonly (
    | ((value: string) =>
        | string
        | boolean
        | null
        | undefined
        | {
            valid: boolean;
            message?: string;
            suggestion?: string;
            highlights?: readonly { start: number; end: number; label?: string }[];
          })
    | {
        id?: string;
        pattern?: string | RegExp;
        mode?: 'match' | 'forbid' | 'require';
        validate?: (value: string) =>
          | boolean
          | {
              valid: boolean;
              highlights?: readonly { start: number; end: number; label?: string }[];
            };
        message: string;
        suggestion?: string;
      }
  )[];

  declare validateOn: 'input' | 'blur' | 'submit' | 'always';

  declare asyncValidator:
    | ((
        value: string,
        signal: AbortSignal,
      ) => Promise<
        | string
        | boolean
        | null
        | undefined
        | {
            valid: boolean;
            message?: string;
            suggestion?: string;
            highlights?: readonly { start: number; end: number; label?: string }[];
          }
      >)
    | undefined;

  declare debounce: number;

  declare touched: boolean;

  constructor() {
    super();
    this.patternMessage = '';
    this.validators = [];
    this.blocklist = [];
    this.sanitizeBlocklist = false;
    this.blocklistMessage = '';
    this.error = '';
    this.hint = '';
    this.success = '';
    this.warn = '';
    this.warnRules = [];
    this.validateOn = 'input';
    this.asyncValidator = undefined;
    this.debounce = DEFAULT_DEBOUNCE_MS;
    this.touched = false;
  }

}
