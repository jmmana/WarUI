import { localizedNumberConverter } from './text-area-converters.js';
import { DEFAULT_WARN_THRESHOLD } from './text-area-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseValidationProperties } from './text-area-base-validation-properties.js';

/** Length, count and line limit properties of the text area.
 *
 * @attr {number} max-length - Maximum length enforced on input and counted in the counter.
 * @attr {boolean} show-count - Displays live character counter.
 * @attr {'grapheme' | 'codepoint' | 'utf16' | 'byte'} count-mode - Character counting unit.
 * @attr {number} warn-threshold - Fraction (`0`..`1`) or percentage of limit that triggers near-limit warning.
 * @attr {boolean} show-words - Displays live word count and reading time.
 * @attr {boolean} show-lines - Displays live logical line count.
 * @attr {boolean} required - Requires non-whitespace text for form validity.
 * @attr {number} min-length - Minimum character count required.
 * @attr {number} soft-limit - Soft character limit that warns and highlights overflow without blocking.
 * @attr {number} hard-limit - Hard character limit that blocks extra input.
 * @attr {number} max-lines - Maximum logical lines allowed.
 * @attr {number} max-line-length - Maximum characters per logical line.
 * @attr {'block' | 'flag'} line-limit-mode - Whether excess lines/line length are blocked or flagged.
 * @attr {string} pattern - Regular expression pattern matched against the whole text.
 */
export abstract class TextAreaBaseLimitProperties extends TextAreaBaseValidationProperties {
  static override properties: PropertyDeclarations = {
    maxLength: { converter: localizedNumberConverter, attribute: 'max-length' },

    showCount: { type: Boolean, attribute: 'show-count', reflect: true },

    countMode: { type: String, attribute: 'count-mode', reflect: true },

    warnThreshold: {
      converter: localizedNumberConverter,
      attribute: 'warn-threshold',
    },

    showWords: { type: Boolean, attribute: 'show-words', reflect: true },

    showLines: { type: Boolean, attribute: 'show-lines', reflect: true },

    required: { type: Boolean, reflect: true },

    minLength: { converter: localizedNumberConverter, attribute: 'min-length' },

    softLimit: { converter: localizedNumberConverter, attribute: 'soft-limit' },

    hardLimit: { converter: localizedNumberConverter, attribute: 'hard-limit' },

    maxLines: { converter: localizedNumberConverter, attribute: 'max-lines' },

    maxLineLength: {
      converter: localizedNumberConverter,
      attribute: 'max-line-length',
    },

    lineLimitMode: { type: String, attribute: 'line-limit-mode', reflect: true },

    pattern: { type: String },
  };

  declare maxLength: number | undefined;

  declare showCount: boolean;

  declare countMode: 'grapheme' | 'codepoint' | 'utf16' | 'byte';

  declare warnThreshold: number;

  declare showWords: boolean;

  declare showLines: boolean;

  declare required: boolean;

  declare minLength: number | undefined;

  declare softLimit: number | undefined;

  declare hardLimit: number | undefined;

  declare maxLines: number | undefined;

  declare maxLineLength: number | undefined;

  declare lineLimitMode: 'block' | 'flag';

  declare pattern: string;

  constructor() {
    super();
    this.maxLength = undefined;
    this.showCount = false;
    this.countMode = 'grapheme';
    this.warnThreshold = DEFAULT_WARN_THRESHOLD;
    this.showWords = false;
    this.showLines = false;
    this.required = false;
    this.minLength = undefined;
    this.softLimit = undefined;
    this.hardLimit = undefined;
    this.maxLines = undefined;
    this.maxLineLength = undefined;
    this.lineLimitMode = 'block';
    this.pattern = '';
  }

}
