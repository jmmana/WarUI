import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import {
  colorScale,
  createTheme,
  themes,
  type PaletteName,
} from '@warlockcode/warui-themes';
import { devWarn } from '../../base/dev-warn.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { toneStyles } from '../../base/variants.js';
import {
  nextModel,
  parseCycle,
  serializeValue,
  stateOf,
  type SwitchModel,
  type WarSwitchState,
} from './switch-state.js';
import { warSwitchAdapters, type WarSwitchAdapter } from './switch-adapters.js';
import { pluralMessage, pseudoText, safeNumber } from './switch-format.js';
import { en as switchEnglish } from '@warlockcode/warui-core/i18n/messages/war-switch';
import { registerMessages } from '../../base/messages.js';

registerMessages('war-switch', 'en', switchEnglish);

export type {
  WarSwitchResolveMode,
  WarSwitchState,
  WarSwitchStep,
} from './switch-state.js';

let bulk = false;

/** One ResizeObserver shared by every switch that watches its width. */
let sizeObserver: ResizeObserver | undefined;
const sizeCallbacks = new WeakMap<Element, (width: number) => void>();
function watchSize(
  element: Element,
  callback: (width: number) => void,
): () => void {
  if (typeof ResizeObserver !== 'function') return () => {};
  sizeObserver ??= new ResizeObserver((entries) => {
    for (const entry of entries)
      sizeCallbacks.get(entry.target)?.(entry.contentRect.width);
  });
  sizeCallbacks.set(element, callback);
  sizeObserver.observe(element);
  return () => {
    sizeCallbacks.delete(element);
    sizeObserver?.unobserve(element);
  };
}

export type WarSwitchCause = 'pointer' | 'keyboard' | 'programmatic' | 'reset';
export interface WarSwitchChangeDetail {
  checked: boolean;
  indeterminate: boolean;
  state: WarSwitchState;
  /** Form text of the new state (empty when nothing is submitted). */
  value: string;
  /** The mapped value of the new state with its original type. */
  mapped: unknown;
  previousState: WarSwitchState;
  cause: WarSwitchCause;
}

const optional = {
  fromAttribute: (value: string | null) => value ?? undefined,
};
const optionalBoolean = {
  fromAttribute: (value: string | null) =>
    value === null ? undefined : value !== 'false',
};
const isUser = (cause: WarSwitchCause) =>
  cause === 'pointer' || cause === 'keyboard';

/**
 * A form-associated on/off switch with native-like semantics (`role="switch"`, `aria-checked`).
 *
 * User changes fire a cancelable `war-change` before they apply; programmatic calls (`toggle()`,
 * `setChecked()`, `reset()`) apply first and fire a non-cancelable `war-change` marked with its
 * `cause`. Assigning `checked` never fires an event.
 *
 * @tag war-switch
 * @attr {boolean} checked - Current state (property only after the user interacts).
 * @attr {boolean} default-checked - State restored by form reset.
 * @attr {boolean} indeterminate - Mixed state, exposed as `aria-checked="mixed"`.
 * @attr {boolean} tri-state - Clicks cycle through on, off and unset.
 * @attr {string} cycle - Cycle order such as `off on unset`.
 * @attr {'on'|'off'|'previous'} resolve-mode - What a click does to a mixed state.
 * @attr {string} value - Form value of the on state when `on-value` is not set.
 * @attr {string} on-value - Mapped value of the on state (any type as a property).
 * @attr {string} off-value - Mapped value of the off state; omitted means nothing is submitted.
 * @attr {string} unset-value - Mapped value of the mixed state.
 * @attr {string} name - Form field name.
 * @attr {boolean} disabled - Not focusable, not submitted.
 * @attr {boolean} readonly - Focusable but cannot be changed by the user.
 * @attr {string} reason - Why the switch is disabled or read-only.
 * @attr {boolean} show-reason - Shows the reason as visible text.
 * @attr {boolean} required - Must be on to be valid.
 * @attr {boolean} invalid - Forces the invalid look.
 * @attr {string} error - Custom error text (also a custom validity error).
 * @attr {'change'|'blur'|'submit'|'manual'} validate-on - When validation messages first appear.
 * @attr {boolean} controlled - The host owns `checked`; user changes only fire `war-change`.
 * @attr {string} group - Name of a shared value list.
 * @attr {string} group-label - Accessible description of the group.
 * @attr {'none'|'any'|'on'|'off'} confirm-change - Asks before user changes to that state.
 * @attr {string} confirm-message - Text of the confirmation prompt.
 * @attr {'sm'|'md'|'lg'} size - Control size.
 * @attr {'primary'|'neutral'|'success'|'warning'|'danger'|'info'} tone - Colour of the on state.
 * @attr {'off'|'state'|'verbose'} announce-level - How much is announced for changes.
 * @attr {boolean} text-alternative - Shows the text form of the state.
 * @attr {boolean} show-on-focus - Shows `tooltip` as visible content on focus and hover.
 * @attr {'auto'|'reduce'|'full'} motion - Overrides the reduced motion preference.
 * @attr {boolean} touch-targets - Enforces a 44px minimum target.
 * @fires {CustomEvent<{key:string;action:string}>} war-key - A mapped key was used.
 * @fires {CustomEvent<{message:string}>} war-announce - A (grouped) announcement was made.
 * @csspart text-alternative - Text form of the state.
 * @csspart tooltip - Focus and hover content.
 * @attr {'light'|'dark'|'auto'|'high-contrast'} theme - Theme of this switch; unset inherits.
 * @attr {string} brand - Brand colour as a hex string; builds a contrast-checked theme.
 * @attr {string} palette - Name of a colour palette for the on state.
 * @attr {number} font-scale - Multiplies the text size.
 * @attr {'boolean'|'number'|'yesno'|'onoff'} adapter - Data shape used by `toData()` and `fromData()`.
 * @attr {number} render-budget - Milliseconds one update may take.
 * @attr {number} max-points - Most history entries kept; older ones are summarised.
 * @attr {string} empty-content - Text used when no label is given.
 * @attr {'none'|'auto'} resize-mode - `auto` hides detail when narrower than `min-size`.
 * @attr {number} min-size - Width in pixels below which the switch is compact.
 * @attr {boolean} show-diagnostics - Shows render timings (off by default).
 * @fires {CustomEvent<{source:string;message:string;error:unknown}>} war-error - A hook or feature failed.
 * @fires {CustomEvent<{compact:boolean;width:number}>} war-resize - Compact mode changed.
 * @csspart error-state - Failure message with retry.
 * @csspart retry - Retry button.
 * @csspart diagnostics - Diagnostics panel.
 * @attr {number} count - A number shown next to the label, formatted for the locale.
 * @attr {string} numbering-system - Digit system such as `arab` or `thai`.
 * @attr {string} calendar - Calendar of dates such as `islamic` or `buddhist`.
 * @attr {'auto'|'ltr'|'rtl'} bidi - Direction of the isolated label.
 * @attr {number} amount - A currency or unit value shown next to the label.
 * @attr {string} currency - Currency code of `amount`.
 * @attr {string} unit - Unit of `amount` such as `kilometer`.
 * @attr {boolean} abbreviate - Uses compact notation.
 * @attr {boolean} pseudo-locale - Expands and marks translated text for layout testing.
 * @attr {'horizontal-tb'|'vertical-rl'|'vertical-lr'} writing-mode - Writing mode.
 * @attr {number} line-height - Line height of the texts.
 * @fires {CustomEvent<{locale:string}>} war-localechange - The `locale` changed.
 * @csspart meta - Formatted count and amount.
 * @slot description - Replaces the description text.
 * @slot help - Replaces the help text.
 * @slot - Label.
 * @fires {CustomEvent<{checked:boolean;indeterminate:boolean;state:'on'|'off'|'mixed';value:string;mapped:unknown;previousState:'on'|'off'|'mixed';cause:'pointer'|'keyboard'|'programmatic'|'reset'}>} war-change - Cancelable for user causes; carries the new state.
 * @fires {CustomEvent<{status:'requested'|'confirmed'|'canceled';checked:boolean;indeterminate:boolean}>} war-confirm - Confirmation prompt lifecycle.
 * @fires {CustomEvent<{group:string;values:string[];cause:'pointer'|'keyboard'|'programmatic'|'reset'}>} war-group-change - The value list of a group changed.
 * @csspart base - Native switch button.
 * @csspart track - Track.
 * @csspart thumb - Thumb.
 * @csspart label - Label wrapper.
 * @csspart reason - Visible reason.
 * @csspart error - Error text.
 * @csspart prompt - Confirmation prompt.
 * @csspart confirm - Confirm button.
 * @csspart cancel - Cancel button.
 * @cssprop --war-switch-track-off - Track colour when off.
 * @cssprop --war-switch-track-on - Track colour when on.
 * @cssprop --war-switch-thumb - Thumb colour.
 */
export class WarSwitch extends WarElement {
  static readonly formAssociated = true;
  static override shadowRootOptions = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };
  static override properties = {
    checked: { type: Boolean },
    defaultChecked: {
      attribute: 'default-checked',
      converter: optionalBoolean,
    },
    indeterminate: { type: Boolean, reflect: true },
    triState: { type: Boolean, attribute: 'tri-state', reflect: true },
    cycle: {},
    resolveMode: { attribute: 'resolve-mode' },
    value: {},
    onValue: { attribute: 'on-value', converter: optional },
    offValue: { attribute: 'off-value', converter: optional },
    unsetValue: { attribute: 'unset-value', converter: optional },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    reason: {},
    showReason: { type: Boolean, attribute: 'show-reason' },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    error: {},
    validateOn: { attribute: 'validate-on' },
    controlled: { type: Boolean, reflect: true },
    group: { reflect: true },
    groupLabel: { attribute: 'group-label' },
    confirmChange: { attribute: 'confirm-change' },
    confirmMessage: { attribute: 'confirm-message' },
    confirmHandler: { attribute: false },
    size: { reflect: true },
    tone: { reflect: true },
    density: { reflect: true },
    onLabel: { attribute: 'on-label' },
    offLabel: { attribute: 'off-label' },
    onIcon: { attribute: 'on-icon' },
    offIcon: { attribute: 'off-icon' },
    labelPosition: { attribute: 'label-position', reflect: true },
    description: {},
    color: {},
    shape: { reflect: true },
    thumbTemplate: { attribute: false },
    loading: { type: Boolean, reflect: true },
    variant: { reflect: true },
    options: {},
    animation: { reflect: true },
    duration: { type: Number },
    tooltip: {},
    helpText: { attribute: 'help-text' },
    legend: {},
    master: { type: Boolean, reflect: true },
    dependsOn: { attribute: 'depends-on' },
    exclusive: { type: Boolean, reflect: true },
    presets: { attribute: false },
    filter: {},
    showModified: { type: Boolean, attribute: 'show-modified' },
    modifiedLabel: { attribute: 'modified-label' },
    locked: { type: Boolean, reflect: true },
    lockReason: { attribute: 'lock-reason' },
    schedule: {},
    autoOff: { type: Number, attribute: 'auto-off' },
    autosave: {},
    submitAs: { attribute: 'submit-as' },
    pattern: { reflect: true },
    conflict: {},
    trackHistory: { type: Boolean, attribute: 'track-history' },
    testing: { type: Boolean, reflect: true },
    persistKey: { attribute: 'persist-key' },
    syncTabs: { type: Boolean, attribute: 'sync-tabs' },
    offlineQueue: { type: Boolean, attribute: 'offline-queue' },
    optimistic: { type: Boolean },
    ssr: { type: Boolean, reflect: true },
    progressive: { type: Boolean },
    conflictRule: { attribute: 'conflict-rule' },
    updatedAt: { type: Number, attribute: 'updated-at' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    print: { converter: { fromAttribute: (v: string | null) => v !== 'false' } },
    failSafe: { attribute: 'fail-safe' },
    timeZone: { attribute: 'time-zone' },
    locale: {},
    partsShown: { state: true },
    keymap: {},
    enterToggles: { type: Boolean, attribute: 'enter-toggles' },
    draggable: { type: Boolean },
    flickVelocity: { type: Number, attribute: 'flick-velocity' },
    holdToToggle: { type: Boolean, attribute: 'hold-to-toggle' },
    holdDuration: { type: Number, attribute: 'hold-duration' },
    debounce: { type: Number },
    lock: { type: Number },
    beforeChange: { attribute: false },
    states: { type: Boolean },
    haptics: { type: Boolean },
    sound: { type: Boolean },
    shortcut: {},
    touchTarget: { type: Number, attribute: 'touch-target' },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    emptyContent: { attribute: 'empty-content' },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    showDiagnostics: { type: Boolean, attribute: 'show-diagnostics' },
    clock: { attribute: false },
    errorState: { state: true },
    adapter: {},
    customAdapter: { attribute: false },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    count: { type: Number },
    countForms: { attribute: false },
    dateFormat: { attribute: false },
    calendar: {},
    numberingSystem: { attribute: 'numbering-system' },
    bidi: { reflect: true },
    amount: { type: Number },
    currency: {},
    unit: {},
    collator: { attribute: false },
    abbreviate: { type: Boolean },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    theme: { reflect: true },
    brand: {},
    palette: {},
    fontScale: { type: Number, attribute: 'font-scale' },
    tokens: { attribute: false },
    announceLevel: { attribute: 'announce-level' },
    textAlternative: { type: Boolean, attribute: 'text-alternative' },
    showOnFocus: { type: Boolean, attribute: 'show-on-focus' },
    motion: { reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    tooltipOpen: { state: true },
    formDisabled: { state: true },
    shown: { state: true },
    pending: { state: true },
    announcement: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    toneStyles('switch'),
    css`
      :host([data-hover]) [part='track'] {
        filter: brightness(0.95);
      }
      :host([data-pressed]) [part='thumb'] {
        transform: scale(0.92);
      }
      :host([data-holding]) [part='track'] {
        outline: 2px solid var(--war-switch-fill);
        outline-offset: 2px;
        transition: outline-color var(--war-switch-hold, 600ms);
      }
      :host([data-pending]) {
        opacity: 0.7;
      }
      [part='base'] {
        min-block-size: var(--war-switch-touch-target, 0);
        min-inline-size: var(--war-switch-touch-target, 0);
        touch-action: pan-y;
      }
      :host {
        display: inline-block;
        --war-switch-fill: var(--war-color-primary);
        --war-switch-text: var(--war-color-on-primary);
        --war-switch-height: 1.5rem;
      }
      :host([size='sm']) {
        --war-switch-height: 1.125rem;
      }
      :host([size='lg']) {
        --war-switch-height: 1.875rem;
      }
      :host([density='compact']) {
        --war-switch-height: 1.125rem;
      }
      :host([density='spacious']) {
        --war-switch-height: 2.25rem;
      }
      :host([shape='square']) [part='track'],
      :host([shape='square']) [part='thumb'] {
        border-radius: 0;
      }
      :host([shape='rounded']) [part='track'] {
        border-radius: 6px;
      }
      :host([shape='rounded']) [part='thumb'] {
        border-radius: 4px;
      }
      :host([animation='none']) {
        --war-switch-duration: 0;
      }
      :host([animation='fade']) [part='thumb'] {
        transition: opacity calc(var(--war-switch-duration, 120) * 1ms);
      }
      :host([label-position='start']) [part='base'] {
        flex-direction: row-reverse;
      }
      :host([label-position='top']) [part='base'] {
        flex-direction: column-reverse;
        align-items: flex-start;
      }
      :host([label-position='bottom']) [part='base'] {
        flex-direction: column;
        align-items: flex-start;
      }
      [part='track-label'] {
        position: absolute;
        inset-block: 0;
        display: flex;
        align-items: center;
        padding-inline: 0.35em;
        font-size: calc(var(--war-switch-height) * 0.45);
        pointer-events: none;
      }
      [part='track-label'].on {
        inset-inline-start: 0;
      }
      [part='track-label'].off {
        inset-inline-end: 0;
      }
      [part='track'].labelled {
        inline-size: calc(var(--war-switch-height) * 2.8);
      }
      [part='spinner'] {
        inline-size: 1em;
        block-size: 1em;
        border: 2px solid currentColor;
        border-inline-end-color: transparent;
        border-radius: 50%;
        animation: war-switch-spin 700ms linear infinite;
      }
      @keyframes war-switch-spin {
        to {
          transform: rotate(360deg);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        [part='spinner'] {
          animation-duration: 2s;
        }
      }
      [part='print'] {
        display: none;
      }
      @media print {
        [part='print'] {
          display: inline;
          margin-inline-start: 0.5em;
          font-weight: 600;
        }
        [part='track'] {
          border-color: CanvasText;
          print-color-adjust: exact;
        }
      }
      :host([variant='cell']) {
        display: inline-flex;
        justify-content: center;
        inline-size: 100%;
      }
      :host([variant='cell']) [part='label'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      :host([variant='row']) {
        display: block;
      }
      :host([variant='row']) [part='base'] {
        inline-size: 100%;
        justify-content: space-between;
        flex-direction: row-reverse;
        padding: var(--war-space-sm);
        border-bottom: var(--war-border-width) solid var(--war-color-border);
      }
      [part='segments'] {
        display: inline-flex;
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: 6px;
        overflow: hidden;
      }
      [part='segment'] {
        padding: 0.25em 0.75em;
      }
      [part='segment'][data-active] {
        background: var(--war-switch-track-on, var(--war-switch-fill));
        color: var(--war-switch-text);
      }
      [part='description'],
      [part='help'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      :host([data-filtered-out]) {
        display: none;
      }
      [part='legend'] {
        display: block;
        font-weight: 600;
      }
      [part='modified'],
      [part='lock'] {
        font-size: var(--war-font-size-sm);
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-sm);
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      [part='track'] {
        position: relative;
        flex: none;
        inline-size: calc(var(--war-switch-height) * 1.8);
        block-size: var(--war-switch-height);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: 999px;
        background: var(--war-switch-track-off, var(--war-color-surface));
        transition: background calc(var(--war-switch-duration, 120) * 1ms);
      }
      [part='thumb'] {
        position: absolute;
        inset-block: 2px;
        inset-inline-start: 2px;
        aspect-ratio: 1;
        border-radius: 50%;
        background: var(--war-switch-thumb, var(--war-color-border));
        transition: inset-inline-start calc(var(--war-switch-duration, 120) * 1ms);
        display: grid;
        place-items: center;
        font-size: calc(var(--war-switch-height) * 0.6);
        line-height: 1;
        overflow: hidden;
      }
      [aria-checked='true'] [part='track'] {
        background: var(--war-switch-track-on, var(--war-switch-fill));
        border-color: var(--war-switch-fill);
      }
      [aria-checked='true'] [part='thumb'] {
        inset-inline-start: calc(100% - var(--war-switch-height) + 2px);
        background: var(--war-switch-thumb, var(--war-switch-text));
      }
      [aria-checked='mixed'] [part='thumb'] {
        inset-inline-start: calc(50% - (var(--war-switch-height) - 4px) / 2);
        border-radius: 2px;
      }
      :host([readonly]) [part='track'] {
        border-style: dashed;
      }
      :host([readonly]) [part='base'] {
        cursor: default;
      }
      :host([disabled]) [part='base'],
      [part='base']:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      :host([invalid]) [part='track'],
      [part='base'][aria-invalid='true'] [part='track'] {
        border-color: var(--war-color-danger);
      }
      [part='error'] {
        color: var(--war-color-danger);
        font-size: var(--war-font-size-sm);
      }
      [part='reason'] {
        font-size: var(--war-font-size-sm);
      }
      [part='prompt'] {
        display: flex;
        gap: var(--war-space-sm);
        align-items: center;
        margin-block-start: var(--war-space-xs);
      }
      .visually-hidden {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (forced-colors: active) {
        [part='track'] {
          border-color: ButtonText;
        }
        [part='thumb'] {
          background: ButtonText;
        }
        [aria-checked='true'] [part='track'] {
          background: Highlight;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) * {
          transition: none !important;
        }
      }
      :host([motion='reduce']) * {
        transition: none !important;
        animation: none !important;
      }
      :host([theme]) {
        color: var(--war-color-on-surface);
        background: var(--war-color-surface);
      }
      :host([theme='high-contrast']) [part='track'] {
        border-width: calc(var(--war-border-width) * 2);
      }
      :host([theme='high-contrast']) [part='base']:focus-visible {
        outline-width: 4px;
      }
      [part='label'],
      [part='description'],
      [part='help'] {
        font-family: var(--war-font-family, inherit);
        font-size: calc(1em * var(--war-switch-font-scale, 1));
      }
      [part='track-label'] {
        font-variant-numeric: tabular-nums;
      }
      [part='label'] {
        unicode-bidi: isolate;
      }
      [part='meta'] {
        display: block;
        font-size: var(--war-font-size-sm);
        unicode-bidi: isolate;
      }
      :host([data-writing^='vertical']) [part='base'],
      :host([data-writing^='vertical']) [part='label'] {
        writing-mode: var(--war-switch-writing-mode);
      }
      :host([data-compact]) [part='description'],
      :host([data-compact]) [part='help'],
      :host([data-compact]) [part='meta'] {
        display: none;
      }
      [part='error-state'] {
        display: block;
        color: var(--war-color-danger);
      }
      [part='diagnostics'] {
        display: block;
        font-family: monospace;
        font-size: var(--war-font-size-sm);
      }
      [part='base']:focus-visible {
        outline: 2px solid var(--war-color-focus-ring);
        outline-offset: 2px;
      }
      :host([touch-targets]) [part='base'] {
        min-block-size: max(44px, var(--war-switch-touch-target, 0px));
        min-inline-size: 44px;
      }
      [part='text-alternative'],
      [part='tooltip'] {
        display: block;
        font-size: var(--war-font-size-sm);
      }
      [part='tooltip'] {
        border: var(--war-border-width) solid var(--war-color-border);
        padding: var(--war-space-xs);
        max-inline-size: 20rem;
      }
    `,
  ];

  declare checked: boolean;
  declare defaultChecked: boolean | undefined;
  declare indeterminate: boolean;
  declare triState: boolean;
  declare cycle: string;
  declare resolveMode: 'on' | 'off' | 'previous';
  declare value: string;
  declare onValue: unknown;
  declare offValue: unknown;
  declare unsetValue: unknown;
  declare name: string;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare reason: string;
  declare showReason: boolean;
  declare required: boolean;
  declare invalid: boolean;
  declare error: string;
  declare validateOn: 'change' | 'blur' | 'submit' | 'manual';
  declare controlled: boolean;
  declare group: string;
  declare groupLabel: string;
  declare confirmChange: 'none' | 'any' | 'on' | 'off';
  declare confirmMessage: string;
  declare confirmHandler:
    | ((detail: {
        checked: boolean;
        indeterminate: boolean;
        state: 'on' | 'off' | 'mixed';
      }) => boolean | Promise<boolean>)
    | undefined;
  /** Comma list of toggle keys: `space`, `enter`, `arrows`. */
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare onLabel: string;
  declare offLabel: string;
  declare onIcon: string;
  declare offIcon: string;
  declare labelPosition: 'start' | 'end' | 'top' | 'bottom';
  declare description: string;
  declare color: string;
  declare shape: 'pill' | 'square' | 'rounded';
  declare thumbTemplate: ((state: string) => string) | undefined;
  declare loading: boolean;
  declare variant: 'switch' | 'row' | 'segmented' | 'cell';
  /** Two comma-separated option labels for the segmented variant (off, on). */
  declare options: string;
  declare animation: 'none' | 'slide' | 'fade';
  declare duration: number;
  declare tooltip: string;
  declare helpText: string;
  declare legend: string;
  declare master: boolean;
  declare dependsOn: string;
  declare exclusive: boolean;
  declare presets:
    | { [name: string]: { [member: string]: boolean } }
    | undefined;
  declare filter: string;
  declare showModified: boolean;
  declare modifiedLabel: string;
  declare locked: boolean;
  declare lockReason: string;
  declare schedule: string;
  declare autoOff: number;
  declare autosave: string;
  declare submitAs: 'mapped' | 'boolean' | 'onoff';
  declare pattern: '' | 'theme' | 'consent' | 'flags' | 'permissions' | 'device';
  declare conflict: 'server' | 'local' | 'ask';
  declare trackHistory: boolean;
  declare testing: boolean;
  declare persistKey: string;
  declare syncTabs: boolean;
  declare offlineQueue: boolean;
  declare optimistic: boolean;
  declare ssr: boolean;
  declare progressive: boolean;
  declare conflictRule: 'stored' | 'default' | 'newest';
  declare updatedAt: number;
  declare lazyParts: boolean;
  declare print: boolean;
  declare failSafe: '' | 'on' | 'off';
  declare timeZone: string;
  declare locale: string;
  declare private partsShown: boolean;
  declare keymap: string;
  declare enterToggles: boolean;
  declare draggable: boolean;
  declare flickVelocity: number;
  declare holdToToggle: boolean;
  declare holdDuration: number;
  declare debounce: number;
  declare lock: number;
  declare beforeChange:
    | ((detail: WarSwitchChangeDetail) => boolean | Promise<boolean>)
    | undefined;
  declare states: boolean;
  declare haptics: boolean;
  declare sound: boolean;
  declare shortcut: string;
  declare touchTarget: number;
  declare size: 'sm' | 'md' | 'lg';
  declare tone:
    'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  declare renderBudget: number;
  declare maxPoints: number;
  declare emptyContent: string;
  declare resizeMode: 'none' | 'auto';
  declare minSize: number;
  declare showDiagnostics: boolean;
  /** Replaces the system time, for deterministic tests. */
  declare clock: (() => number) | undefined;
  declare private errorState: string;
  declare adapter: 'boolean' | 'number' | 'yesno' | 'onoff';
  /** A custom adapter; wins over `adapter`. */
  declare customAdapter:
    | {
        toModel(data: unknown): boolean;
        fromModel(checked: boolean): unknown;
      }
    | undefined;
  /** Per-instance message overrides; missing keys use the catalog. */
  declare messages: { [key: string]: string } | undefined;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare count: number | undefined;
  /** Plural templates of `count`; `#` is the number. */
  declare countForms: { [category: string]: string } | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare calendar: string;
  declare numberingSystem: string;
  declare bidi: 'auto' | 'ltr' | 'rtl';
  declare amount: number | undefined;
  declare currency: string;
  declare unit: string;
  declare collator: Intl.CollatorOptions | undefined;
  declare abbreviate: boolean;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  declare lineHeight: number;
  declare theme: '' | 'light' | 'dark' | 'auto' | 'high-contrast';
  declare brand: string;
  declare palette: string;
  declare fontScale: number;
  declare tokens: { [name: string]: string } | undefined;
  declare announceLevel: 'off' | 'state' | 'verbose';
  declare textAlternative: boolean;
  declare showOnFocus: boolean;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  declare private tooltipOpen: boolean;
  declare private formDisabled: boolean;
  declare private shown: boolean;
  declare private pending:
    (SwitchModel & { cause: WarSwitchCause }) | undefined;
  declare private announcement: string;

  readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private readonly i18n = new LocalizeController(this);
  #baseline: SwitchModel | undefined;
  #changed = false;
  #touched = false;
  #busy = false;
  #queue: { checked: boolean; at: number }[] = [];
  #optimisticInfo: WarSwitchChangeDetail | undefined;
  #restoring = false;
  #log: { at: number; from: WarSwitchState; to: WarSwitchState; cause: string }[] = [];
  #stats = { changes: 0, pointer: 0, keyboard: 0, programmatic: 0, reset: 0, lastChangeAt: 0 };
  #remote: boolean | undefined;
  #scheduleTimer: ReturnType<typeof setTimeout> | undefined;
  #autoOffTimer: ReturnType<typeof setTimeout> | undefined;
  #last = 0;
  #lockedUntil = 0;
  #suppressClick = false;
  #holdTimer: ReturnType<typeof setTimeout> | undefined;
  #dragStart: { x: number; t: number; moved: boolean } | undefined;
  #warned = false;
  #unnamedWarned = false;
  #announceQueue: string[] = [];
  #announceTimer: ReturnType<typeof setTimeout> | undefined;
  #seen: WarSwitchState | undefined;
  #applied: { [name: string]: string } = {};
  #scheme: MediaQueryList | undefined;
  #perf = { renders: 0, lastRenderMs: 0, maxRenderMs: 0, overBudget: 0 };
  #startedAt = 0;
  #paused = false;
  #dropped = 0;
  #events: { type: string; at: number }[] = [];
  #unwatch: (() => void) | undefined;
  #features = new Map<string, Promise<unknown>>();

  static override get observedAttributes(): string[] {
    return [
      ...super.observedAttributes,
      'aria-label',
      'aria-labelledby',
      'aria-describedby',
    ];
  }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    super.attributeChangedCallback(name, old, value);
    if (name.startsWith('aria-')) this.requestUpdate();
  }

  constructor() {
    super();
    this.checked = false;
    this.indeterminate = false;
    this.triState = false;
    this.cycle = '';
    this.resolveMode = 'on';
    this.value = '';
    this.name = '';
    this.disabled = false;
    this.readOnly = false;
    this.reason = '';
    this.showReason = false;
    this.required = false;
    this.invalid = false;
    this.error = '';
    this.validateOn = 'change';
    this.controlled = false;
    this.group = '';
    this.groupLabel = '';
    this.confirmChange = 'none';
    this.confirmMessage = '';
    this.size = 'md';
    this.tone = 'primary';
    this.density = 'comfortable';
    this.onLabel = '';
    this.offLabel = '';
    this.onIcon = '';
    this.offIcon = '';
    this.labelPosition = 'end';
    this.description = '';
    this.color = '';
    this.shape = 'pill';
    this.thumbTemplate = undefined;
    this.loading = false;
    this.variant = 'switch';
    this.options = '';
    this.animation = 'slide';
    this.duration = 120;
    this.tooltip = '';
    this.helpText = '';
    this.legend = '';
    this.master = false;
    this.dependsOn = '';
    this.exclusive = false;
    this.presets = undefined;
    this.filter = '';
    this.showModified = false;
    this.modifiedLabel = 'Modified';
    this.locked = false;
    this.lockReason = '';
    this.schedule = '';
    this.autoOff = 0;
    this.autosave = '';
    this.submitAs = 'mapped';
    this.pattern = '';
    this.conflict = 'server';
    this.trackHistory = false;
    this.testing = false;
    this.persistKey = '';
    this.syncTabs = false;
    this.offlineQueue = false;
    this.optimistic = false;
    this.ssr = false;
    this.progressive = false;
    this.conflictRule = 'stored';
    this.updatedAt = 0;
    this.lazyParts = false;
    this.print = true;
    this.failSafe = '';
    this.timeZone = '';
    this.locale = '';
    this.partsShown = true;
    this.keymap = 'space,enter';
    this.enterToggles = true;
    this.draggable = false;
    this.flickVelocity = 0;
    this.holdToToggle = false;
    this.holdDuration = 600;
    this.debounce = 0;
    this.lock = 0;
    this.beforeChange = undefined;
    this.states = true;
    this.haptics = false;
    this.sound = false;
    this.shortcut = '';
    this.touchTarget = 0;
    this.renderBudget = 4;
    this.maxPoints = 100;
    this.emptyContent = '';
    this.resizeMode = 'none';
    this.minSize = 160;
    this.showDiagnostics = false;
    this.clock = undefined;
    this.errorState = '';
    this.adapter = 'boolean';
    this.customAdapter = undefined;
    this.messages = undefined;
    this.numberFormat = undefined;
    this.count = undefined;
    this.countForms = undefined;
    this.dateFormat = undefined;
    this.calendar = '';
    this.numberingSystem = '';
    this.bidi = 'auto';
    this.amount = undefined;
    this.currency = '';
    this.unit = '';
    this.collator = undefined;
    this.abbreviate = false;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.theme = '';
    this.brand = '';
    this.palette = '';
    this.fontScale = 1;
    this.tokens = undefined;
    this.announceLevel = 'state';
    this.textAlternative = false;
    this.showOnFocus = false;
    this.motion = 'auto';
    this.touchTargets = false;
    this.tooltipOpen = false;
    this.formDisabled = false;
    this.shown = false;
    this.pending = undefined;
    this.announcement = '';
  }

  // ---- public read-only state -------------------------------------------------

  /** `on`, `off` or `mixed`. */
  get state(): WarSwitchState {
    return stateOf(this.model);
  }
  /** Mapped value of the current state, with its original type. */
  get currentValue(): unknown {
    return this.mapped(this.state);
  }
  /** True when the state differs from the default state. */
  get dirty(): boolean {
    const base = this.#baseline ?? this.model;
    return (
      base.checked !== this.checked || base.indeterminate !== this.indeterminate
    );
  }
  get pristine(): boolean {
    return !this.dirty;
  }
  /** True once the switch has lost focus. */
  get touched(): boolean {
    return this.#touched;
  }
  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }
  get labels(): NodeList {
    return this.internals?.labels ?? ([] as unknown as NodeList);
  }
  get validity(): ValidityState {
    return this.internals?.validity as ValidityState;
  }
  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }
  get willValidate(): boolean {
    return this.internals?.willValidate ?? false;
  }
  get effectivelyDisabled(): boolean {
    return this.disabled || this.formDisabled || this.dependencyOff();
  }
  /** Values of the checked switches that share this switch's `group`, in document order. */
  get groupValues(): string[] {
    const values: string[] = [];
    for (const member of this.members()) {
      const text = serializeValue(member.mapped('on'));
      if (member.state === 'on' && text !== null && !values.includes(text))
        values.push(text);
    }
    return values;
  }

  private get model(): SwitchModel {
    return { checked: !!this.checked, indeterminate: !!this.indeterminate };
  }

  private get button(): HTMLButtonElement | null {
    return this.shadowRoot?.querySelector('button[role="switch"]') ?? null;
  }

  private mapped(state: WarSwitchState): unknown {
    if (state === 'on')
      return this.onValue !== undefined ? this.onValue : this.value || 'on';
    return state === 'off' ? this.offValue : this.unsetValue;
  }

  private members(): WarSwitch[] {
    if (!this.group) return [];
    const root = this.getRootNode() as ParentNode;
    if (typeof root.querySelectorAll !== 'function') return [this];
    return [...root.querySelectorAll(this.localName)].filter(
      (node): node is WarSwitch =>
        node instanceof WarSwitch &&
        node.group === this.group &&
        node.form === this.form,
    );
  }

  // ---- programmatic API ---------------------------------------------------------

  private recordChange(from: WarSwitchState, cause: WarSwitchCause): void {
    const to = this.state;
    if (this.trackHistory)
      this.#log.push({ at: this.now(), from, to, cause });
    while (this.#log.length > Math.max(1, this.maxPoints)) {
      this.#log.shift();
      this.#dropped += 1;
    }
    this.#stats.changes += 1;
    this.#stats.lastChangeAt = this.now();
    if (cause === 'pointer') this.#stats.pointer += 1;
    else if (cause === 'keyboard') this.#stats.keyboard += 1;
    else if (cause === 'reset') this.#stats.reset += 1;
    else this.#stats.programmatic += 1;
    this.emit('interaction', { cause, from, to, stats: { ...this.#stats } });
  }

  private applyPattern(): void {
    const presets: { [key: string]: { on?: string; off?: string; unset?: string; tri?: boolean } } = {
      theme: { on: 'dark', off: 'light', unset: 'system', tri: true },
      consent: { on: 'granted', off: 'denied' },
      flags: { on: 'enabled', off: 'disabled' },
      permissions: { on: 'allow', off: 'deny' },
      device: { on: 'connected', off: 'disconnected' },
    };
    const preset = presets[this.pattern];
    if (!preset) return;
    if (this.onValue === undefined) this.onValue = preset.on;
    if (this.offValue === undefined) this.offValue = preset.off;
    if (preset.tri && this.unsetValue === undefined) {
      this.unsetValue = preset.unset;
      this.triState = true;
      if (!this.cycle) this.cycle = 'off on unset';
    }
  }

  private lazyHidden(): boolean {
    return this.lazyParts && !this.partsShown;
  }

  private printText(): string {
    return this.msg(
      this.state === 'on'
        ? 'switchOnText'
        : this.state === 'off'
          ? 'switchOffText'
          : 'switchMixedText',
    );
  }

  private differsFromDefault(): boolean {
    const base = this.#baseline;
    return (
      !!base &&
      (base.checked !== this.checked || base.indeterminate !== this.indeterminate)
    );
  }

  private dependencyOff(): boolean {
    if (!this.dependsOn) return false;
    const root = this.getRootNode() as Document | ShadowRoot;
    const target = root.getElementById?.(this.dependsOn);
    return target instanceof WarSwitch && target.state !== 'on';
  }

  /** Switches that can be bulk-changed: not locked, disabled or read-only. */
  private editable(): WarSwitch[] {
    const list = this.group ? this.members() : [this];
    return list.filter((m) => !m.locked && !m.disabled && !m.readOnly);
  }

  private bulkSet(targets: WarSwitch[], value: (m: WarSwitch) => boolean): void {
    bulk = true;
    try {
      for (const m of targets) m.setChecked(value(m));
    } finally {
      bulk = false;
    }
    this.syncMaster();
  }

  private verify(
    info: WarSwitchChangeDetail,
    before: { checked: boolean; indeterminate: boolean },
  ): void {
    const rollback = (): void => {
      this.checked = before.checked;
      this.indeterminate = before.indeterminate;
      if (this.failSafe) this.checked = this.failSafe === 'on';
      this.emit('rollback', { state: this.state, attempted: info.state });
    };
    let result: boolean | Promise<boolean>;
    try {
      result = this.beforeChange?.(info) ?? true;
    } catch (error) {
      this.fail('beforeChange', error);
      rollback();
      return;
    }
    void Promise.resolve(result).then(
      (ok) => {
        if (ok !== true) rollback();
      },
      (error: unknown) => {
        this.fail('beforeChange', error);
        rollback();
      },
    );
  }

  /** Changes made while offline and not yet synced. */
  get queue(): readonly { checked: boolean; at: number }[] {
    return [...this.#queue];
  }

  /** Emits `war-sync` for every queued change and clears the queue. */
  flushQueue(): number {
    const items = this.#queue.splice(0);
    for (const item of items) this.emit('sync', item);
    return items.length;
  }

  /** Current states of the group (or this switch) keyed by name, as plain data. */
  exportState(): { [name: string]: WarSwitchState } {
    const out: { [name: string]: WarSwitchState } = {};
    for (const m of this.group ? this.members() : [this])
      if (m.name) out[m.name] = m.state;
    return out;
  }

  /** Applies an exported state; unknown names and invalid values are skipped. Returns the applied count. */
  importState(data: unknown): number {
    if (typeof data !== 'object' || data === null) return 0;
    let applied = 0;
    for (const m of this.group ? this.members() : [this]) {
      const value = (data as { [name: string]: unknown })[m.name];
      if (value === 'on' || value === 'off' || value === 'mixed') {
        m.setChecked(value === 'mixed' ? 'mixed' : value === 'on');
        applied += 1;
      }
    }
    return applied;
  }

  /** The schedule formatted for `timeZone` and `locale`. */
  getScheduleText(): string {
    const at = Date.parse(this.schedule);
    if (!this.schedule || !Number.isFinite(at)) return '';
    const options: Intl.DateTimeFormatOptions = {
      ...(this.dateFormat ?? { dateStyle: 'medium', timeStyle: 'short' }),
      ...(this.timeZone ? { timeZone: this.timeZone } : {}),
      ...(this.calendar ? { calendar: this.calendar } : {}),
      ...(this.numberingSystem
        ? { numberingSystem: this.numberingSystem }
        : {}),
    };
    let text: string;
    try {
      text = new Intl.DateTimeFormat(this.activeLocale, options).format(at);
    } catch {
      text = new Intl.DateTimeFormat('en').format(at);
    }
    return this.msg('switchScheduledFor', { when: text });
  }

  private stored(): { c: boolean; i: boolean; t: number } | undefined {
    if (!this.persistKey) return undefined;
    try {
      const raw = localStorage.getItem(this.persistKey);
      if (raw === null) return undefined;
      const data = JSON.parse(raw) as { c?: unknown; i?: unknown; t?: unknown };
      if (typeof data.c !== 'boolean') throw new Error('bad state');
      return { c: data.c, i: data.i === true, t: Number(data.t) || 0 };
    } catch {
      if (this.failSafe) {
        this.checked = this.failSafe === 'on';
        this.emit('failsafe', { state: this.state });
      }
      return undefined;
    }
  }

  private restore(): void {
    const saved = this.stored();
    if (!saved) return;
    const useIt =
      this.conflictRule === 'default'
        ? false
        : this.conflictRule === 'newest'
          ? saved.t >= this.updatedAt
          : true;
    if (!useIt) return;
    this.#restoring = true;
    this.checked = saved.c;
    this.indeterminate = saved.i;
    this.#restoring = false;
  }

  private persist(): void {
    if (!this.persistKey || this.#restoring) return;
    try {
      localStorage.setItem(
        this.persistKey,
        JSON.stringify({ c: this.checked, i: this.indeterminate, t: this.now() }),
      );
    } catch {
      /* storage may be unavailable */
    }
  }

  private readonly onStorage = (event: StorageEvent): void => {
    if (!this.syncTabs || !this.persistKey || event.key !== this.persistKey) return;
    this.restore();
    this.emit('tab-sync', { state: this.state });
  };

  private readonly onOnline = (): void => {
    if (this.offlineQueue) this.flushQueue();
  };

  /** Applies a server value; `conflict` decides what happens when the user already changed it. */
  applyRemote(checked: boolean): 'applied' | 'kept' | 'pending' {
    const local = this.dirty && this.checked !== checked;
    if (!local || this.conflict === 'server') {
      this.setChecked(checked);
      return 'applied';
    }
    this.emit('conflict', { local: this.checked, remote: checked });
    if (this.conflict === 'ask') {
      this.#remote = checked;
      this.toggleAttribute('data-conflict', true);
      return 'pending';
    }
    return 'kept';
  }

  /** Settles a pending conflict by taking the server value or keeping the local one. */
  resolveConflict(useRemote: boolean): void {
    const remote = this.#remote;
    this.#remote = undefined;
    this.toggleAttribute('data-conflict', false);
    if (useRemote && remote !== undefined) this.setChecked(remote);
  }

  /** Recorded state changes while `trackHistory` is on. */
  get history(): readonly { at: number; from: WarSwitchState; to: WarSwitchState; cause: string }[] {
    return [...this.#log];
  }

  /** Reverts the most recent recorded change. Returns whether something was undone. */
  undo(): boolean {
    const last = this.#log.pop();
    if (!last) return false;
    const untrack = this.trackHistory;
    this.trackHistory = false;
    this.setChecked(last.from === 'mixed' ? 'mixed' : last.from === 'on');
    this.trackHistory = untrack;
    return true;
  }

  /** Sets every editable switch of the group; without a value it inverts the majority. */
  bulkToggle(value?: boolean): void {
    const targets = this.editable().filter((m) => !m.master);
    const next = value ?? targets.filter((m) => m.checked).length * 2 < targets.length;
    this.bulkSet(targets, () => next);
  }

  /** Local counters of interactions; nothing is sent anywhere. */
  getStats(): { changes: number; pointer: number; keyboard: number; programmatic: number; reset: number; lastChangeAt: number } {
    return { ...this.#stats };
  }

  /** A plain snapshot of everything a test needs to assert on. */
  getState(): {
    state: WarSwitchState;
    checked: boolean;
    indeterminate: boolean;
    value: string;
    disabled: boolean;
    readOnly: boolean;
    locked: boolean;
    loading: boolean;
    dirty: boolean;
    valid: boolean;
  } {
    return {
      state: this.state,
      checked: this.checked,
      indeterminate: this.indeterminate,
      value: serializeValue(this.mapped(this.state)) ?? '',
      disabled: this.effectivelyDisabled,
      readOnly: this.readOnly,
      locked: this.locked,
      loading: this.loading,
      dirty: this.dirty,
      valid: !this.missing && !this.error && !this.invalid,
    };
  }

  /** Turns every editable switch of the group on. */
  selectAll(): void {
    this.bulkSet(this.editable().filter((m) => !m.master), () => true);
  }
  /** Turns every editable switch of the group off. */
  clearAll(): void {
    this.bulkSet(this.editable().filter((m) => !m.master), () => false);
  }
  /** Applies `{ [name]: boolean }` to the group members with that `name`. */
  apply(values: { [name: string]: boolean }): void {
    this.bulkSet(
      this.editable().filter((m) => m.name in values),
      (m) => values[m.name] === true,
    );
  }
  /** Applies one of the `presets` by name; returns whether it exists. */
  applyPreset(name: string): boolean {
    const preset = this.presets?.[name];
    if (!preset) return false;
    this.apply(preset);
    return true;
  }

  private syncMaster(): void {
    const members = this.group ? this.members() : [];
    const master = members.find((m) => m.master);
    if (!master) return;
    const others = members.filter((m) => !m.master);
    const on = others.filter((m) => m.checked).length;
    master.checked = others.length > 0 && on === others.length;
    master.indeterminate = on > 0 && on < others.length;
  }

  /** Group, dependency, exclusivity, autosave and auto-off rules after a state was applied. */
  private afterApply(): void {
    const root = this.getRootNode() as ParentNode;
    if (this.id && typeof root.querySelectorAll === 'function')
      for (const node of root.querySelectorAll(this.localName))
        if (node instanceof WarSwitch && node.dependsOn === this.id) {
          if (this.state !== 'on') node.checked = false;
          node.requestUpdate();
        }
    this.persist();
    if (this.offlineQueue && typeof navigator !== 'undefined' && navigator.onLine === false)
      this.#queue.push({ checked: this.checked, at: this.now() });
    if (this.autosave) {
      try {
        localStorage.setItem(this.autosave, String(this.checked));
      } catch {
        /* storage may be unavailable */
      }
    }
    clearTimeout(this.#autoOffTimer);
    if (this.checked && this.autoOff > 0)
      this.#autoOffTimer = setTimeout(() => this.setChecked(false), this.autoOff);
    if (bulk || !this.group) return;
    if (this.master) {
      this.bulkSet(
        this.editable().filter((m) => !m.master),
        () => this.checked,
      );
      return;
    }
    if (this.exclusive && this.checked)
      this.bulkSet(
        this.members().filter((m) => m !== this && m.exclusive && m.checked),
        () => false,
      );
    else this.syncMaster();
  }

  /** Flips the switch (or advances the cycle) from code; fires `war-change` with cause `programmatic`. */
  toggle(): boolean {
    return this.commit(this.next(), 'programmatic');
  }

  /**
   * Sets the state from code and fires `war-change` with cause `programmatic` when it changed.
   * Accepts a boolean or `'mixed'`; anything else is ignored. Returns whether the state changed.
   */
  setChecked(checked: boolean | 'mixed'): boolean {
    if (checked === 'mixed')
      return this.commit(
        { checked: this.checked, indeterminate: true },
        'programmatic',
      );
    if (typeof checked !== 'boolean') return false;
    return this.commit({ checked, indeterminate: false }, 'programmatic');
  }

  /** Restores the default state and clears dirty, touched and validation flags; one `war-change` if the state changed. */
  reset(): void {
    const base = this.#baseline ?? this.model;
    this.#changed = false;
    this.#touched = false;
    this.shown = false;
    this.commit(base, 'reset');
  }

  override focus(options?: FocusOptions): void {
    (this.button ?? this).focus(options);
  }

  override blur(): void {
    this.button?.blur();
  }

  /** Shows validation now and returns whether the switch is valid. */
  validate(): boolean {
    this.shown = true;
    return this.internals?.checkValidity() ?? true;
  }

  checkValidity(): boolean {
    return this.internals?.checkValidity() ?? true;
  }

  reportValidity(): boolean {
    this.shown = true;
    return this.internals?.reportValidity() ?? true;
  }

  setCustomValidity(message: string): void {
    this.error = String(message);
  }

  // ---- performance and reliability ---------------------------------------------

  private now(): number {
    return this.clock ? this.clock() : globalThis.Date.now();
  }

  /** Local render timings; nothing leaves the page. */
  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    maxRenderMs: number;
    overBudget: number;
  } {
    return { ...this.#perf };
  }

  /** The state combinations a visual regression run should cover. */
  static get referenceStates(): {
    name: string;
    checked?: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    loading?: boolean;
    invalid?: boolean;
  }[] {
    return [
      { name: 'off' },
      { name: 'on', checked: true },
      { name: 'mixed', indeterminate: true },
      { name: 'disabled', disabled: true },
      { name: 'readonly', checked: true, readOnly: true },
      { name: 'loading', loading: true },
      { name: 'invalid', invalid: true },
    ];
  }

  /** The retained history plus how many older entries were summarised away. */
  historySummary(): { kept: number; summarised: number } {
    return { kept: this.#log.length, summarised: this.#dropped };
  }

  /** Defers rendering until `resume()`; state and events keep working. */
  pause(): void {
    this.#paused = true;
  }

  resume(): void {
    this.#paused = false;
    this.requestUpdate();
  }

  protected override shouldUpdate(): boolean {
    return !this.#paused;
  }

  /** Removes the element and releases timers and observers. */
  destroy(): void {
    this.#events = [];
    this.#log = [];
    this.#features.clear();
    this.remove();
  }

  /** Loads an optional feature once; a failure is reported and can be retried. */
  loadFeature(name: string, loader: () => Promise<unknown>): Promise<unknown> {
    let pending = this.#features.get(name);
    if (!pending) {
      this.toggleAttribute('data-loading-feature', true);
      pending = loader().then(
        (feature) => {
          this.toggleAttribute('data-loading-feature', false);
          return feature;
        },
        (error: unknown) => {
          this.toggleAttribute('data-loading-feature', false);
          this.#features.delete(name);
          this.fail(name, error);
          return undefined;
        },
      );
      this.#features.set(name, pending);
    }
    return pending;
  }

  private fail(source: string, error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    this.errorState = message;
    this.emit('error', { source, message, error });
  }

  /** The message of the last failure, or an empty string. */
  get failure(): string {
    return this.errorState;
  }

  /** Clears the failure and performs the user change again. */
  retry(): void {
    this.errorState = '';
    void this.request('pointer');
  }

  /** `war-*` events fired while `testing` is on. */
  get eventLog(): readonly { type: string; at: number }[] {
    return [...this.#events];
  }

  override dispatchEvent(event: Event): boolean {
    if (this.testing && event.type.startsWith('war-')) {
      this.#events.push({ type: event.type, at: this.now() });
      if (this.#events.length > 100) this.#events.shift();
    }
    return super.dispatchEvent(event);
  }

  // ---- data adapters -----------------------------------------------------------

  private get activeAdapter(): WarSwitchAdapter {
    return (
      this.customAdapter ??
      warSwitchAdapters[this.adapter] ??
      warSwitchAdapters.boolean
    );
  }

  /** The state in the shape of the adapter. */
  toData(): unknown {
    return this.activeAdapter.fromModel(this.checked);
  }

  /** Sets the state from application data; fires `war-change` as programmatic. */
  fromData(data: unknown): boolean {
    return this.setChecked(this.activeAdapter.toModel(data));
  }

  // ---- internationalization ----------------------------------------------------

  private get activeLocale(): string {
    return this.locale || this.i18n.locale;
  }

  private msg(key: string, values?: { [name: string]: string }): string {
    const own = this.messages?.[key];
    const text = own
      ? own.replace(/\{(\w+)\}/g, (all, name: string) => values?.[name] ?? all)
      : this.i18n.message(key, values);
    return this.pseudoLocale ? pseudoText(text) : text;
  }

  /** Merges message overrides; keys that are not given keep falling back. */
  setMessages(messages: { [key: string]: string }): void {
    this.messages = { ...this.messages, ...messages };
  }

  private numberOptions(
    extra: Intl.NumberFormatOptions = {},
  ): Intl.NumberFormatOptions {
    return {
      ...(this.abbreviate ? { notation: 'compact' as const } : {}),
      ...(this.numberingSystem
        ? { numberingSystem: this.numberingSystem }
        : {}),
      ...extra,
      ...this.numberFormat,
    };
  }

  /** `count` in words and `amount` with its currency or unit, for the active locale. */
  get formattedValues(): string {
    const parts: string[] = [];
    const locale = this.activeLocale;
    if (this.count !== undefined && Number.isFinite(this.count)) {
      const number = safeNumber(this.count, locale, this.numberOptions());
      parts.push(
        this.countForms
          ? pluralMessage(this.countForms, this.count, locale, number)
          : number,
      );
    }
    if (this.amount !== undefined && Number.isFinite(this.amount))
      parts.push(
        safeNumber(
          this.amount,
          locale,
          this.numberOptions(
            this.currency
              ? { style: 'currency', currency: this.currency }
              : this.unit
                ? { style: 'unit', unit: this.unit }
                : {},
          ),
        ),
      );
    return parts.join(' · ');
  }

  /** Labels of the group (or this switch) in the order of the locale. */
  sortedLabels(): string[] {
    const labels = (this.group ? this.members() : [this]).map(
      (m) => m.accessibleName,
    );
    return labels.sort(
      new Intl.Collator(this.activeLocale, this.collator).compare,
    );
  }

  // ---- theming ---------------------------------------------------------------------

  private readonly onScheme = (): void => this.applyTheme();

  private themeTokens(): { [name: string]: string } {
    const result: { [name: string]: string } = {};
    const dark = this.#scheme?.matches === true;
    const name = this.theme === 'auto' ? (dark ? 'dark' : 'light') : this.theme;
    const colors = name
      ? (themes as { [theme: string]: { [token: string]: string } })[name]
      : undefined;
    for (const [token, value] of Object.entries(colors ?? {}))
      result[`--war-color-${token}`] = value;
    try {
      if (this.brand)
        Object.assign(
          result,
          createTheme({
            color: this.brand,
            scheme: name === 'dark' ? 'dark' : 'light',
          }).tokens,
        );
      if (this.palette) {
        const scale = colorScale(this.palette as PaletteName, 5);
        const index = this.group ? this.itemInfo().position - 1 : 3;
        result['--war-switch-track-on'] = scale[index % scale.length] ?? '';
      }
    } catch (error) {
      devWarn('war-switch', String(error));
    }
    if (this.color) result['--war-switch-track-on'] = this.color;
    if (this.fontScale !== 1 && this.fontScale > 0)
      result['--war-switch-font-scale'] = String(this.fontScale);
    for (const [token, value] of Object.entries(this.tokens ?? {}))
      if (token.startsWith('--war-')) result[token] = value;
    return result;
  }

  private applyTheme(): void {
    const next = this.themeTokens();
    for (const token of Object.keys(this.#applied))
      if (!(token in next)) this.style.removeProperty(token);
    for (const [token, value] of Object.entries(next))
      this.style.setProperty(token, value);
    this.#applied = next;
  }

  /** Every design token in effect on this switch, as plain name and value pairs. */
  exportTokens(): { [name: string]: string } {
    const computed = getComputedStyle(this);
    const result: { [name: string]: string } = {};
    for (const name of [
      '--war-switch-track-off',
      '--war-switch-track-on',
      '--war-switch-thumb',
      '--war-switch-fill',
      '--war-switch-text',
      '--war-switch-height',
      '--war-switch-duration',
      '--war-switch-touch-target',
      '--war-switch-font-scale',
      '--war-color-primary',
      '--war-color-on-primary',
      '--war-color-surface',
      '--war-color-border',
      '--war-color-danger',
      '--war-font-family',
    ]) {
      const value =
        this.#applied[name] ?? computed.getPropertyValue(name).trim();
      if (value) result[name] = value;
    }
    return { ...result, ...this.#applied };
  }

  // ---- accessibility ---------------------------------------------------------------

  private referencedText(attribute: string): string {
    const root = this.getRootNode() as Partial<Document>;
    return (this.getAttribute(attribute) ?? '')
      .split(/\s+/)
      .map((id) => (id ? root.getElementById?.(id)?.textContent?.trim() : ''))
      .filter(Boolean)
      .join(' ');
  }

  /** The computed accessible name: `aria-labelledby`, `aria-label`, then the label content. */
  get accessibleName(): string {
    return (
      this.referencedText('aria-labelledby') ||
      this.getAttribute('aria-label')?.trim() ||
      this.textContent?.trim() ||
      ''
    );
  }

  private stateText(): string {
    return this.msg(
      this.state === 'on'
        ? 'switchOn'
        : this.state === 'off'
          ? 'switchOff'
          : 'switchMixed',
    );
  }

  /** The text alternative: name, state and any description, reason or error. */
  describe(): string {
    return [
      `${this.accessibleName}: ${this.stateText()}`,
      this.description,
      this.reason,
      this.error,
      this.referencedText('aria-describedby'),
    ]
      .filter(Boolean)
      .join('. ');
  }

  /** Name, value and position of this switch inside its group. */
  itemInfo(): { name: string; value: string; position: number; size: number } {
    const items = (this.group ? this.members() : [this]).filter(
      (m) => !m.hidden && !m.hasAttribute('data-filtered-out'),
    );
    return {
      name: this.accessibleName,
      value: this.state,
      position: items.indexOf(this) + 1,
      size: items.length,
    };
  }

  /** Every key this switch responds to, for help screens. */
  keyMap(): { key: string; action: string }[] {
    const keys = this.keymap.split(',').map((k) => k.trim().toLowerCase());
    const list: { key: string; action: string }[] = [];
    if (keys.includes('space')) list.push({ key: 'Space', action: 'toggle' });
    if (keys.includes('enter') && this.enterToggles)
      list.push({ key: 'Enter', action: 'toggle' });
    if (keys.includes('arrows'))
      list.push(
        { key: 'ArrowRight', action: this.rtl ? 'off' : 'on' },
        { key: 'ArrowLeft', action: this.rtl ? 'on' : 'off' },
      );
    if (this.shortcut) list.push({ key: this.shortcut, action: 'toggle' });
    if (this.showOnFocus) list.push({ key: 'Escape', action: 'dismiss' });
    list.push({ key: 'Tab', action: 'move focus' });
    return list;
  }

  /** The keyboard path for every pointer gesture that is turned on. */
  get keyboardAlternatives(): { pointer: string; keyboard: string }[] {
    const toggle =
      this.keyMap().find((k) => k.action === 'toggle')?.key ??
      'ArrowLeft / ArrowRight';
    const list = [{ pointer: 'click', keyboard: toggle }];
    if (this.draggable || this.flickVelocity > 0)
      list.push({ pointer: 'drag or flick', keyboard: toggle });
    if (this.holdToToggle)
      list.push({ pointer: 'press and hold', keyboard: toggle });
    return list;
  }

  /** Announces text politely; messages sent in the same burst are grouped. */
  announce(message: string): void {
    if (this.announceLevel === 'off' || !message) return;
    this.#announceQueue.push(message);
    clearTimeout(this.#announceTimer);
    this.#announceTimer = setTimeout(() => {
      const queue = this.#announceQueue.splice(0);
      this.announcement =
        queue.length > 1
          ? `${queue.at(-1)} (${queue.length})`
          : (queue[0] ?? '');
      this.emit('announce', { message: this.announcement });
    }, 100);
  }

  /** Summary of what changed since the last call (empty change says so). */
  describeChanges(): string {
    const before = this.#seen ?? stateOf(this.#baseline ?? this.model);
    this.#seen = this.state;
    const summary =
      before === this.state
        ? this.msg('switchNoChange')
        : this.msg('switchChanged', {
            name: this.accessibleName,
            from: before,
            to: this.state,
          });
    this.announce(summary);
    return summary;
  }

  /** The latest change in words, without consuming it. */
  get changeSummary(): string {
    const before = this.#seen ?? stateOf(this.#baseline ?? this.model);
    return before === this.state ? '' : `${before} → ${this.state}`;
  }

  // ---- form callbacks -------------------------------------------------------------

  formResetCallback(): void {
    this.reset();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (state === 'on' || state === 'off' || state === 'mixed') {
      this.checked = state === 'on' || (state === 'mixed' && this.checked);
      this.indeterminate = state === 'mixed';
    }
  }

  // ---- state machine ----------------------------------------------------------------

  private next(): SwitchModel {
    return nextModel(this.model, {
      triState: this.triState,
      cycle: parseCycle(this.cycle),
      resolveMode: (['on', 'off', 'previous'] as const).includes(
        this.resolveMode,
      )
        ? this.resolveMode
        : 'on',
    });
  }

  private detail(
    next: SwitchModel,
    cause: WarSwitchCause,
  ): WarSwitchChangeDetail {
    const state = stateOf(next);
    const mapped = this.mapped(state);
    return {
      checked: next.checked,
      indeterminate: next.indeterminate,
      state,
      value: serializeValue(mapped) ?? '',
      mapped,
      previousState: this.state,
      cause,
    };
  }

  /** Applies a model. User causes ask first (cancelable) and never apply in controlled mode. */
  private commit(next: SwitchModel, cause: WarSwitchCause): boolean {
    const same =
      next.checked === this.checked &&
      next.indeterminate === this.indeterminate;
    if (same) return false;
    const detail = this.detail(next, cause);
    if (isUser(cause)) {
      if (!this.emit('change', detail, { cancelable: true })) return false;
      if (this.controlled) return false;
    }
    this.checked = next.checked;
    this.indeterminate = next.indeterminate;
    this.#changed = true;
    if (this.validateOn === 'change') this.shown = true;
    if (!isUser(cause)) {
      this.announceState(cause === 'reset' ? 'reset' : 'change');
      this.emit('change', detail);
    }
    if (this.group)
      this.emit('group-change', {
        group: this.group,
        values: this.groupValues,
        cause,
      });
    this.recordChange(detail.previousState, cause);
    this.afterApply();
    return true;
  }

  private announceState(kind: 'reset' | 'change'): void {
    if (this.announceLevel === 'off' || this.shadowRoot?.activeElement) return;
    const state = this.msg(
      this.state === 'on'
        ? 'switchOn'
        : this.state === 'off'
          ? 'switchOff'
          : 'switchMixed',
    );
    const text =
      kind === 'reset' ? this.msg('switchReset', { state }) : state;
    this.announcement =
      this.announceLevel === 'verbose'
        ? `${this.accessibleName}: ${text}`
        : text;
    this.emit('announce', { message: this.announcement });
  }

  private needsConfirm(next: SwitchModel): boolean {
    const mode = this.confirmChange;
    if (mode === 'any') return true;
    if (mode === 'on') return next.checked && !next.indeterminate;
    if (mode === 'off') return !next.checked && !next.indeterminate;
    return false;
  }

  /** Debounce, lock, `beforechange` and the async `beforeChange` hook; true when the change may proceed. */
  private gate(
    next: SwitchModel,
    cause: WarSwitchCause,
  ): boolean | Promise<boolean> {
    const now = this.now();
    if (now < this.#lockedUntil) return false;
    if (this.debounce > 0 && now - this.#last < this.debounce) return false;
    const info = this.detail(next, cause);
    if (!this.emit('beforechange', info, { cancelable: true })) return false;
    const proceed = (): boolean => {
      this.#last = this.now();
      if (this.lock > 0) this.#lockedUntil = this.#last + this.lock;
      return true;
    };
    if (typeof this.beforeChange !== 'function') return proceed();
    if (this.optimistic) {
      this.#optimisticInfo = info;
      return proceed();
    }
    this.#busy = true;
    this.toggleAttribute('data-pending', true);
    return (async () => {
      let ok = false;
      try {
        ok = (await this.beforeChange?.(info)) === true;
      } catch (error) {
        this.fail('beforeChange', error);
        ok = false;
      }
      this.#busy = false;
      this.toggleAttribute('data-pending', false);
      return ok && proceed();
    })();
  }

  private feedback(): void {
    if (this.haptics && typeof navigator.vibrate === 'function')
      navigator.vibrate(10);
    if (this.sound) {
      try {
        const Ctx = (globalThis as { AudioContext?: typeof AudioContext })
          .AudioContext;
        if (Ctx) {
          const ctx = new Ctx();
          const osc = ctx.createOscillator();
          osc.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.04);
        }
      } catch {
        /* sound is best effort */
      }
    }
    this.emit('feedback', { haptics: this.haptics, sound: this.sound });
  }

  private async request(
    cause: WarSwitchCause,
    forced?: SwitchModel,
  ): Promise<void> {
    if (
      this.effectivelyDisabled ||
      this.readOnly ||
      this.locked ||
      this.loading ||
      this.pending ||
      this.#busy
    )
      return;
    this.errorState = '';
    const next = forced ?? this.next();
    if (
      forced &&
      forced.checked === this.checked &&
      forced.indeterminate === this.indeterminate
    )
      return;
    const allowed = this.gate(next, cause);
    if (!(typeof allowed === 'boolean' ? allowed : await allowed)) return;
    if (this.haptics || this.sound) this.feedback();
    if (!this.needsConfirm(next)) {
      const before = { checked: this.checked, indeterminate: this.indeterminate };
      const optimistic = this.#optimisticInfo;
      this.#optimisticInfo = undefined;
      if (this.commit(next, cause) && optimistic) this.verify(optimistic, before);
      return;
    }
    const info = this.detail(next, cause);
    const requested = {
      checked: next.checked,
      indeterminate: next.indeterminate,
    };
    this.emit('confirm', { status: 'requested', ...requested });
    if (this.confirmHandler) {
      this.#busy = true;
      let accepted = false;
      try {
        accepted = (await this.confirmHandler(info)) === true;
      } catch (error) {
        this.fail('confirmHandler', error);
        accepted = false;
      }
      this.#busy = false;
      this.settle(accepted, next, cause);
      return;
    }
    this.pending = { ...next, cause };
    await this.updateComplete;
    this.shadowRoot?.querySelector<HTMLElement>('[part="cancel"]')?.focus();
  }

  private settle(accepted: boolean, next: SwitchModel, cause: WarSwitchCause) {
    this.emit('confirm', {
      status: accepted ? 'confirmed' : 'canceled',
      checked: next.checked,
      indeterminate: next.indeterminate,
    });
    if (accepted) this.commit(next, cause);
  }

  private answer(accepted: boolean): void {
    const pending = this.pending;
    if (!pending) return;
    this.pending = undefined;
    this.settle(accepted, pending, pending.cause);
    void this.updateComplete.then(() => this.button?.focus());
  }

  // ---- lifecycle ----------------------------------------------------------------------

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('invalid', this.onInvalid);
    document.addEventListener('keydown', this.onShortcut);
    window.addEventListener('storage', this.onStorage);
    window.addEventListener('online', this.onOnline);
    this.#scheme = window.matchMedia?.('(prefers-color-scheme: dark)');
    this.#scheme?.addEventListener?.('change', this.onScheme);
    this.adoptFallback();
    if (this.hasUpdated && this.resizeMode === 'auto') this.watchWidth();
    this.restore();
    if (this.autosave) {
      try {
        const saved = localStorage.getItem(this.autosave);
        if (saved === 'true' || saved === 'false') this.checked = saved === 'true';
      } catch {
        /* storage may be unavailable */
      }
    }
  }

  override disconnectedCallback(): void {
    this.removeEventListener('invalid', this.onInvalid);
    document.removeEventListener('keydown', this.onShortcut);
    window.removeEventListener('storage', this.onStorage);
    window.removeEventListener('online', this.onOnline);
    this.#scheme?.removeEventListener?.('change', this.onScheme);
    clearTimeout(this.#holdTimer);
    clearTimeout(this.#scheduleTimer);
    clearTimeout(this.#autoOffTimer);
    clearTimeout(this.#announceTimer);
    this.#unwatch?.();
    this.#unwatch = undefined;
    super.disconnectedCallback();
  }

  private watchWidth(): void {
    this.#unwatch?.();
    this.#unwatch = undefined;
    if (this.resizeMode !== 'auto') {
      this.toggleAttribute('data-compact', false);
      return;
    }
    this.#unwatch = watchSize(this.parentElement ?? this, (width) => {
      // Hidden containers report zero width and need no work.
      if (width === 0) return;
      const compact = width < this.minSize;
      if (compact === this.hasAttribute('data-compact')) return;
      this.toggleAttribute('data-compact', compact);
      this.emit('resize', { compact, width });
    });
  }

  /** Takes over a server-rendered native checkbox when `progressive`. */
  private adoptFallback(): void {
    if (!this.progressive) return;
    const fallback = this.querySelector<HTMLInputElement>(
      'input[type="checkbox"][data-fallback]',
    );
    if (!fallback) return;
    this.checked = fallback.checked;
    if (!this.name) this.name = fallback.name;
    if (fallback.disabled) this.disabled = true;
    fallback.remove();
  }

  private readonly onInvalid = (): void => {
    if (this.validateOn !== 'manual') this.shown = true;
  };

  protected override willUpdate(changed: PropertyValues): void {
    this.#startedAt = performance.now();
    super.willUpdate(changed);
    if (changed.has('pattern')) this.applyPattern();
    if (changed.has('lazyParts')) this.partsShown = !this.lazyParts;
    if (!this.#baseline) {
      this.adoptFallback();
      this.#baseline = {
        checked: this.defaultChecked ?? this.checked,
        indeterminate: this.indeterminate,
      };
      if (this.defaultChecked !== undefined) this.checked = this.defaultChecked;
    } else if (
      changed.has('defaultChecked') &&
      this.defaultChecked !== undefined
    ) {
      this.#baseline = { ...this.#baseline, checked: this.defaultChecked };
      if (!this.#changed) this.checked = this.defaultChecked;
    }
    if (
      !this.#warned &&
      this.onValue !== undefined &&
      this.onValue === this.offValue
    ) {
      this.#warned = true;
      devWarn(
        'war-switch',
        'on-value and off-value are equal; the form cannot tell the states apart.',
      );
    }
    this.syncForm();
  }

  /** Timers cannot wait longer than 32 bits of milliseconds, so long waits are chained. */
  private armSchedule(at: number): void {
    const wait = at - this.now();
    this.#scheduleTimer = setTimeout(
      () => {
        if (wait > 2_147_483_647) this.armSchedule(at);
        else this.setChecked(true);
      },
      Math.min(wait, 2_147_483_647),
    );
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    const elapsed = performance.now() - this.#startedAt;
    this.#perf.renders += 1;
    this.#perf.lastRenderMs = elapsed;
    this.#perf.maxRenderMs = Math.max(this.#perf.maxRenderMs, elapsed);
    if (elapsed > this.renderBudget) this.#perf.overBudget += 1;
    if (changed.has('resizeMode') || changed.has('minSize')) this.watchWidth();
    if (!this.#unnamedWarned && !this.accessibleName) {
      this.#unnamedWarned = true;
      devWarn('war-switch', 'a switch needs a label or aria-label.');
    }
    this.dataset.state = this.state;
    if (this.ssr && !this.hasAttribute('data-hydrated')) {
      this.setAttribute('data-hydrated', '');
      this.emit('hydrated', { state: this.state });
    }
    if (this.testing) {
      this.setAttribute('data-testid', this.getAttribute('data-testid') ?? (this.name || 'war-switch'));
      this.animation = 'none';
    }
    if (
      ['theme', 'brand', 'palette', 'fontScale', 'tokens', 'color'].some((key) =>
        changed.has(key),
      )
    )
      this.applyTheme();
    if (changed.has('locale') && (this.locale || changed.get('locale'))) {
      if (this.locale) this.lang = this.locale;
      else this.removeAttribute('lang');
      this.emit('localechange', { locale: this.activeLocale });
    }
    if (changed.has('writingMode')) {
      this.dataset.writing = this.writingMode;
      this.style.setProperty('--war-switch-writing-mode', this.writingMode);
    }
    if (changed.has('lineHeight'))
      this.style.lineHeight =
        this.lineHeight > 0 ? String(this.lineHeight) : '';
    if (changed.has('duration')) {
      this.style.setProperty('--war-switch-duration', String(this.duration));
    }
    if (changed.has('filter') && this.filter !== undefined) {
      const query = this.filter.trim().toLowerCase();
      for (const m of this.group ? this.members() : [this])
        m.toggleAttribute(
          'data-filtered-out',
          query !== '' && !(m.textContent ?? '').toLowerCase().includes(query),
        );
    }
    if (changed.has('schedule')) {
      clearTimeout(this.#scheduleTimer);
      const at = Date.parse(this.schedule);
      if (this.schedule && Number.isFinite(at) && at > this.now())
        this.armSchedule(at);
    }
    if (changed.has('touchTarget'))
      this.style.setProperty(
        '--war-switch-touch-target',
        this.touchTarget > 0 ? `${this.touchTarget}px` : '',
      );
    const flags: Record<string, boolean> = {
      [this.state]: true,
      readonly: this.readOnly,
      invalid: this.showInvalid,
      dirty: this.dirty,
      touched: this.#touched,
      disabled: this.effectivelyDisabled,
      loading: this.loading,
    };
    const states = this.internals?.states;
    for (const [name, on] of Object.entries(flags)) {
      try {
        if (on) states?.add(name);
        else states?.delete(name);
      } catch {
        // custom states are unavailable in this browser
      }
    }
    for (const name of ['on', 'off', 'mixed'])
      if (name !== this.state) {
        try {
          states?.delete(name);
        } catch {
          // ignore
        }
      }
  }

  private get missing(): boolean {
    return this.required && this.state !== 'on';
  }

  private get message(): string {
    if (this.error) return this.error;
    if (this.shown && this.missing) return this.msg('switchRequired');
    return '';
  }

  private get showInvalid(): boolean {
    return this.invalid || !!this.message;
  }

  private syncForm(): void {
    const text = this.effectivelyDisabled
      ? null
      : this.submitAs === 'boolean'
        ? String(this.checked)
        : this.submitAs === 'onoff'
          ? this.checked
            ? 'on'
            : 'off'
          : serializeValue(this.mapped(this.state));
    // jsdom ships an incomplete ElementInternals without setFormValue.
    if (typeof this.internals?.setFormValue === 'function')
      this.internals.setFormValue(text, this.state);
    const anchor = this.button ?? undefined;
    if (this.error)
      this.internals?.setValidity?.({ customError: true }, this.error, anchor);
    else if (this.missing)
      this.internals?.setValidity?.(
        { valueMissing: true },
        this.msg('switchRequired'),
        anchor,
      );
    else if (this.invalid)
      this.internals?.setValidity?.(
        { customError: true },
        this.msg('switchInvalid'),
        anchor,
      );
    else this.internals?.setValidity?.({});
  }

  // ---- events from the shadow tree -------------------------------------------------------

  private get rtl(): boolean {
    return getComputedStyle(this).direction === 'rtl';
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    if (event.key === 'Escape') this.tooltipOpen = false;
    const name = event.key === ' ' ? 'Space' : event.key;
    const mapped = this.keyMap().find((k) => k.key === name);
    if (mapped && !event.repeat) this.emit('key', { ...mapped });
    if (event.repeat && (name === 'Space' || name === 'Enter')) {
      event.preventDefault();
      return;
    }
    const keys = this.keymap.split(',').map((k) => k.trim().toLowerCase());
    if (event.key === 'Enter' && (!this.enterToggles || !keys.includes('enter')))
      event.preventDefault();
    else if (event.key === ' ' && !keys.includes('space'))
      event.preventDefault();
    else if (
      keys.includes('arrows') &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
    ) {
      event.preventDefault();
      const on = (event.key === 'ArrowRight') !== this.rtl;
      void this.request('keyboard', { checked: on, indeterminate: false });
    }
  };

  private readonly onKeyup = (event: KeyboardEvent): void => {
    const keys = this.keymap.split(',').map((k) => k.trim().toLowerCase());
    if (event.key === ' ' && !keys.includes('space')) event.preventDefault();
  };

  private readonly onShortcut = (event: KeyboardEvent): void => {
    if (!this.shortcut || !this.isConnected) return;
    const parts = this.shortcut.toLowerCase().split('+').map((x) => x.trim());
    const key = parts.pop();
    const want = (m: string) => parts.includes(m);
    if (
      event.key.toLowerCase() !== key ||
      event.altKey !== want('alt') ||
      event.ctrlKey !== want('ctrl') ||
      event.shiftKey !== want('shift') ||
      event.metaKey !== want('meta')
    )
      return;
    event.preventDefault();
    void this.request('keyboard');
  };

  private readonly onPointerdown = (event: PointerEvent): void => {
    if (this.effectivelyDisabled || this.readOnly) return;
    if (this.states) this.toggleAttribute('data-pressed', true);
    this.#dragStart = { x: event.clientX, t: event.timeStamp, moved: false };
    if (this.holdToToggle) {
      this.toggleAttribute('data-holding', true);
      this.style.setProperty('--war-switch-hold', `${this.holdDuration}ms`);
      this.#holdTimer = setTimeout(() => {
        this.#holdTimer = undefined;
        this.#suppressClick = true;
        this.toggleAttribute('data-holding', false);
        void this.request('pointer');
      }, this.holdDuration);
    }
  };

  private readonly onPointermove = (event: PointerEvent): void => {
    const start = this.#dragStart;
    if (!start || !(this.draggable || this.flickVelocity > 0)) return;
    if (Math.abs(event.clientX - start.x) > 4) start.moved = true;
  };

  private readonly onPointerend = (event: PointerEvent): void => {
    this.toggleAttribute('data-pressed', false);
    this.toggleAttribute('data-holding', false);
    if (this.#holdTimer) {
      clearTimeout(this.#holdTimer);
      this.#holdTimer = undefined;
    }
    const start = this.#dragStart;
    this.#dragStart = undefined;
    if (!start || !start.moved || event.type === 'pointercancel') return;
    const dx = event.clientX - start.x;
    const dt = Math.max(1, event.timeStamp - start.t);
    const rect = this.button?.getBoundingClientRect();
    const half = (rect?.width ?? 40) / 4;
    const flick = this.flickVelocity > 0 && Math.abs(dx) / dt >= this.flickVelocity;
    if (!flick && !(this.draggable && Math.abs(dx) >= half)) return;
    this.#suppressClick = true;
    const on = (dx > 0) !== this.rtl;
    void this.request('pointer', { checked: on, indeterminate: false });
  };

  private readonly onClick = (event: MouseEvent): void => {
    if (this.#suppressClick) {
      this.#suppressClick = false;
      return;
    }
    if (this.holdToToggle && event.detail !== 0) return;
    void this.request(event.detail === 0 ? 'keyboard' : 'pointer');
  };

  private readonly onBlur = (): void => {
    this.tooltipOpen = false;
    if (this.pending) return;
    this.#touched = true;
    if (this.validateOn === 'blur') this.shown = true;
    this.requestUpdate();
  };

  private readonly onPromptKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.answer(false);
    }
  };

  override render() {
    const mixed = this.state === 'mixed';
    const message = this.message;
    const showReason = this.showReason && this.reason !== '';
    const describedBy = [
      this.reason ? 'reason' : '',
      message ? 'error' : '',
      this.group && (this.groupLabel || this.legend) ? 'group' : '',
      this.description ? 'description' : '',
      this.helpText ? 'help' : '',
      this.locked && this.lockReason ? 'lock' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return html`
      ${this.legend ? html`<span part="legend">${this.legend}</span>` : nothing}
      <button
        type="button"
        part="base"
        role="switch"
        aria-checked=${mixed ? 'mixed' : this.checked ? 'true' : 'false'}
        aria-label=${this.hasAttribute('aria-label') ||
        this.hasAttribute('aria-labelledby')
          ? this.accessibleName
          : nothing}
        aria-description=${this.referencedText('aria-describedby') || nothing}
        aria-posinset=${this.group ? this.itemInfo().position : nothing}
        aria-setsize=${this.group ? this.itemInfo().size : nothing}
        aria-readonly=${this.readOnly ? 'true' : nothing}
        aria-required=${this.required ? 'true' : nothing}
        aria-invalid=${this.showInvalid ? 'true' : nothing}
        aria-describedby=${describedBy || nothing}
        ?disabled=${this.effectivelyDisabled}
        @click=${this.onClick}
        @keydown=${this.onKeydown}
        @keyup=${this.onKeyup}
        @pointerdown=${this.onPointerdown}
        @pointermove=${this.onPointermove}
        @pointerup=${this.onPointerend}
        @pointercancel=${this.onPointerend}
        @pointerenter=${() => {
          this.partsShown = true;
          this.tooltipOpen = true;
          if (this.states) this.toggleAttribute('data-hover', true);
        }}
        @focus=${() => {
          this.partsShown = true;
          this.tooltipOpen = true;
        }}
        @pointerleave=${(e: PointerEvent) => {
          this.toggleAttribute('data-hover', false);
          this.onPointerend(e);
        }}
        aria-disabled=${this.locked ? 'true' : nothing}
        aria-busy=${this.hasAttribute('data-pending') || this.loading ? 'true' : nothing}
        title=${(!this.showOnFocus && this.tooltip) || nothing}
        @blur=${this.onBlur}
      >
        ${
          this.variant === 'segmented'
            ? html`<span part="segments" aria-hidden="true"
                >${(this.options || 'Off,On')
                  .split(',')
                  .slice(0, 2)
                  .map(
                    (text, index) =>
                      html`<span
                        part="segment"
                        ?data-active=${(index === 1) === this.checked}
                        >${text.trim()}</span
                      >`,
                  )}</span
              >`
            : html`<span
                part="track"
                class=${this.onLabel || this.offLabel ? 'labelled' : ''}
                aria-hidden="true"
                >${this.onLabel
                  ? html`<span part="track-label" class="on">${this.onLabel}</span>`
                  : nothing}${this.offLabel
                  ? html`<span part="track-label" class="off">${this.offLabel}</span>`
                  : nothing}<span part="thumb"
                  >${this.loading
                    ? html`<span part="spinner"></span>`
                    : this.thumbTemplate
                      ? this.thumbTemplate(this.state)
                      : this.checked
                        ? this.onIcon
                        : this.offIcon}</span
                ></span
              >`
        }
        <span part="label" dir=${this.bidi}><slot>${this.emptyContent}</slot></span>
      </button>
      ${this.showOnFocus && this.tooltipOpen
        ? html`<span part="tooltip" role="tooltip"
            ><slot name="tooltip">${this.tooltip}</slot></span
          >`
        : nothing}
      ${this.textAlternative
        ? html`<span part="text-alternative">${this.describe()}</span>`
        : nothing}
      ${this.errorState
        ? html`<span part="error-state" role="alert"
            >${this.errorState}
            <button type="button" part="retry" @click=${() => this.retry()}>
              ${this.msg('switchRetry')}
            </button></span
          >`
        : nothing}
      ${this.showDiagnostics
        ? html`<span part="diagnostics"
            >renders ${this.#perf.renders}, max
            ${this.#perf.maxRenderMs.toFixed(2)} ms</span
          >`
        : nothing}
      ${this.formattedValues
        ? html`<span part="meta">${this.formattedValues}</span>`
        : nothing}
      ${this.print && !this.lazyHidden()
        ? html`<span part="print" aria-hidden="true">${this.printText()}</span>`
        : nothing}
      ${this.schedule && !this.lazyHidden() && this.getScheduleText()
        ? html`<span part="schedule">${this.getScheduleText()}</span>`
        : nothing}
      ${this.description && !this.lazyHidden()
        ? html`<span id="description" part="description"
            ><slot name="description">${this.description}</slot></span
          >`
        : nothing}
      ${this.locked
        ? html`<span id="lock" part="lock">🔒 ${this.lockReason}</span>`
        : nothing}
      ${this.showModified && this.differsFromDefault()
        ? html`<span part="modified" title=${this.modifiedLabel}>● ${this.modifiedLabel}</span>`
        : nothing}
      ${this.helpText && !this.lazyHidden()
        ? html`<span id="help" part="help"
            ><slot name="help">${this.helpText}</slot></span
          >`
        : nothing}
      ${
        this.reason
          ? html`<span
              id="reason"
              part="reason"
              class=${showReason ? '' : 'visually-hidden'}
              >${this.reason}</span
            >`
          : nothing
      }
      ${
        this.group && (this.groupLabel || this.legend)
          ? html`<span id="group" class="visually-hidden"
              >${this.msg('switchGroup', { label: this.groupLabel || this.legend })}</span
            >`
          : nothing
      }
      ${
        message
          ? html`<span id="error" part="error" role="alert">${message}</span>`
          : nothing
      }
      ${
        this.pending
          ? html`<div
              part="prompt"
              role="alertdialog"
              aria-labelledby="prompt-text"
              @keydown=${this.onPromptKey}
            >
              <span id="prompt-text"
                >${this.confirmMessage || this.msg('switchConfirm')}</span
              >
              <button
                type="button"
                part="confirm"
                @click=${() => this.answer(true)}
              >
                ${this.msg('switchConfirmYes')}
              </button>
              <button
                type="button"
                part="cancel"
                @click=${() => this.answer(false)}
              >
                ${this.msg('switchConfirmNo')}
              </button>
            </div>`
          : nothing
      }
      <span class="visually-hidden" role="status" aria-live="polite"
        >${this.announcement}</span
      >
    `;
  }
}

defineWarElement('switch', WarSwitch);

declare global {
  interface HTMLElementTagNameMap {
    'war-switch': WarSwitch;
  }
}
