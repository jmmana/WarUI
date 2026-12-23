import { checkboxStyles } from './checkbox-styles.js';

import { defineWarElement } from '../../base/registration.js';

import type * as Persistence from './features/persistence.js';

import type * as Feedback from './features/feedback.js';
import { en as checkboxEnglish } from '@warlockcode/warui-core/i18n/messages/checkbox';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import './checkbox-types.js';
import { booleanValue } from './checkbox-boolean-value.js';

registerMessages('checkbox', 'en', checkboxEnglish);

import { getCheckboxHost } from './checkbox-host.js';
import { CheckboxBaseLabelProperties } from './checkbox-base-label-properties.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';

/**
 * Accessible binary checkbox with an optional mixed state and native form participation.
 * @tag war-checkbox
 * @fires {CustomEvent<WarCheckboxChangeDetail>} war-input - Cancelable user input request.
 * @fires {CustomEvent<WarCheckboxChangeDetail>} war-change - State transition after it is applied, or controlled request.
 * @fires {CustomEvent<WarCheckboxMetricsDetail>} war-checkbox-metrics - Optional timing for group updates.
 * @slot label - Rich checkbox label content.
 */
export class WarCheckbox extends CheckboxBaseLabelProperties {
  static readonly formAssociated = true;

  /** Loaded when one of their properties is set; `checkbox/full` loads all. */
  static override features = defineFeatures({
    group: {
      props: {
        exclusive: false,
        parentId: '',
        childIds: '',
        minSelected: 0,
        maxSelected: 0,
        mirrorId: '',
        optimistic: false,
        performanceMetrics: false,
      },
      load: () => import('./features/group.js'),
    },
    persistence: {
      props: { persist: false, storageKey: '' },
      load: () => import('./features/persistence.js'),
    },
    triState: {
      props: { triState: false, cycleOrder: 'unchecked indeterminate checked' },
      load: () => import('./features/tri-state.js'),
    },
    feedback: {
      props: {
        showValid: false,
        validMessage: '',
        validationSummary: undefined,
      },
      load: () => import('./features/feedback.js'),
    },
  });

  static override styles = checkboxStyles;

  declare dirty: boolean;

  declare touched: boolean;

  constructor() {
    super();
    this.dirty = false;
    this.touched = false;
  }

  /** Returns whether the checkbox is checked, reading the current state. @exception default-path */
  get checked(): boolean {
    const host = getCheckboxHost(this);
    return host.currentChecked;
  }

  /** @exception sync-public-contract: property writes show in `checked` and the next render at once. */
  set checked(value: boolean) {
    const host = getCheckboxHost(this);
    const old = host.currentChecked;
    host.explicitChecked = true;
    host.currentChecked = booleanValue(value);
    this.requestUpdate('checked', old);
  }

  /** Returns whether the checkbox is indeterminate, reading the current state. @exception default-path */
  get indeterminate(): boolean {
    const host = getCheckboxHost(this);
    return host.currentIndeterminate;
  }

  /** @exception sync-public-contract: property writes show in `indeterminate` and the next render at once. */
  set indeterminate(value: boolean) {
    const host = getCheckboxHost(this);
    const old = host.currentIndeterminate;
    host.explicitIndeterminate = true;
    host.currentIndeterminate = booleanValue(value);
    this.requestUpdate('indeterminate', old);
  }

  /** Registers the form listeners and sets the initial checked state on first connect. @exception default-path */
  override connectedCallback(): void {
    const host = getCheckboxHost(this);
    super.connectedCallback();
    host.internals?.form?.addEventListener('submit', host.onFormSubmit);
    host.internals?.form?.addEventListener('reset', host.onFormReset);
    if (!host.initialized) {
      host.initialized = true;
      if (!host.explicitChecked) host.currentChecked = this.defaultChecked;
    }
  }

  /** @exception sync-public-contract: the browser calls this lifecycle callback synchronously. */
  override disconnectedCallback(): void {
    const host = getCheckboxHost(this);
    host.internals?.form?.removeEventListener('submit', host.onFormSubmit);
    host.internals?.form?.removeEventListener('reset', host.onFormReset);
    super.disconnectedCallback();
  }

  /** Syncs the form value and validity after each render, then runs feedback, persistence and autofocus. @exception default-path */
  protected override updated(): void {
    const host = getCheckboxHost(this);
    setInternalsFormValue(host.internals, host.currentFormValue());
    host.syncValidity();
    this.feature<typeof Feedback>('feedback')?.summary(this);
    if (this.persist)
      this.feature<typeof Persistence>('persistence')?.sync(this);
    if (this.autoFocus && !host.autoFocusAttempted) {
      host.autoFocusAttempted = true;
      if (
        !host.isDisabled() &&
        this.ownerDocument.activeElement === this.ownerDocument.body
      )
        this.focus();
    }
  }
}

defineWarElement('checkbox', WarCheckbox);

export { type WarCheckboxCause, type WarCheckboxChangeDetail, type WarCheckboxContextMenuDetail, type WarCheckboxGroupChangeDetail, type WarCheckboxMetricsDetail, type WarCheckboxSelectionSummary, type WarCheckboxValidateOn, type WarCheckboxValidator } from './checkbox-types.js';
export { monotonicNow } from './checkbox-monotonic-now.js';
