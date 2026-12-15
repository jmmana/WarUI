import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { live } from 'lit/directives/live.js';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { clamp, enumOr } from '../../base/variants.js';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { type Message, type MessageValues } from '@warlockcode/warui-core';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  PIN_AUTOCOMPLETE,
  PIN_BACKSPACE,
  PIN_CASES,
  PIN_TYPES,
  PIN_VARIANTS,
  filterText,
  parseGroups,
  parseIndexes,
  pushHistory,
  stepIndex,
  placeChars,
  type PinRules,
} from './pin-input-model.js';
import {
  PIN_INPUT_KEYMAP,
  describePinInput,
  summarizePinInputChanges,
  type PinInputKey,
} from './pin-input-a11y.js';
import { PIN_INPUT_STATES } from './pin-input-theme.js';
import {
  formatPinInputNumber,
  formatPinInputTime,
  localizePinDigit,
  onPinInputMessages,
  pinInputMessage,
  pinInputPseudo,
} from './pin-input-i18n.js';
import {
  subscribePinInputTick,
  type PinInputSnapshot,
} from './pin-input-runtime.js';
import { devWarn } from '../../base/dev-warn.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { en as pinInputEnglish } from '@warlockcode/warui-core/i18n/messages/pin-input';
import { registerMessages } from '../../base/messages.js';

registerMessages('pin-input', 'en', pinInputEnglish);

export type WarPinInputType = 'numeric' | 'alphanumeric' | 'custom';
export type WarPinInputCase = 'preserve' | 'upper' | 'lower';
export type WarPinInputVariant = 'boxes' | 'single';
export type WarPinInputBackspace = 'back' | 'stay';
export type WarPinInputState = 'idle' | 'verifying' | 'success' | 'error';
export type WarPinInputErrorBehavior =
  'none' | 'shake' | 'clear' | 'shake-clear';
export type WarPinInputValidateOn = 'complete' | 'input' | 'blur' | 'submit';
export type WarPinInputPattern = 'otp' | 'pin' | 'verify' | 'key' | 'pairing';
export type WarPinInputSize = 'sm' | 'md' | 'lg';
export type WarPinInputShape = 'rounded' | 'square' | 'circle';
export type WarPinInputTabMode = 'group' | 'each';
export type WarPinInputCaret = 'line' | 'block' | 'underline' | 'hidden';

/** Detail of `war-change` and `war-complete`; the only events that carry the code. */
export interface WarPinInputValueDetail {
  value: string;
}
/** Detail of `war-reject`; never contains the refused text. */
export interface WarPinInputRejectDetail {
  reason: 'charset';
}

const MIN_LENGTH = 1;
const MAX_LENGTH = 32;

/**
 * Form-associated one-time code and PIN entry.
 * @tag war-pin-input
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
 * @attr {boolean} revealable - With `mask`, shows a toggle that reveals the code.
 * @attr {boolean} revealed - Shows the real characters while masked.
 * @attr {string} label - Accessible name of the group (default "Verification code").
 * @attr {string} name - Form field name.
 * @attr {string} value - Initial code; partial codes are allowed, invalid ones are ignored.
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
 * @attr {boolean} auto-submit - Submits the parent form when the code is complete.
 * @attr {WarPinInputState} state - `idle` (default), `verifying`, `success` or `error`.
 * @attr {WarPinInputErrorBehavior} error-behavior - What an `error` state does: `none`, `shake`, `clear` or `shake-clear`.
 * @attr {number} attempts - Maximum failed attempts before lockout; 0 (default) is unlimited.
 * @attr {number} resend-in - Seconds before the resend button enables; 0 hides the button.
 * @attr {number} expires-in - Seconds until the code expires; 0 disables the countdown.
 * @attr {boolean} success-animation - Pops the boxes when the state becomes `success`.
 * @attr {string} error - Error message shown under the code.
 * @attr {string} hint - Helper text shown under the code.
 * @attr {number} mismatch-index - Zero-based box flagged as probably wrong; -1 (default) none.
 * @attr {WarPinInputValidateOn} validate-on - When `error` shows: `complete` (default), `input`, `blur` or `submit`.
 * @fires {CustomEvent<{value:string}>} war-resend - The resend button was pressed.
 * @fires {CustomEvent<{value:string}>} war-expire - The expiry countdown reached zero.
 * @fires {CustomEvent<{value:string}>} war-lockout - The attempts were used up.
 * @attr {WarPinInputPattern} pattern - Preset for a use case: `otp` (6 digits), `pin` (4 masked digits), `verify` (6 digits as 3-3), `key` (16 upper-case characters as 4-4-4-4) or `pairing` (6 upper-case characters). Attributes you set win over the preset.
 * @attr {WarPinInputSize} size - `sm`, `md` (default) or `lg`.
 * @attr {WarPinInputShape} shape - `rounded` (default), `square` or `circle`.
 * @attr {string} default-value - Initial code and the value restored by a form reset.
 * @attr {string} alternative - Label of an alternative-method button (passkey, biometrics); empty hides it.
 * @fires {CustomEvent<{value:string,complete:boolean}>} war-input - Every user edit, before `war-change` semantics apply.
 * @fires {CustomEvent<{action:string}>} war-interaction - Content-free hook: focus, blur, paste, clear, reject or complete.
 * @fires {CustomEvent<{value:string}>} war-alternative - The alternative-method button was pressed.
 * @attr {boolean} required - The code must be complete.
 * @attr {boolean} disabled - Disables every box.
 * @attr {boolean} readonly - Shows the code without allowing edits.
 * @fires {CustomEvent<{value:string}>} war-change - The user changed the code.
 * @fires {CustomEvent<{value:string}>} war-complete - The user filled every box.
 * @fires {CustomEvent<{reason:'charset'}>} war-reject - Characters were refused; carries no text.
 * @attr {string} announce - Screen-reader verbosity: `off`, `errors` (default, only the visible messages) or `all` (progress too).
 * @attr {string} text-alternative - `off` (default), `hidden` or `visible` text form of the boxes.
 * @attr {boolean} keyboard-alternatives - Shows Paste and Clear buttons so no gesture is needed.
 * @attr {string} tooltip - Help text shown on hover and focus; Escape dismisses it.
 * @attr {boolean} show-on-focus - Opens the tooltip on focus (default true).
 * @attr {string} motion - `auto` (default, follows the system), `reduce` or `full`.
 * @attr {boolean} touch-targets - Enlarges boxes and buttons to at least 2.75rem.
 * @attr {string} theme - `light`, `dark`, `auto` (follows the system) or `high-contrast`; unset inherits the page.
 * @attr {string} density - `compact`, `comfortable` (default) or `spacious`; independent of `size`.
 * @attr {string} palette - Group border colours: `default`, `sequential`, `diverging` or `categorical`.
 * @attr {number} font-scale - Multiplies the text size inside the boxes (default 1).
 * @slot label - Visible title above the boxes.
 * @slot hint - Rich helper content below the boxes.
 * @slot empty - Shown while no character is entered.
 * @slot tooltip - Replaces the tooltip text.
 * @cssprop --war-pin-input-radius - Box corner radius.
 * @cssprop --war-pin-input-background - Box background.
 * @cssprop --war-pin-input-color - Box text colour.
 * @cssprop --war-pin-input-border-color - Box border colour.
 * @attr {string} locale - Language tag; same as `lang`. Direction follows `dir` (`ltr`, `rtl`, `auto`) or the language.
 * @attr {boolean} pseudo-locale - Expands and accents every built-in text for layout testing.
 * @attr {string} numbering-system - Displays digits natively (`arab`, `deva`...); the value stays ASCII.
 * @attr {string} expiry-format - `countdown` (default) or `time` (clock time of expiry).
 * @attr {string} calendar - Calendar for the expiry time, such as `buddhist`.
 * @attr {string} time-zone - Time zone for the expiry time.
 * @attr {number} amount - Optional amount being confirmed, shown with `currency` or `unit`.
 * @attr {string} currency - ISO 4217 code for `amount`.
 * @attr {string} unit - Intl unit for `amount`.
 * @attr {boolean} abbreviate - Short countdown texts.
 * @attr {string} writing-mode - `horizontal-tb` (default), `vertical-rl` or `vertical-lr`.
 * @fires {CustomEvent<{locale:string,direction:string}>} war-localechange - The resolved language changed.
 * @attr {number} render-budget - Milliseconds per update; slower updates fire `war-perf`. 0 (default) is off.
 * @attr {number} max-paste - Longest text processed from a paste (default 256).
 * @attr {boolean} paused - Freezes countdowns and animation.
 * @attr {boolean} loading - Locks the boxes and marks the group busy.
 * @attr {boolean} invalid - Marks the code invalid without counting an attempt.
 * @attr {string} empty-text - Text shown while nothing is entered.
 * @attr {string} resize-mode - `fixed` (default) or `fit` (boxes shrink to the container).
 * @attr {string} test-id - Adds stable `data-testid` hooks.
 * @attr {boolean} log-events - Keeps a local, content-free event log.
 * @fires {CustomEvent<{ms:number,budget:number}>} war-perf - An update exceeded the budget.
 * @fires {CustomEvent<{message:string}>} war-error - Verification threw; call `retry()`.
 * @csspart base - Group wrapper.
 * @csspart group - Boxes of one group.
 * @csspart cell - One input box (or the single field).
 * @csspart separator - Separator between groups.
 * @csspart toggle - Reveal toggle button.
 * @cssprop --war-pin-input-cell-size - Box width and height.
 * @cssprop --war-pin-input-gap - Space between boxes.
 */
export class WarPinInput extends WarElement {
  static readonly formAssociated = true;
  static override properties = {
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
    autoSubmit: { attribute: 'auto-submit', type: Boolean, reflect: true },
    state: { reflect: true },
    errorBehavior: { attribute: 'error-behavior', reflect: true },
    attempts: { type: Number, reflect: true },
    resendIn: { attribute: 'resend-in', type: Number, reflect: true },
    expiresIn: { attribute: 'expires-in', type: Number, reflect: true },
    successAnimation: {
      attribute: 'success-animation',
      type: Boolean,
      reflect: true,
    },
    error: { reflect: true },
    hint: { reflect: true },
    mismatchIndex: { attribute: 'mismatch-index', type: Number, reflect: true },
    validateOn: { attribute: 'validate-on', reflect: true },
    verify: { attribute: false },
    pattern: { reflect: true },
    size: { reflect: true },
    shape: { reflect: true },
    defaultValue: { attribute: 'default-value' },
    alternative: { reflect: true },
    hostLabel: { attribute: 'aria-label' },
    labelledBy: { attribute: 'aria-labelledby' },
    describedBy: { attribute: 'aria-describedby' },
    announce: { reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    keyboardAlternatives: {
      attribute: 'keyboard-alternatives',
      type: Boolean,
      reflect: true,
    },
    tooltip: { reflect: true },
    showOnFocus: {
      attribute: 'show-on-focus',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    tooltipOpen: { state: true },
    motion: { reflect: true },
    touchTargets: { attribute: 'touch-targets', type: Boolean, reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    palette: { reflect: true },
    fontScale: { attribute: 'font-scale', type: Number, reflect: true },
    locale: { reflect: true },
    messages: { attribute: false },
    pseudoLocale: {
      attribute: 'pseudo-locale',
      type: Boolean,
      reflect: true,
    },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    expiryFormat: { attribute: 'expiry-format', reflect: true },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    amount: { type: Number, reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    abbreviate: { type: Boolean, reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    clock: { attribute: false },
    renderBudget: { attribute: 'render-budget', type: Number, reflect: true },
    maxPaste: { attribute: 'max-paste', type: Number, reflect: true },
    paused: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    emptyText: { attribute: 'empty-text', reflect: true },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    testId: { attribute: 'test-id', reflect: true },
    logEvents: { attribute: 'log-events', type: Boolean, reflect: true },
    allSelected: { state: true },
    used: { state: true },
    resendLeft: { state: true },
    expiresLeft: { state: true },
    gate: { state: true },
    revealable: { type: Boolean, reflect: true },
    revealed: { type: Boolean, reflect: true },
    label: { reflect: true },
    name: { reflect: true },
    value: {},
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    disabledByForm: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        --war-pin-input-cell-size: 2.75rem;
        --war-pin-input-gap: var(--war-space-xs);
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        gap: calc(var(--war-pin-input-gap) * 2);
      }
      [part='group'] {
        display: inline-flex;
        gap: var(--war-pin-input-gap);
      }
      [part='separator'] {
        color: var(--war-color-on-surface);
      }
      [part='cell'] {
        inline-size: var(--war-pin-input-cell-size);
        block-size: var(--war-pin-input-cell-size);
        padding: 0;
        border: var(--war-border-width) solid
          var(--war-pin-input-border-color, var(--war-color-border));
        border-radius: var(--war-pin-input-radius, var(--war-radius-md));
        background: var(--war-pin-input-background, var(--war-color-surface));
        color: var(--war-pin-input-color, var(--war-color-on-surface));
        font: inherit;
        font-family: var(--war-pin-input-font-family, inherit);
        font-size: calc(1em * var(--war-pin-input-font-scale, 1));
        font-variant-numeric: tabular-nums;
        font-weight: var(--war-font-weight-semibold);
        text-align: center;
      }
      [part='cell'][data-selected] {
        background: color-mix(in srgb, Highlight 30%, var(--war-color-surface));
      }
      :host([caret-style='block']) [part='cell'] {
        caret-shape: block;
      }
      :host([caret-style='underline']) [part='cell'] {
        caret-shape: underscore;
      }
      :host([caret-style='hidden']) [part='cell'] {
        caret-color: transparent;
      }
      :host([state='success']) [part='cell'] {
        border-color: var(--war-color-success);
      }
      :host([state='error']) [part='cell'],
      [part='cell'][data-mismatch] {
        border-color: var(--war-color-danger);
      }
      :host([state='verifying']) [part='base'] {
        opacity: 0.7;
      }
      :host([success-animation][state='success']) [part='group'] {
        animation: war-pin-pop 300ms ease-out;
      }
      [part='base'][data-shake] {
        animation: war-pin-shake 400ms ease-in-out;
      }
      @keyframes war-pin-shake {
        25% {
          translate: -6px 0;
        }
        75% {
          translate: 6px 0;
        }
      }
      @keyframes war-pin-pop {
        50% {
          transform: scale(1.08);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) [part='base'][data-shake],
        :host(:not([motion='full'])[success-animation][state='success'])
          [part='group'] {
          animation: none;
        }
      }
      :host([motion='reduce']) * {
        animation: none !important;
        transition: none !important;
      }
      [part='message'] {
        display: block;
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface);
      }
      [part='message'][data-error] {
        color: var(--war-color-danger);
      }
      :host([size='sm']) {
        --war-pin-input-cell-size: 2.25rem;
      }
      :host([size='lg']) {
        --war-pin-input-cell-size: 3.5rem;
      }
      :host([shape='square']) [part='cell'] {
        border-radius: 0;
      }
      :host([shape='circle']) [part='cell']:not([data-single]) {
        border-radius: 50%;
      }
      [part='alternative'] {
        font: inherit;
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        cursor: pointer;
      }
      [part='cell'][disabled] {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
      }
      [part='cell'][data-single] {
        inline-size: calc(
          var(--war-pin-input-cell-size) * var(--war-pin-length)
        );
        letter-spacing: calc(var(--war-pin-input-cell-size) / 3);
        text-indent: calc(var(--war-pin-input-cell-size) / 3);
        background-image: repeating-linear-gradient(
          to right,
          transparent 0,
          transparent calc(var(--war-pin-input-cell-size) - 1px),
          var(--war-color-border) calc(var(--war-pin-input-cell-size) - 1px),
          var(--war-color-border) var(--war-pin-input-cell-size)
        );
      }
      [part='cell']:focus-visible {
        outline: 2px solid var(--war-color-focus-ring);
        outline-offset: 2px;
      }
      :host([touch-targets]) {
        --war-pin-input-cell-size: 3rem;
      }
      :host([touch-targets]) button {
        min-block-size: 2.75rem;
        min-inline-size: 2.75rem;
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='tooltip'],
      [part='text'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      @media (forced-colors: active) {
        [part='cell'] {
          border-color: CanvasText;
        }
        [part='cell']:focus-visible {
          outline-color: Highlight;
        }
        [part='cell'][data-selected] {
          background: Highlight;
          color: HighlightText;
        }
        :host([state='error']) [part='cell'] {
          border-style: dashed;
        }
        :host([state='success']) [part='cell'] {
          border-style: double;
        }
      }
      :host([theme]) {
        --war-pin-input-background: Canvas;
        --war-pin-input-color: CanvasText;
      }
      :host([theme='light']) {
        color-scheme: light;
      }
      :host([theme='dark']) {
        color-scheme: dark;
      }
      :host([theme='auto']) {
        color-scheme: light dark;
      }
      :host([theme='high-contrast']) {
        color-scheme: light dark;
        --war-pin-input-border-color: CanvasText;
        --war-border-width: 3px;
      }
      :host([theme='high-contrast']) [part='cell']:focus-visible {
        outline: 4px solid Highlight;
      }
      :host([density='compact']) {
        --war-pin-input-gap: 0.125rem;
      }
      :host([density='spacious']) {
        --war-pin-input-gap: var(--war-space-md);
      }
      :host([palette='sequential']) {
        --war-pin-input-group-1: color-mix(
          in srgb,
          var(--war-color-primary) 50%,
          Canvas
        );
        --war-pin-input-group-2: var(--war-color-primary);
      }
      :host([palette='diverging']) {
        --war-pin-input-group-1: var(--war-color-info);
        --war-pin-input-group-2: var(--war-color-warning);
      }
      :host([palette='categorical']) {
        --war-pin-input-group-1: var(--war-color-primary);
        --war-pin-input-group-2: var(--war-color-warning);
      }
      [part='group']:nth-of-type(odd) [part='cell'] {
        border-color: var(
          --war-pin-input-group-1,
          var(--war-pin-input-border-color, var(--war-color-border))
        );
      }
      [part='group']:nth-of-type(even) [part='cell'] {
        border-color: var(
          --war-pin-input-group-2,
          var(--war-pin-input-border-color, var(--war-color-border))
        );
      }
      :host([state='success']) [part='group'] [part='cell'] {
        border-color: var(--war-color-success);
      }
      :host([state='error']) [part='group'] [part='cell'],
      [part='group'] [part='cell'][data-mismatch] {
        border-color: var(--war-color-danger);
      }
      :host([writing-mode='vertical-rl']) {
        writing-mode: vertical-rl;
      }
      :host([writing-mode='vertical-lr']) {
        writing-mode: vertical-lr;
      }
      [part='message'],
      [part='amount'] {
        display: block;
        line-height: 1.6;
        unicode-bidi: isolate;
      }
      :host([resize-mode='fit']) {
        display: block;
        container-type: inline-size;
      }
      :host([resize-mode='fit']) [part='cell']:not([data-single]) {
        inline-size: min(
          var(--war-pin-input-cell-size),
          calc(80cqi / var(--war-pin-length, 6))
        );
      }
      :host([paused]) * {
        animation-play-state: paused;
      }
      [part='empty'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      [part='toggle'] {
        font: inherit;
        padding-inline: var(--war-space-xs);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        cursor: pointer;
      }
    `,
  ];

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
  declare autoSubmit: boolean;
  declare state: 'idle' | 'verifying' | 'success' | 'error';
  declare errorBehavior: 'none' | 'shake' | 'clear' | 'shake-clear';
  declare attempts: number;
  declare resendIn: number;
  declare expiresIn: number;
  declare successAnimation: boolean;
  declare error: string;
  declare hint: string;
  declare mismatchIndex: number;
  declare validateOn: 'complete' | 'input' | 'blur' | 'submit';
  /** Async check run when the code completes; resolves true or false. */
  declare verify: ((value: string) => Promise<boolean>) | undefined;
  declare private used: number;
  declare private resendLeft: number;
  declare private expiresLeft: number;
  declare private gate: boolean;
  declare pattern: 'otp' | 'pin' | 'verify' | 'key' | 'pairing' | undefined;
  declare size: 'sm' | 'md' | 'lg';
  declare shape: 'rounded' | 'square' | 'circle';
  declare defaultValue: string | undefined;
  declare alternative: string;
  declare private allSelected: boolean;
  declare revealable: boolean;
  declare revealed: boolean;
  declare label: string;
  declare name: string;
  declare value: string;
  declare required: boolean;
  declare disabled: boolean;
  declare readonly: boolean;
  declare private disabledByForm: boolean;

  declare hostLabel: string | null;
  declare labelledBy: string | null;
  declare describedBy: string | null;
  declare announce: 'off' | 'errors' | 'all';
  declare textAlternative: 'off' | 'hidden' | 'visible';
  declare keyboardAlternatives: boolean;
  declare tooltip: string;
  declare showOnFocus: boolean;
  declare private tooltipOpen: boolean;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  private readonly live = new LiveRegionController(this);
  private changeLog: { filled: number; state: string }[] = [];
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare palette: 'default' | 'sequential' | 'diverging' | 'categorical';
  declare fontScale: number;
  declare locale: string;
  declare messages: Readonly<Record<string, Message>> | undefined;
  declare pseudoLocale: boolean;
  declare numberingSystem: string;
  declare expiryFormat: 'countdown' | 'time';
  declare calendar: string;
  declare timeZone: string;
  declare amount: number | undefined;
  declare currency: string;
  declare unit: string;
  declare abbreviate: boolean;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  private lastLocale: string | undefined;
  private unsubscribeMessages: (() => void) | undefined;
  declare clock:
    | {
        setInterval(run: () => void, ms: number): unknown;
        clearInterval(handle: unknown): void;
      }
    | undefined;
  declare renderBudget: number;
  declare maxPaste: number;
  declare paused: boolean;
  declare loading: boolean;
  declare invalid: boolean;
  declare emptyText: string;
  declare resizeMode: 'fixed' | 'fit';
  declare testId: string;
  declare logEvents: boolean;
  private stopTimer: (() => void) | undefined;
  private shakeTimer: ReturnType<typeof setTimeout> | undefined;
  private renders = 0;
  private renderStart = 0;
  private lastError: string | undefined;
  private readonly log: string[] = [];
  private readonly localize = new LocalizeController(this);
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private composing = false;
  private shaking = false;
  private past: string[] = [];
  private future: string[] = [];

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
    this.allSelected = false;
    this.pattern = undefined;
    this.size = 'md';
    this.shape = 'rounded';
    this.defaultValue = undefined;
    this.alternative = '';
    this.autoSubmit = false;
    this.clock = undefined;
    this.renderBudget = 0;
    this.maxPaste = 256;
    this.paused = false;
    this.loading = false;
    this.invalid = false;
    this.emptyText = '';
    this.resizeMode = 'fixed';
    this.testId = '';
    this.logEvents = false;
    this.locale = '';
    this.messages = undefined;
    this.pseudoLocale = false;
    this.numberingSystem = '';
    this.expiryFormat = 'countdown';
    this.calendar = '';
    this.timeZone = '';
    this.amount = undefined;
    this.currency = '';
    this.unit = '';
    this.abbreviate = false;
    this.writingMode = 'horizontal-tb';
    this.theme = undefined;
    this.density = 'comfortable';
    this.palette = 'default';
    this.fontScale = 1;
    this.hostLabel = null;
    this.labelledBy = null;
    this.describedBy = null;
    this.announce = 'errors';
    this.textAlternative = 'off';
    this.keyboardAlternatives = false;
    this.tooltip = '';
    this.showOnFocus = true;
    this.tooltipOpen = false;
    this.motion = 'auto';
    this.touchTargets = false;
    this.state = 'idle';
    this.errorBehavior = 'none';
    this.attempts = 0;
    this.resendIn = 0;
    this.expiresIn = 0;
    this.successAnimation = false;
    this.error = '';
    this.hint = '';
    this.mismatchIndex = -1;
    this.validateOn = 'complete';
    this.verify = undefined;
    this.used = 0;
    this.resendLeft = 0;
    this.expiresLeft = 0;
    this.gate = false;
    this.addEventListener('invalid', () => {
      this.gate = true;
    });
    this.revealable = false;
    this.revealed = false;
    this.label = '';
    this.name = '';
    this.value = '';
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.disabledByForm = false;
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? this.closest('form');
  }

  /** Whether every box is filled. */
  get complete(): boolean {
    return this.chars.length === this.count;
  }

  formResetCallback(): void {
    this.value = this.defaultValue ?? this.getAttribute('value') ?? '';
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string') this.value = state;
  }

  /** Focuses the first empty box (or the last one when complete). */
  override focus(options?: FocusOptions): void {
    this.cells[this.stop]?.focus(options);
  }

  /** Removes the whole code and focuses the first box. Does not emit events. */
  clear(): void {
    this.interact('clear');
    this.value = '';
    this.syncInputs();
    this.focus();
  }

  /** Sets the code from code; refused characters empty it. Emits no events. */
  setValue(value: string): void {
    this.value = value;
    this.syncInputs();
  }

  private interact(action: string): void {
    if (this.logEvents) this.log.push(action);
    if (this.log.length > 100) this.log.shift();
    this.emit<{ action: string }>('interaction', { action });
  }

  private applyPattern(): void {
    const presets = {
      otp: { length: 6, type: 'numeric' },
      pin: { length: 4, type: 'numeric', mask: '•' },
      verify: { length: 6, type: 'numeric', groups: '3-3' },
      key: {
        length: 16,
        type: 'alphanumeric',
        letterCase: 'upper',
        groups: '4-4-4-4',
      },
      pairing: { length: 6, type: 'alphanumeric', letterCase: 'upper' },
    } as const;
    const preset = presets[this.pattern as keyof typeof presets] as
      Record<string, string | number> | undefined;
    if (!preset) return;
    const attributes: Record<string, string> = { letterCase: 'case' };
    for (const [key, value] of Object.entries(preset)) {
      if (!this.hasAttribute(attributes[key] ?? key))
        (this as unknown as Record<string, string | number>)[key] = value;
    }
  }

  /** Whether the attempts are used up. */
  get lockedOut(): boolean {
    return this.attempts > 0 && this.used >= this.attempts;
  }

  /** Restarts the resend countdown. */
  restartResend(): void {
    this.resendLeft = Math.max(0, Math.trunc(Number(this.resendIn) || 0));
    this.startTimer();
  }

  /** Clears attempts, state and message so the user can try again. */
  reset(): void {
    this.used = 0;
    this.state = 'idle';
    this.gate = false;
    this.expiresLeft = Math.max(0, Math.trunc(Number(this.expiresIn) || 0));
    this.startTimer();
  }

  private startTimer(): void {
    this.endTimer();
    if (this.paused) return;
    if (this.resendLeft <= 0 && this.expiresLeft <= 0) return;
    const tick = (): void => {
      if (this.resendLeft > 0) this.resendLeft -= 1;
      if (this.expiresLeft > 0) {
        this.expiresLeft -= 1;
        if (this.expiresLeft === 0) {
          this.state = 'error';
          this.emit<WarPinInputValueDetail>('expire', { value: this.value });
        }
      }
      if (this.resendLeft <= 0 && this.expiresLeft <= 0) this.endTimer();
    };
    const clock = this.clock;
    if (clock) {
      const handle = clock.setInterval(tick, 1000);
      this.stopTimer = () => clock.clearInterval(handle);
    } else this.stopTimer = subscribePinInputTick(tick);
  }

  private endTimer(): void {
    this.stopTimer?.();
    this.stopTimer = undefined;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.unsubscribeMessages = onPinInputMessages(() => this.requestUpdate());
    if (this.hasUpdated) this.startTimer();
  }

  override disconnectedCallback(): void {
    this.unsubscribeMessages?.();
    super.disconnectedCallback();
    this.endTimer();
    clearTimeout(this.shakeTimer);
    this.shaking = false;
  }

  private async runComplete(value: string): Promise<void> {
    if (this.verify) {
      this.state = 'verifying';
      this.lastError = undefined;
      let ok = false;
      try {
        ok = await this.verify(value);
      } catch (error) {
        ok = false;
        this.lastError =
          error instanceof Error ? error.message : 'Verification failed';
        this.emit<{ message: string }>('error', { message: this.lastError });
      }
      this.state = ok ? 'success' : 'error';
    }
    if (this.autoSubmit && this.state !== 'error') this.form?.requestSubmit();
  }

  /** Selects the whole code; the next typed text, paste or delete replaces it. */
  selectAll(): void {
    if (this.single) this.cells[0]?.select();
    else if (this.chars.length > 0) this.allSelected = true;
    this.cells[this.single ? 0 : this.stop]?.focus();
  }

  /** Undoes the last change when `undoable` is on. */
  undo(): void {
    const previous = this.past.pop();
    if (previous === undefined) return;
    this.future.push(this.value);
    this.restore(previous);
  }

  /** Redoes the last undone change. */
  redo(): void {
    const next = this.future.pop();
    if (next === undefined) return;
    this.past = pushHistory(this.past, this.value, this.undoLimit);
    this.restore(next);
  }

  private restore(value: string): void {
    this.value = value;
    this.allSelected = false;
    this.emit<WarPinInputValueDetail>('change', { value });
    this.syncInputs();
    this.focusCell(Math.min(this.chars.length, this.count - 1));
  }

  private get count(): number {
    const length = Number(this.length);
    return clamp(
      Number.isFinite(length) ? Math.trunc(length) : 6,
      MIN_LENGTH,
      MAX_LENGTH,
    );
  }

  private get rules(): PinRules {
    return {
      type: enumOr(this.type, PIN_TYPES, 'numeric'),
      charset: this.charset ?? '',
      letterCase: enumOr(this.letterCase, PIN_CASES, 'preserve'),
      exclude: this.exclude ?? '',
    };
  }

  private get chars(): string[] {
    return Array.from(this.value);
  }

  private get single(): boolean {
    return enumOr(this.variant, PIN_VARIANTS, 'boxes') === 'single';
  }

  private get glyph(): string | undefined {
    if (this.mask === undefined || this.mask === 'false') return undefined;
    return Array.from(this.mask)[0] ?? '•';
  }

  private get masked(): boolean {
    return this.glyph !== undefined && !this.revealed;
  }

  private get locked(): boolean {
    return (
      this.disabled ||
      this.disabledByForm ||
      this.readonly ||
      this.lockedOut ||
      this.loading
    );
  }

  /** Index of the single tab stop: the first empty box, or the last one. */
  private get stop(): number {
    return Math.min(this.chars.length, this.count - 1);
  }

  /** Last box that can take focus. */
  private get reach(): number {
    return this.focusFirstEmpty ? this.stop : this.count - 1;
  }

  private boxDisabled(index: number): boolean {
    return parseIndexes(this.disabledBoxes).has(index + 1);
  }

  private get cells(): HTMLInputElement[] {
    return Array.from(
      this.renderRoot.querySelectorAll<HTMLInputElement>('[part=cell]'),
    );
  }

  private display(index: number): string {
    const char = this.chars[index] ?? '';
    if (char && this.masked) return this.glyph ?? char;
    return localizePinDigit(char, this.localize.locale, this.numberingSystem);
  }

  private syncInputs(): void {
    if (this.single) {
      const input = this.cells[0];
      if (input) input.value = this.value;
      return;
    }
    this.cells.forEach((input, index) => {
      input.value = this.display(index);
    });
  }

  protected override firstUpdated(changed: PropertyValues<this>): void {
    super.firstUpdated(changed);
    if (this.autoFocus && !this.locked) this.focus();
    if (!this.label.trim() && !this.hostLabel && !this.labelledBy)
      devWarn('war-pin-input', 'set label, aria-label or aria-labelledby.');
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('value') || changed.has('state')) this.trackChange();
    this.syncStates();
    if (changed.has('paused') && this.hasUpdated) this.startTimer();
    if (this.renderBudget > 0) {
      const ms = performance.now() - this.renderStart;
      if (ms > this.renderBudget)
        this.emit<{ ms: number; budget: number }>('perf', {
          ms,
          budget: this.renderBudget,
        });
    }
    const locale = this.localize.locale;
    if (this.lastLocale !== undefined && this.lastLocale !== locale) {
      this.syncInputs();
      this.emit<{ locale: string; direction: string }>('localechange', {
        locale,
        direction: this.localize.direction,
      });
    }
    this.lastLocale = locale;
    if (changed.has('fontScale') && this.fontScale !== 1)
      this.style.setProperty(
        '--war-pin-input-font-scale',
        String(this.fontScale),
      );
    if (changed.has('resendIn') || changed.has('expiresIn')) {
      this.resendLeft = Math.max(0, Math.trunc(Number(this.resendIn) || 0));
      this.expiresLeft = Math.max(0, Math.trunc(Number(this.expiresIn) || 0));
      this.startTimer();
    }
    if (changed.has('state') && this.state === 'error') {
      this.used += 1;
      this.gate = true;
      const behavior = this.errorBehavior;
      if (behavior === 'shake' || behavior === 'shake-clear') {
        this.shaking = true;
        this.shakeTimer = setTimeout(() => {
          this.shaking = false;
          this.requestUpdate();
        }, 400);
      }
      if (behavior === 'clear' || behavior === 'shake-clear') {
        this.value = '';
        this.syncInputs();
        this.focus();
      }
      if (this.lockedOut)
        this.emit<WarPinInputValueDetail>('lockout', { value: this.value });
    }
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (this.renderBudget > 0) this.renderStart = performance.now();
    this.renders += 1;
    if (changed.has('pattern')) this.applyPattern();
    if (changed.has('locale') && (this.locale || changed.get('locale'))) {
      if (this.locale) this.lang = this.locale;
      else this.removeAttribute('lang');
      this.localize.refresh();
    }
    if (
      this.defaultValue !== undefined &&
      !this.hasAttribute('value') &&
      !this.hasUpdated
    )
      this.value = this.defaultValue;
    const rules = [
      'value',
      'length',
      'type',
      'charset',
      'letterCase',
      'exclude',
    ] as const;
    if (rules.some((key) => changed.has(key))) {
      const { chars, rejected } = filterText(
        String(this.value ?? ''),
        this.rules,
      );
      this.value = rejected ? '' : chars.slice(0, this.count).join('');
    }
    this.internals?.setFormValue(
      this.disabled || this.disabledByForm ? null : this.value,
    );
    if (this.required && this.chars.length < this.count) {
      this.internals?.setValidity(
        this.chars.length === 0 ? { valueMissing: true } : { tooShort: true },
        this.t('pinIncomplete', { total: this.count }),
        this.cells[0],
      );
    } else this.internals?.setValidity({});
  }

  private focusCell(index: number): void {
    this.cells[clamp(index, 0, this.count - 1)]?.focus();
  }

  private commit(next: string[], focusIndex: number): void {
    const value = next.join('');
    if (value !== this.value) {
      const wasComplete = this.complete;
      if (this.undoable) {
        this.past = pushHistory(this.past, this.value, this.undoLimit);
        this.future = [];
      }
      this.value = value;
      this.emit<{ value: string; complete: boolean }>('input', {
        value,
        complete: this.complete,
      });
      this.emit<WarPinInputValueDetail>('change', { value });
      if (!wasComplete && this.complete) {
        this.emit<WarPinInputValueDetail>('complete', { value });
        this.interact('complete');
        if (this.validateOn === 'complete') this.gate = true;
        void this.runComplete(value);
      }
      if (this.validateOn === 'input') this.gate = true;
      if (this.state === 'error' || this.state === 'success')
        this.state = 'idle';
    }
    this.allSelected = false;
    this.syncInputs();
    this.focusCell(focusIndex);
  }

  private reject(): void {
    this.emit<WarPinInputRejectDetail>('reject', { reason: 'charset' });
    this.interact('reject');
  }

  /** Replaces the whole code with a pasted or autofilled text. */
  private setCode(text: string): void {
    const { chars, rejected } = filterText(
      normalizeDigits(text.slice(0, this.maxPaste)),
      this.rules,
    );
    if (rejected) {
      this.reject();
      this.syncInputs();
      if (this.autoFocus) this.focus();
      return;
    }
    const next = chars.slice(0, this.count);
    this.commit(next, Math.min(next.length, this.count - 1));
  }

  private typeAt(index: number, input: string): void {
    const text = normalizeDigits(input);
    const { chars, rejected } = filterText(text, this.rules);
    if (rejected) this.reject();
    if (chars.length > 1) return this.setCode(text);
    if (chars.length === 0) return this.syncInputs();
    const replaceAll = this.allSelected;
    const at = replaceAll ? 0 : Math.min(index, this.chars.length);
    const next = placeChars(
      replaceAll ? [] : this.chars,
      at,
      chars,
      this.overwrite,
      this.count,
    );
    this.commit(next, this.autoAdvance ? at + 1 : at);
  }

  private removeAt(index: number, focusIndex: number): void {
    const next = this.chars;
    next.splice(index, 1);
    this.commit(next, focusIndex);
  }

  private readonly handleCellInput = (event: Event, index: number): void => {
    if (this.composing) return;
    const input = event.target as HTMLInputElement;
    if (this.locked) return this.syncInputs();
    const old = this.display(index);
    const raw = input.value;
    if (raw === '' && this.allSelected) return this.commit([], 0);
    if (raw === '') return old ? this.removeAt(index, index) : undefined;
    let typed = raw;
    if (old && raw.length > old.length) {
      if (raw.startsWith(old)) typed = raw.slice(old.length);
      else if (raw.endsWith(old)) typed = raw.slice(0, raw.length - old.length);
    }
    this.typeAt(index, typed);
  };

  private readonly handleSingleInput = (event: Event): void => {
    if (this.composing) return;
    if (this.locked) return this.syncInputs();
    const { chars, rejected } = filterText(
      normalizeDigits((event.target as HTMLInputElement).value),
      this.rules,
    );
    if (rejected) this.reject();
    this.commit(chars.slice(0, this.count), this.count - 1);
    this.syncInputs();
  };

  private readonly handleCompositionEnd = (
    event: Event,
    index: number,
  ): void => {
    this.composing = false;
    if (this.single) this.handleSingleInput(event);
    else this.handleCellInput(event, index);
  };

  private readonly handlePaste = (event: ClipboardEvent): void => {
    event.preventDefault();
    this.interact('paste');
    if (this.locked) return;
    this.setCode(event.clipboardData?.getData('text') ?? '');
  };

  private readonly handleFocus = (event: FocusEvent, index: number): void => {
    if (this.single) return;
    if (this.focusFirstEmpty && index > this.stop)
      return this.focusCell(this.stop);
    (event.target as HTMLInputElement).select();
  };

  private readonly handleKeydown = (
    event: KeyboardEvent,
    index: number,
  ): void => {
    if (event.isComposing || event.altKey) return;
    if (event.ctrlKey || event.metaKey) return this.handleShortcut(event);
    const rtl = this.localize.direction === 'rtl';
    const last = this.reach;
    const move = (target: number): void => {
      event.preventDefault();
      this.allSelected = false;
      this.focusCell(Math.min(target, last));
    };
    const step = (direction: 1 | -1): void =>
      move(
        stepIndex(index, direction, last, this.wrap, (box) =>
          this.boxDisabled(box),
        ),
      );
    if (event.key === 'Home' && !this.single) return move(0);
    if (event.key === 'End' && !this.single) return move(last);
    if (this.single) return;
    if (event.key === 'ArrowLeft') return step(rtl ? 1 : -1);
    if (event.key === 'ArrowRight') return step(rtl ? -1 : 1);
    if (event.key !== 'Backspace' && event.key !== 'Delete') return;
    event.preventDefault();
    if (this.locked) return;
    if (this.allSelected) return this.commit([], 0);
    const length = this.chars.length;
    if (event.key === 'Delete') {
      if (index < length) this.removeAt(index, index);
    } else if (index < length) {
      this.removeAt(
        index,
        enumOr(this.backspace, PIN_BACKSPACE, 'back') === 'stay'
          ? index
          : Math.max(index - 1, 0),
      );
    } else if (length > 0) this.removeAt(length - 1, length - 1);
  };

  private handleShortcut(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    if (key === 'a') {
      event.preventDefault();
      this.selectAll();
    } else if (this.undoable && !this.locked && (key === 'z' || key === 'y')) {
      event.preventDefault();
      if (key === 'y' || event.shiftKey) this.redo();
      else this.undo();
    } else if (key === 'backspace' && !this.locked && !this.single) {
      event.preventDefault();
      this.commit([], 0);
    }
  }

  private readonly handleCopy = (event: ClipboardEvent): void => {
    if (this.single && this.allowCopy) return;
    event.preventDefault();
    if (!this.allowCopy || this.masked) return;
    event.clipboardData?.setData('text/plain', this.value);
    if (event.type === 'cut' && !this.locked) this.commit([], 0);
  };

  private readonly handleDrag = (event: DragEvent): void => {
    if (!this.allowCopy) event.preventDefault();
  };

  private readonly handleFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.renderRoot.contains(next)) {
      this.interact('blur');
      this.allSelected = false;
      if (this.validateOn === 'blur') this.gate = true;
    }
  };

  private get keyboard(): string {
    const hint = this.inputMode;
    if (hint && hint !== 'auto') return hint;
    return this.rules.type === 'numeric' ? 'numeric' : 'text';
  }

  /** Keys the component handles, for help screens. */
  get keymap(): readonly PinInputKey[] {
    return PIN_INPUT_KEYMAP;
  }

  /** Text form of the current state; never contains the code. */
  describe(): string {
    return describePinInput({
      length: this.count,
      filled: this.chars.length,
      masked: this.masked,
      state: this.state,
    });
  }

  /** Summary of what changed since the component was created. */
  describeChanges(): string {
    return summarizePinInputChanges(this.changeLog);
  }

  private idText(ids: string | null): string {
    const root = this.getRootNode() as Document | ShadowRoot;
    return (ids ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
  }

  private get accessibleName(): string {
    return (
      this.idText(this.labelledBy) ||
      this.hostLabel?.trim() ||
      this.label.trim() ||
      this.t('pinCode')
    );
  }

  private trackChange(): void {
    const entry = { filled: this.chars.length, state: this.state };
    const last = this.changeLog[this.changeLog.length - 1];
    if (last && last.filled === entry.filled && last.state === entry.state)
      return;
    this.changeLog = [...this.changeLog.slice(-49), entry];
    if (last && this.announce === 'all') this.live.announce(this.describe());
  }

  private pasteFromClipboard = async (): Promise<void> => {
    const text = await navigator.clipboard?.readText().catch(() => '');
    if (text && !this.locked) this.setCode(text);
  };

  private renderAssist() {
    const description = [this.describe(), this.idText(this.describedBy)]
      .filter(Boolean)
      .join(' ');
    const text = this.textAlternative;
    return html`<span class="sr" id="description">${description}</span>${
        text === 'visible' || text === 'hidden'
          ? html`<span part="text" class=${text === 'hidden' ? 'sr' : ''}
              >${this.describe()}</span
            >`
          : nothing
      }${
        this.tooltip && this.tooltipOpen
          ? html`<span part="tooltip" role="tooltip"
              ><slot name="tooltip">${this.tooltip}</slot></span
            >`
          : nothing
      }${
        this.keyboardAlternatives
          ? html`<button
                part="paste"
                type="button"
                ?disabled=${this.locked}
                @click=${this.pasteFromClipboard}
              >
                Paste code</button
              ><button
                part="clear"
                type="button"
                ?disabled=${this.locked}
                @click=${() => this.commit([], 0)}
              >
                Clear code
              </button>`
          : nothing
      }`;
  }

  private syncStates(): void {
    const filled = this.chars.length;
    const progress =
      filled === 0 ? 'empty' : this.complete ? 'complete' : 'partial';
    const current = this.state === 'idle' ? progress : this.state;
    this.dataset.state = current;
    const states = this.internals?.states;
    if (!states) return;
    for (const name of PIN_INPUT_STATES) {
      if (name === current || name === progress) states.add(name);
      else states.delete(name);
    }
  }

  private t(key: string, values?: MessageValues): string {
    const locale = this.localize.locale;
    const formatted = values
      ? Object.fromEntries(
          Object.entries(values).map(([name, value]) => [
            name,
            typeof value === 'number' && key === 'pinExpiresIn'
              ? formatPinInputNumber(value, locale, {
                  ...(this.numberingSystem
                    ? { numberingSystem: this.numberingSystem }
                    : {}),
                })
              : value,
          ]),
        )
      : undefined;
    const text =
      pinInputMessage(key, locale, formatted, this.messages) ??
      this.localize.message(key, formatted);
    return this.pseudoLocale ? pinInputPseudo(text) : text;
  }

  private get expiryText(): string {
    if (this.expiryFormat === 'time') {
      return formatPinInputTime(
        new Date(Date.now() + this.expiresLeft * 1000),
        this.localize.locale,
        { calendar: this.calendar, timeZone: this.timeZone },
      );
    }
    if (this.abbreviate)
      return formatPinInputNumber(this.expiresLeft, this.localize.locale, {
        style: 'unit',
        unit: 'second',
        unitDisplay: 'narrow',
      });
    return this.t('pinExpiresIn', { s: this.expiresLeft });
  }

  private renderAmount() {
    if (this.amount === undefined || !Number.isFinite(this.amount))
      return nothing;
    const options: Intl.NumberFormatOptions = this.currency
      ? { style: 'currency', currency: this.currency }
      : this.unit
        ? { style: 'unit', unit: this.unit }
        : {};
    return html`<bdi part="amount"
      >${formatPinInputNumber(this.amount, this.localize.locale, options)}</bdi
    >`;
  }

  /** Content-free event log, filled while `log-events` is on. */
  get eventLog(): readonly string[] {
    return [...this.log];
  }

  /** Message of the last verification failure. */
  get errorState(): string | undefined {
    return this.lastError;
  }

  /** Runs `verify` again for the current code. */
  async retry(): Promise<void> {
    if (!this.complete) return;
    this.state = 'idle';
    await this.runComplete(this.value);
  }

  /** Snapshot for tests; never contains the code. */
  getState(): PinInputSnapshot {
    return {
      length: this.count,
      filled: this.chars.length,
      state: this.state,
      disabled: this.disabled || this.disabledByForm,
      readonly: this.readonly,
      lockedOut: this.lockedOut,
      complete: this.complete,
    };
  }

  /** Local diagnostics; nothing is sent anywhere. */
  diagnostics(): { renders: number; timer: boolean; history: number } {
    return {
      renders: this.renders,
      timer: this.stopTimer !== undefined,
      history: this.past.length,
    };
  }

  /** Releases timers and history and removes the element. */
  destroy(): void {
    this.past = [];
    this.future = [];
    this.log.length = 0;
    this.remove();
  }

  /** Loads rarely used helpers on demand; undefined if loading fails. */
  async loadFeature(name: 'testing' | 'theme'): Promise<unknown> {
    try {
      return name === 'testing'
        ? await import('./pin-input-testing.js')
        : await import('./pin-input-theme.js');
    } catch {
      return undefined;
    }
  }

  private cellLabel(index: number): string {
    const key = this.rules.type === 'numeric' ? 'pinDigit' : 'pinCharacter';
    return this.t(key, { n: index + 1, total: this.count });
  }

  private renderCell(index: number) {
    const numeric = this.rules.type === 'numeric';
    return html`<input
      part="cell"
      data-testid=${this.testId ? `${this.testId}-${index}` : nothing}
      type="text"
      inputmode=${this.keyboard}
      pattern=${numeric && !this.numberingSystem ? '[0-9]*' : '.*'}
      autocomplete=${enumOr(this.autocomplete, PIN_AUTOCOMPLETE, 'one-time-code')}
      autocapitalize="off"
      autocorrect="off"
      spellcheck="false"
      aria-label=${this.cellLabel(index)}
      aria-required=${this.required ? 'true' : 'false'}
      tabindex=${this.tabMode === 'each' || index === this.stop ? 0 : -1}
      aria-description=${this.chars[index] ? 'filled' : 'empty'}
      ?data-mismatch=${index === Number(this.mismatchIndex)}
      aria-invalid=${this.state === 'error' || this.invalid ? 'true' : 'false'}
      ?data-selected=${this.allSelected && index < this.chars.length}
      ?disabled=${this.disabled || this.disabledByForm || this.boxDisabled(index)}
      ?readonly=${this.readonly || this.loading}
      .value=${live(this.display(index))}
      @input=${(event: Event) => this.handleCellInput(event, index)}
      @keydown=${(event: KeyboardEvent) => this.handleKeydown(event, index)}
      @focus=${(event: FocusEvent) => this.handleFocus(event, index)}
      @paste=${this.handlePaste}
      @copy=${this.handleCopy}
      @cut=${this.handleCopy}
      @dragstart=${this.handleDrag}
      @compositionstart=${() => (this.composing = true)}
      @compositionend=${(event: Event) => this.handleCompositionEnd(event, index)}
    />`;
  }

  private renderBoxes() {
    const sizes = parseGroups(this.groups, this.count) ?? [this.count];
    let index = 0;
    return sizes.map((size, group) => {
      const cells = Array.from({ length: size }, () =>
        this.renderCell(index++),
      );
      return html`${
          group > 0
            ? html`<span part="separator" aria-hidden="true"
                >${this.separator}</span
              >`
            : nothing
        }<span part="group">${cells}</span>`;
    });
  }

  private renderSingle() {
    const numeric = this.rules.type === 'numeric';
    return html`<input
      part="cell"
      data-single
      type=${this.masked ? 'password' : 'text'}
      inputmode=${this.keyboard}
      pattern=${numeric ? '[0-9]*' : '.*'}
      maxlength=${this.count}
      autocomplete=${enumOr(this.autocomplete, PIN_AUTOCOMPLETE, 'one-time-code')}
      autocapitalize="off"
      autocorrect="off"
      spellcheck="false"
      aria-label=${this.accessibleName}
      aria-required=${this.required ? 'true' : 'false'}
      style=${styleMap({ '--war-pin-length': String(this.count) })}
      ?disabled=${this.disabled || this.disabledByForm}
      ?readonly=${this.readonly}
      .value=${live(this.value)}
      @input=${this.handleSingleInput}
      @paste=${this.handlePaste}
      @copy=${this.handleCopy}
      @cut=${this.handleCopy}
      @dragstart=${this.handleDrag}
      @compositionstart=${() => (this.composing = true)}
      @compositionend=${(event: Event) => this.handleCompositionEnd(event, 0)}
    />`;
  }

  private renderMessage() {
    const gate = this.gate;
    let text = '';
    let isError = false;
    if (this.lockedOut) {
      text = this.t('pinLocked');
      isError = true;
    } else if (this.state === 'verifying') {
      text = this.t('pinVerifying');
    } else if (this.state === 'success') {
      text = this.t('pinVerified');
    } else if (
      this.state === 'error' &&
      this.expiresIn > 0 &&
      this.expiresLeft === 0
    ) {
      text = this.t('pinExpired');
      isError = true;
    } else if (this.error && gate) {
      text = this.error;
      isError = true;
    } else if (this.state === 'error') {
      text = this.t('pinWrong');
      isError = true;
    } else if (this.hint) text = this.hint;
    const extra: string[] = [];
    if (this.attempts > 0 && this.used > 0 && !this.lockedOut)
      extra.push(
        this.t('pinAttemptsLeft', {
          n: this.attempts - this.used,
        }),
      );
    if (this.expiresLeft > 0) extra.push(this.expiryText);
    const lines = [text, ...extra].filter(Boolean);
    return lines.length
      ? html`<span
          part="message"
          id="message"
          ?data-error=${isError}
          role=${isError ? 'alert' : 'status'}
          >${lines.join(' ')}</span
        >`
      : nothing;
  }

  private renderAlternative() {
    if (!this.alternative) return nothing;
    return html`<button
      part="alternative"
      type="button"
      ?disabled=${this.disabled || this.disabledByForm}
      @click=${() =>
        this.emit<WarPinInputValueDetail>('alternative', { value: this.value })}
    >
      ${this.alternative}
    </button>`;
  }

  private renderResend() {
    if (!(this.resendIn > 0)) return nothing;
    return html`<button
      part="resend"
      type="button"
      ?disabled=${this.resendLeft > 0 || this.lockedOut || this.disabled}
      @click=${() => {
        this.emit<WarPinInputValueDetail>('resend', { value: this.value });
        this.restartResend();
      }}
    >
      ${
        this.resendLeft > 0
          ? this.t('pinResendIn', { s: this.resendLeft })
          : this.t('pinResend')
      }
    </button>`;
  }

  override render() {
    const toggle =
      this.glyph !== undefined && this.revealable
        ? html`<button
            part="toggle"
            type="button"
            aria-pressed=${String(this.revealed)}
            ?disabled=${this.disabled || this.disabledByForm}
            @click=${() => (this.revealed = !this.revealed)}
          >
            ${this.t('pinReveal')}
          </button>`
        : nothing;
    return html`<slot name="label"></slot>
      <div
        part="base"
        ?data-shake=${this.shaking}
        aria-busy=${this.state === 'verifying' || this.loading ? 'true' : 'false'}
        data-testid=${this.testId || nothing}
        style=${styleMap({ '--war-pin-length': String(this.count) })}
        aria-describedby="description message"
        role="group"
        aria-label=${this.accessibleName}
        @focusin=${() => {
          if (this.showOnFocus) this.tooltipOpen = true;
          this.interact('focus');
        }}
        @focusout=${(event: FocusEvent) => {
          this.tooltipOpen = false;
          this.handleFocusOut(event);
        }}
        @pointerenter=${() => (this.tooltipOpen = true)}
        @pointerleave=${() => (this.tooltipOpen = false)}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'Escape') this.tooltipOpen = false;
        }}
      >
        ${this.single ? this.renderSingle() : this.renderBoxes()}${toggle}
      </div>
      ${
        this.chars.length === 0
          ? html`<slot name="empty"
              >${
                this.emptyText
                  ? html`<span part="empty">${this.emptyText}</span>`
                  : nothing
              }</slot
            >`
          : nothing
      }
      <slot name="hint"></slot>
      ${this.renderAmount()}${this.renderAssist()}${this.renderMessage()}${this.renderResend()}${this.renderAlternative()}`;
  }
}

defineWarElement('pin-input', WarPinInput);
