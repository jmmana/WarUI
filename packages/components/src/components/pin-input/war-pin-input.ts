import { type CSSResultGroup, type PropertyValues } from 'lit';
import 'lit/directives/live.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { filterText } from './pin-input-model.js';
import { onPinInputMessages } from './pin-input-i18n.js';
import { devWarn } from '../../base/dev-warn.js';
import { en as pinInputEnglish } from '@warlockcode/warui-core/i18n/messages/pin-input';
import { registerMessages } from '../../base/messages.js';
import { pinInputStyles } from './pin-input-styles.js';
import { defineFeatures } from '../../base/features.js';
import { type WarPinInputValueDetail } from './pin-input-types.js';

registerMessages('pin-input', 'en', pinInputEnglish);

import { getPinInputHost, type PinInputHost } from './pin-input-host.js';
import { PinInputBaseEntryProperties } from './pin-input-base-entry-properties.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/**
 * Form-associated one-time code and PIN entry.
 * @tag war-pin-input
 * @fires {CustomEvent<{value:string}>} war-resend - The resend button was pressed.
 * @fires {CustomEvent<{value:string}>} war-expire - The expiry countdown reached zero.
 * @fires {CustomEvent<{value:string}>} war-lockout - The attempts were used up.
 * @fires {CustomEvent<{value:string,complete:boolean}>} war-input - Every user edit, before `war-change` semantics apply.
 * @fires {CustomEvent<{action:string}>} war-interaction - Content-free hook: focus, blur, paste, clear, reject or complete.
 * @fires {CustomEvent<{value:string}>} war-alternative - The alternative-method button was pressed.
 * @fires {CustomEvent<{value:string}>} war-change - The user changed the code.
 * @fires {CustomEvent<{value:string}>} war-complete - The user filled every box.
 * @fires {CustomEvent<{reason:'charset'}>} war-reject - Characters were refused; carries no text.
 * @slot label - Visible title above the boxes.
 * @slot hint - Rich helper content below the boxes.
 * @slot empty - Shown while no character is entered.
 * @slot tooltip - Replaces the tooltip text.
 * @cssprop --war-pin-input-radius - Box corner radius.
 * @cssprop --war-pin-input-background - Box background.
 * @cssprop --war-pin-input-color - Box text colour.
 * @cssprop --war-pin-input-border-color - Box border colour.
 * @fires {CustomEvent<{locale:string,direction:string}>} war-localechange - The resolved language changed.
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
export class WarPinInput extends PinInputBaseEntryProperties {
  constructor() {
    super();
    this.addEventListener('invalid', () => {
      getPinInputHost(this).gate = true;
    });
  }

  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    resend: {
      props: { resendIn: 0 },
      load: () => import('./features/resend.js'),
    },
    alternative: {
      props: { alternative: '' },
      load: () => import('./features/alternative.js'),
    },
    options: {
      props: {
        variant: 'boxes',
        revealable: false,
        tooltip: '',
        keyboardAlternatives: false,
        expiresIn: 0,
        textAlternative: 'off',
      },
      load: () => import('./features/options.js'),
    },
    announce: {
      props: { announce: 'errors' },
      load: () => import('./features/announce.js'),
    },
    timers: {
      props: { resendIn: 0, expiresIn: 0 },
      load: () => import('./features/timers.js'),
    },
    amount: {
      props: { amount: undefined, currency: '', unit: '' },
      load: () => import('./features/amount.js'),
    },
  });


  static readonly formAssociated = true;



  static override styles: CSSResultGroup = [WarElement.styles, pinInputStyles];


  override connectedCallback(): void {
    const host = getPinInputHost(this);
    super.connectedCallback();
    host.unsubscribeMessages = onPinInputMessages(() => this.requestUpdate());
    if (this.hasUpdated) host.startTimer();
  }


  override disconnectedCallback(): void {
    const host = getPinInputHost(this);
    host.unsubscribeMessages?.();
    super.disconnectedCallback();
    host.endTimer();
    clearTimeout(host.shakeTimer);
    host.shaking = false;
  }


  protected override firstUpdated(changed: PropertyValues<this>): void {
    const host = getPinInputHost(this);
    super.firstUpdated(changed);
    if (this.autoFocus && !host.locked) this.focus();
    if (!this.label.trim() && !this.hostLabel && !this.labelledBy)
      devWarn('war-pin-input', 'set label, aria-label or aria-labelledby.');
  }


  protected override updated(changed: PropertyValues<this>): void {
    const host = getPinInputHost(this);
    if (changed.has('value') || changed.has('state')) host.trackChange();
    host.syncStates();
    if (changed.has('paused') && this.hasUpdated) host.startTimer();
    if (this.renderBudget > 0) {
      const ms = performance.now() - host.renderStart;
      if (ms > this.renderBudget)
        this.emit<{ ms: number; budget: number }>('perf', {
          ms,
          budget: this.renderBudget,
        });
    }
    const locale = host.localize.locale;
    if (host.lastLocale !== undefined && host.lastLocale !== locale) {
      host.syncInputs();
      this.emit<{ locale: string; direction: string }>('localechange', {
        locale,
        direction: host.localize.direction,
      });
    }
    host.lastLocale = locale;
    if (changed.has('fontScale') && this.fontScale !== 1)
      this.style.setProperty(
        '--war-pin-input-font-scale',
        String(this.fontScale),
      );
    // Not for a late feature, which marks them with no old value.
    if (
      host.renders === 1 ||
      changed.get('resendIn') !== undefined ||
      changed.get('expiresIn') !== undefined
    ) {
      host.resendLeft = Math.max(0, Math.trunc(Number(this.resendIn) || 0));
      host.expiresLeft = Math.max(0, Math.trunc(Number(this.expiresIn) || 0));
      host.startTimer();
    }
    if (changed.has('state') && this.state === 'error')
      this.handleErrorState(host);
  }

  /** Counts the failed attempt, shakes or clears the boxes and reports a lockout. */
  private handleErrorState(host: PinInputHost): void {
    host.used += 1;
    host.gate = true;
    const behavior = this.errorBehavior;
    if (behavior === 'shake' || behavior === 'shake-clear') {
      host.shaking = true;
      host.shakeTimer = setTimeout(() => {
        host.shaking = false;
        this.requestUpdate();
      }, 400);
    }
    if (behavior === 'clear' || behavior === 'shake-clear') {
      this.value = '';
      host.syncInputs();
      this.focus();
    }
    if (this.lockedOut)
      this.emit<WarPinInputValueDetail>('lockout', { value: this.value });
  }


  protected override willUpdate(changed: PropertyValues<this>): void {
    const host = getPinInputHost(this);
    if (this.renderBudget > 0) host.renderStart = performance.now();
    host.renders += 1;
    if (changed.has('pattern')) host.applyPattern();
    if (changed.has('locale') && (this.locale || changed.get('locale'))) {
      if (this.locale) this.lang = this.locale;
      else this.removeAttribute('lang');
      host.localize.refresh();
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
        host.rules,
      );
      this.value = rejected ? '' : chars.slice(0, host.count).join('');
    }
    setInternalsFormValue(
      host.internals,
      this.disabled || host.disabledByForm ? null : this.value,
    );
    if (this.required && host.chars.length < host.count) {
      setInternalsValidity(
        host.internals,
        host.chars.length === 0 ? { valueMissing: true } : { tooShort: true },
        host.t('pinIncomplete', { total: host.count }),
        host.cells[0],
      );
    } else setInternalsValidity(host.internals, {});
  }
}

defineWarElement('pin-input', WarPinInput);

export { type WarPinInputType, type WarPinInputCase, type WarPinInputVariant, type WarPinInputBackspace, type WarPinInputState, type WarPinInputErrorBehavior, type WarPinInputValidateOn, type WarPinInputPattern, type WarPinInputSize, type WarPinInputShape, type WarPinInputTabMode, type WarPinInputCaret, type WarPinInputValueDetail, type WarPinInputRejectDetail } from './pin-input-types.js';
