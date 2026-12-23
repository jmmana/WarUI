import { SwitchProperties1 } from './switch-properties-1.js';
import { SwitchProperties2 } from './switch-properties-2.js';
import { SwitchProperties3 } from './switch-properties-3.js';
import { SwitchProperties4 } from './switch-properties-4.js';
import { SwitchProperties5 } from './switch-properties-5.js';
import { type CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { toneStyles } from '../../base/variants.js';
import './switch-state.js';
import { en as switchEnglish } from '@warlockcode/warui-core/i18n/messages/war-switch';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { SWITCH_LAYOUT_STYLES } from './switch-styles-layout.js';
import { SWITCH_STATES_STYLES } from './switch-styles-states.js';
import { requiredLabelStyles } from '../../base/required-mark-styles.js';

export type { WarSwitchCause, WarSwitchChangeDetail } from './switch-types.js';

registerMessages('war-switch', 'en', switchEnglish);

export type {
  WarSwitchResolveMode,
  WarSwitchState,
  WarSwitchStep,
} from './switch-state.js';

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
export class WarSwitch extends SwitchProperties5 {

  static readonly formAssociated = true;

  static override shadowRootOptions = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };
  static override properties = {
    ...SwitchProperties1.properties,
    ...SwitchProperties2.properties,
    ...SwitchProperties3.properties,
    ...SwitchProperties4.properties,
    ...SwitchProperties5.properties,
  };

  /** Loaded when one of their properties is set; `switch/full` loads all. */
  static override features = defineFeatures({
    conflict: {
      props: { conflict: 'server' },
      load: () => import('./features/conflict.js'),
    },
    schedule: {
      props: { schedule: '' },
      load: () => import('./features/schedule.js'),
    },
    appearance: {
      props: { variant: 'switch', shape: 'pill', labelPosition: 'end', animation: 'slide', onLabel: '', offLabel: '' },
      load: () => import('./features/appearance.js'),
    },
    confirmation: {
      props: { confirmChange: 'none' },
      load: () => import('./features/confirmation.js'),
    },
    theming: {
      props: { theme: '', brand: '', palette: '', tokens: undefined, color: '', fontScale: 1 },
      load: () => import('./features/theming.js'),
    },
    persistence: {
      props: {
        persistKey: '',
        syncTabs: false,
        conflictRule: 'stored',
        failSafe: '',
      },
      load: () => import('./features/persistence.js'),
    },
  });

  static override styles: CSSResultGroup = [
    WarElement.styles,
    toneStyles('switch'),
    SWITCH_LAYOUT_STYLES,
    SWITCH_STATES_STYLES,
    requiredLabelStyles,
  ];

  static override get observedAttributes(): string[] {
    return [
      ...super.observedAttributes,
      'aria-label',
      'aria-labelledby',
      'aria-describedby',
    ];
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
}

defineWarElement('switch', WarSwitch);

declare global {
  interface HTMLElementTagNameMap {
    'war-switch': WarSwitch;
  }
}
