import { localizedRowsConverter, localizedNumberConverter } from './text-area-converters.js';
import { DEFAULT_ROWS } from './text-area-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseLimitProperties } from './text-area-base-limit-properties.js';

/** Content, layout and selection properties of the text area.
 *
 * @attr {string} value - Current text value.
 * @attr {string} default-value - Initial value restored by `reset()`.
 * @attr {string} name - Form field name.
 * @attr {string} label - Visible label linked to the inner textarea.
 * @attr {boolean} floating-label - Floats the label when focused or non-empty.
 * @attr {'above' | 'inside' | 'floating'} label-placement - Label position: `above`, `inside`, or `floating`.
 * @attr {string} placeholder - Hint text shown when empty.
 * @attr {number} rows - Visible row count (defaults to `3`).
 * @attr {number} min-rows - Minimum visible rows.
 * @attr {number} max-rows - Maximum rows when `auto-grow` is enabled.
 * @attr {boolean} auto-grow - Automatically grows with content up to `max-rows`.
 * @attr {'vertical' | 'horizontal' | 'both' | 'none'} resize - Resize handle direction.
 * @attr {string} min-height - Minimum box height (CSS length, e.g. `80px`).
 * @attr {string} max-height - Maximum box height (CSS length, e.g. `320px`).
 * @attr {string} min-width - Minimum box width (CSS length, e.g. `160px`).
 * @attr {string} max-width - Maximum box width (CSS length, e.g. `480px`).
 * @attr {number} cols - Fixed character column width; omit for fluid container width.
 * @attr {'soft' | 'hard' | 'off'} wrap - Line wrapping mode (`soft`, `hard`, or `off`).
 * @attr {boolean} disabled - Disables interaction and form submission.
 * @attr {boolean} readonly - Prevents editing while remaining focusable and selectable.
 * @attr {string} disabled-reason - Explanatory text shown when disabled.
 * @attr {string} readonly-reason - Explanatory text shown when read-only.
 * @attr {string} font-family - Font preset (`sans`, `serif`, `mono`) or CSS font stack.
 * @attr {string} font-size - Font size preset (`sm`, `md`, `lg`) or CSS size.
 * @attr {string} line-height - Line height preset (`tight`, `normal`, `relaxed`) or CSS line-height.
 * @attr {boolean} controlled - Host owns `value`; user edits emit cancelable input requests.
 * @attr {boolean} autofocus - Focuses the textarea when connected.
 * @attr {boolean} select-on-focus - Selects all text when the textarea receives focus.
 * @attr {number} selection-start - Start index of the current text selection.
 * @attr {number} selection-end - End index of the current text selection.
 */
export abstract class TextAreaBaseContentProperties extends TextAreaBaseLimitProperties {
  static override properties: PropertyDeclarations = {
    value: { type: String },

    defaultValue: { type: String, attribute: 'default-value' },

    name: { type: String, reflect: true },

    label: { type: String },

    floatingLabel: { type: Boolean, attribute: 'floating-label', reflect: true },

    labelPlacement: { type: String, attribute: 'label-placement', reflect: true },

    placeholder: { type: String },

    rows: { converter: localizedRowsConverter },

    minRows: { converter: localizedNumberConverter, attribute: 'min-rows' },

    maxRows: { converter: localizedNumberConverter, attribute: 'max-rows' },

    autoGrow: { type: Boolean, attribute: 'auto-grow', reflect: true },

    resize: { type: String, reflect: true },

    minHeight: { type: String, attribute: 'min-height' },

    maxHeight: { type: String, attribute: 'max-height' },

    minWidth: { type: String, attribute: 'min-width' },

    maxWidth: { type: String, attribute: 'max-width' },

    cols: { converter: localizedNumberConverter },

    wrap: { type: String, reflect: true },

    disabled: { type: Boolean, reflect: true },

    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },

    disabledReason: { type: String, attribute: 'disabled-reason' },

    readOnlyReason: { type: String, attribute: 'readonly-reason' },

    fontFamily: { type: String, attribute: 'font-family' },

    fontSize: { type: String, attribute: 'font-size' },

    lineHeight: { type: String, attribute: 'line-height' },

    controlled: { type: Boolean, reflect: true },

    autofocus: { type: Boolean, reflect: true },

    selectOnFocus: { type: Boolean, attribute: 'select-on-focus' },

    selectionStart: { type: Number, attribute: 'selection-start' },

    selectionEnd: { type: Number, attribute: 'selection-end' },
  };

  declare value: string;

  declare defaultValue: string;

  declare name: string;

  declare label: string;

  declare floatingLabel: boolean;

  declare labelPlacement: 'above' | 'inside' | 'floating';

  declare placeholder: string;

  declare rows: number;

  declare minRows: number | undefined;

  declare maxRows: number | undefined;

  declare autoGrow: boolean;

  declare resize: 'vertical' | 'horizontal' | 'both' | 'none';

  declare minHeight: string;

  declare maxHeight: string;

  declare minWidth: string;

  declare maxWidth: string;

  declare cols: number | undefined;

  declare wrap: 'soft' | 'hard' | 'off';

  declare disabled: boolean;

  declare readOnly: boolean;

  declare disabledReason: string;

  declare readOnlyReason: string;

  declare fontFamily: string;

  declare fontSize: string;

  declare lineHeight: string;

  declare controlled: boolean;

  declare autofocus: boolean;

  declare selectOnFocus: boolean;

  declare selectionStart: number | undefined;

  declare selectionEnd: number | undefined;

  constructor() {
    super();
    this.value = '';
    this.defaultValue = '';
    this.name = '';
    this.label = '';
    this.floatingLabel = false;
    this.labelPlacement = 'above';
    this.placeholder = '';
    this.rows = DEFAULT_ROWS;
    this.minRows = undefined;
    this.maxRows = undefined;
    this.autoGrow = false;
    this.resize = 'vertical';
    this.minHeight = '';
    this.maxHeight = '';
    this.minWidth = '';
    this.maxWidth = '';
    this.cols = undefined;
    this.wrap = 'soft';
    this.disabled = false;
    this.readOnly = false;
    this.disabledReason = '';
    this.readOnlyReason = '';
    this.fontFamily = '';
    this.fontSize = '';
    this.lineHeight = '';
    this.controlled = false;
    this.autofocus = false;
    this.selectOnFocus = false;
    this.selectionStart = undefined;
    this.selectionEnd = undefined;
  }

}
