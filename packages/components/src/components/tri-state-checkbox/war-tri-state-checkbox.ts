import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { en as triStateCheckboxEnglish } from '@warlockcode/warui-core/i18n/messages/tri-state-checkbox';
import { registerMessages } from '../../base/messages.js';
import { triStateStyles } from './tri-state-styles.js';
import { defineFeatures } from '../../base/features.js';
import './tri-state-types.js';

registerMessages('tri-state-checkbox', 'en', triStateCheckboxEnglish);

import { getTriStateHost } from './tri-state-host.js';
import { TriStateBaseStateProperties } from './tri-state-base-state-properties.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/**
 * A keyboard-operable, form-associated checkbox with three distinct states.
 * @tag war-tri-state-checkbox
 * @fires {CustomEvent<{ state: string, previousState: string, indeterminate: boolean, checked: boolean, value: string, source: string }>} war-change - A state transition or a controlled request.
 * @fires {CustomEvent<{ state: string, previousState: string, indeterminate: boolean, checked: boolean, value: string, source: string }>} war-input - A pointer or keyboard request.
 */
export class WarTriStateCheckbox extends TriStateBaseStateProperties {
  static readonly formAssociated = true;



  /** Loaded when one of their properties is set; `tri-state-checkbox/full` loads all. */
  static override features = defineFeatures({
    appearance: {
      props: {
        theme: 'auto',
        density: 'comfortable',
        variant: 'default',
        labelPosition: 'end',
        labelAlign: 'center',
      },
      load: () => import('./features/appearance.js'),
    },
    badge: {
      props: { showStateBadge: false },
      load: () => import('./features/badge.js'),
    },
  });


  static override styles = triStateStyles;

  /** When true every transition collapses to 0ms so tests never wait on timers. */
  static testMode = false;


  /** Takes the initial state before the first update. @exception default-path */
  protected override willUpdate(): void {
    const host = getTriStateHost(this);
    if (host.initialized) return;
    host.active = this.getState();
    this.recorded = host.active;
    host.initialized = true;
  }


  /** Warns in development when the checkbox has no accessible name. @exception default-path */
  protected override firstUpdated(): void {
    const host = getTriStateHost(this);
    if (
      !this.label &&
      !this.getAttribute('aria-label') &&
      !this.getAttribute('aria-labelledby') &&
      !host.internals?.labels?.length
    )
      devWarn(
        'war-tri-state-checkbox',
        'No accessible name: set label, aria-label, aria-labelledby or a <label for>.',
      );
  }


  /** Syncs the test hooks and the form value after each update. @exception default-path */
  protected override updated(): void {
    const host = getTriStateHost(this);
    host.syncTestHooks();
    setInternalsFormValue(host.internals, host.formValue());
    const v = this.validity;
    setInternalsValidity(
      host.internals,
      v.valid ? {} : { valueMissing: v.valueMissing, customError: v.customError },
      v.valid ? undefined : this.validationMessage,
    );
  }
}

defineWarElement('tri-state-checkbox', WarTriStateCheckbox);

/**
 * Registers the element under another prefix or in another registry
 * (for example a scoped registry or an iframe window) and returns its tag name.
  * @exception sync-public-contract
 */
export function registerWarTriStateCheckbox(
  options: { prefix?: string; registry?: CustomElementRegistry } = {},
): string {
  return defineWarElement('tri-state-checkbox', WarTriStateCheckbox, options);
}

declare global {
  interface HTMLElementTagNameMap {
    'war-tri-state-checkbox': WarTriStateCheckbox;
  }
}

export { type WarTriState, type WarTriStateChangeDetail } from './tri-state-types.js';
