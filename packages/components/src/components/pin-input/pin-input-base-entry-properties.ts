import type { PropertyDeclarations } from 'lit';
import { PinInputBaseStateProperties } from './pin-input-base-state-properties.js';

/** Length, type, behavior and focus properties of the pin input.
 *
 * @attr {number} length - Number of characters (1 to 32, default 6).
 * @attr {WarPinInputType} type - `numeric` (default), `alphanumeric` (ASCII) or `custom` (uses `charset`).
 * @attr {string} charset - Allowed characters for `type="custom"`.
 * @attr {WarPinInputCase} case - `preserve` (default), `upper` or `lower`.
 * @attr {string} exclude - Characters that are always refused, such as ambiguous `0O1Il`.
 * @attr {boolean} auto-advance - Move focus forward after each character (default true; `auto-advance="false"` disables).
 * @attr {WarPinInputBackspace} backspace - `back` (default) deletes and moves to the previous box; `stay` deletes in place.
 * @attr {boolean} overwrite - Typing in a filled box replaces it (default true; `overwrite="false"` inserts and shifts).
 * @attr {string} autocomplete - `one-time-code` (default) or `off`.
 * @attr {WarPinInputVariant} variant - `boxes` (default) or `single` field styled as boxes.
 * @attr {string} groups - Group sizes such as `3-3`; ignored unless they add up to `length`.
 * @attr {string} separator - Text between groups (default `-`).
 * @attr {string} mask - Masks entered characters; empty uses a bullet, any other text is the glyph (cell variant only; the single field uses the browser password mask).
 * @attr {boolean} wrap - Arrow keys wrap from the last box to the first and back.
 * @attr {boolean} allow-copy - Copy and cut place the whole code on the clipboard (default true; `allow-copy="false"` blocks copy, cut and drag).
 * @attr {boolean} undoable - Ctrl/Cmd+Z undoes and Ctrl/Cmd+Shift+Z redoes changes.
 * @attr {number} undo-limit - Number of undo steps kept (default 20).
 * @attr {boolean} autofocus - Focuses the first empty box when first rendered.
 * @attr {boolean} focus-first-empty - Focusing a box beyond the first empty one jumps back to it (default true; `focus-first-empty="false"` allows any box).
 * @attr {WarPinInputTabMode} tab-mode - `group` (default) is one tab stop; `each` makes every box a tab stop.
 * @attr {WarPinInputCaret} caret-style - `line` (default), `block`, `underline` or `hidden`.
 * @attr {string} inputmode - Mobile keyboard: `auto` (default), `numeric`, `text`, `tel`, `decimal` or `none`.
 * @attr {string} disabled-boxes - 1-based boxes that cannot be edited, such as `2,4`.
 */
export abstract class PinInputBaseEntryProperties extends PinInputBaseStateProperties {
  static override properties: PropertyDeclarations = {
    length: { type: Number, reflect: true },

    type: { reflect: true },

    charset: { reflect: true },

    letterCase: { attribute: 'case', reflect: true },

    exclude: { reflect: true },

    autoAdvance: {
      attribute: 'auto-advance',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },

    backspace: { reflect: true },

    overwrite: {
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },

    autocomplete: { reflect: true },

    variant: { reflect: true },

    groups: { reflect: true },

    separator: { reflect: true },

    mask: { reflect: true },

    wrap: { type: Boolean, reflect: true },

    allowCopy: {
      attribute: 'allow-copy',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },

    undoable: { type: Boolean, reflect: true },

    undoLimit: { attribute: 'undo-limit', type: Number, reflect: true },

    autoFocus: { attribute: 'autofocus', type: Boolean, reflect: true },

    focusFirstEmpty: {
      attribute: 'focus-first-empty',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },

    tabMode: { attribute: 'tab-mode', reflect: true },

    caretStyle: { attribute: 'caret-style', reflect: true },

    inputMode: { attribute: 'inputmode', reflect: true },

    disabledBoxes: { attribute: 'disabled-boxes', reflect: true },
  };



  declare length: number;

  declare type: 'numeric' | 'alphanumeric' | 'custom';

  declare charset: string;

  declare letterCase: 'preserve' | 'upper' | 'lower';

  declare exclude: string;

  declare autoAdvance: boolean;

  declare backspace: 'back' | 'stay';

  declare overwrite: boolean;

  declare autocomplete: 'one-time-code' | 'off';

  declare variant: 'boxes' | 'single';

  declare groups: string | undefined;

  declare separator: string;

  declare mask: string | undefined;

  declare wrap: boolean;

  declare allowCopy: boolean;

  declare undoable: boolean;

  declare undoLimit: number;

  declare autoFocus: boolean;

  declare focusFirstEmpty: boolean;

  declare tabMode: 'group' | 'each';

  declare caretStyle: 'line' | 'block' | 'underline' | 'hidden';

  declare inputMode: 'auto' | 'numeric' | 'text' | 'tel' | 'decimal' | 'none';

  declare disabledBoxes: string;

  constructor() {
    super();
    this.length = 6;
    this.type = 'numeric';
    this.charset = '';
    this.letterCase = 'preserve';
    this.exclude = '';
    this.autoAdvance = true;
    this.backspace = 'back';
    this.overwrite = true;
    this.autocomplete = 'one-time-code';
    this.variant = 'boxes';
    this.separator = '-';
    this.wrap = false;
    this.allowCopy = true;
    this.undoable = false;
    this.undoLimit = 20;
    this.autoFocus = false;
    this.focusFirstEmpty = true;
    this.tabMode = 'group';
    this.caretStyle = 'line';
    this.inputMode = 'auto';
    this.disabledBoxes = '';
  }

}
