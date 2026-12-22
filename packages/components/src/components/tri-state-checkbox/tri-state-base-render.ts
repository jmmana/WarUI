import { WarTriStateCheckbox } from './war-tri-state-checkbox.js';
import type { Source } from './tri-state-types.js';
import { isState, defaultOrder, ariaChecked } from './tri-state-values.js';
import { html, nothing } from 'lit';
import { getTriStateHost } from './tri-state-host.js';
import { TriStateBaseHelpers } from './tri-state-base-helpers.js';

/** Stepping and template of the tri-state checkbox. */
export abstract class TriStateBaseRender extends TriStateBaseHelpers {
  /** Moves to the next state for the public `toggle()`, `stepNext()` and `stepPrev()` methods. @exception sync-public-contract */
  private step(direction: 1 | -1, source: Source): void {
    const host = getTriStateHost(this);
    if (host.disabled || host.formDisabled || host.readOnly) return;
    const configured = Array.isArray(host.cycleOrder)
      ? host.cycleOrder.filter(isState)
      : [];
    const order = configured.length ? [...new Set(configured)] : defaultOrder;
    const current = this.getState();
    const index = order.indexOf(current);
    const next =
      source !== 'programmatic' &&
      current === 'indeterminate' &&
      host.skipIndeterminateOnClick
        ? host.indeterminateTargetState === 'unchecked'
          ? 'unchecked'
          : 'checked'
        : order[
            index < 0
              ? direction === 1
                ? 0
                : order.length - 1
              : (index + direction + order.length) % order.length
          ]!;
    if (next === current) return;
    const user = source === 'pointer' || source === 'keyboard';
    host.interacting = true;
    try {
      const detail = host.detail(next, current, source);
      if (user && !this.emit('input', detail, { cancelable: true })) return;
      if (!this.emit('change', detail, { cancelable: user })) return;
      if (host.controlled === undefined) host.active = next;
      host.updateIndicator();
      if (user && this.getState() !== current) host.changedByUser = true;
    } finally {
      host.interacting = false;
    }
  }


  /** Renders the checkbox control, label and error text. @exception default-path */
  protected override render() {
    const host = getTriStateHost(this);
    const state = this.getState();
    const label = host.label || host.localize.message('triStateCheckboxLabel');
    const stateText = host.stateText(state);
    return html`<div part="base" class="base"><button
      part="control"
      type="button"
      role="checkbox"
      aria-checked=${ariaChecked[state]}
      aria-readonly=${String(host.readOnly)}
      aria-invalid=${String(host.showError() && !this.validity.valid)}
      aria-required=${String(host.required)}
      aria-label=${this.getAttribute('aria-label') || this.getAttribute('aria-labelledby') || host.internals?.labels?.length ? host.accessibleName() : nothing}
      aria-describedby=${[host.description || this.querySelector(':scope > [slot=description]') ? 'desc' : '', host.showError() && !this.validity.valid ? 'err' : '', this.getAttribute('aria-describedby') ?? ''].filter(Boolean).join(' ') || nothing}
      ?disabled=${host.disabled || host.formDisabled}
      @click=${(event: MouseEvent) => this.step(event.shiftKey ? -1 : 1, event.detail ? 'pointer' : 'keyboard')}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'Enter') event.preventDefault();
      }}
      @blur=${() => {
        this.markAsTouched();
        if (host.validationTiming === 'onBlur' && !this.validity.valid)
          host.errorShown = true;
      }}
    >
      <span part="box" class="box"><span part="indicator" aria-hidden="true"
        style=${`transition: all ${host.animated && !WarTriStateCheckbox.testMode ? host.transitionDuration : 0}ms`}
        >${state === 'checked'
          ? html`<slot name="checked-icon">${host.checkedIcon}</slot>`
          : state === 'indeterminate'
            ? html`<slot name="indeterminate-icon">${host.indeterminateIcon}</slot>`
            : ''}</span></span
      >
      ${this.renderFeature('badge', state)}
      <span part="label" dir="auto"><slot>${label}</slot>${stateText ? html`<span class="sr-only">, ${stateText}</span>` : nothing}${host.required && host.showRequiredIndicator ? html`<span part="required" aria-hidden="true"> *</span>` : nothing}</span>
    </button>${host.description || this.querySelector(':scope > [slot=description]')
      ? html`<div id="desc" part="description" dir="auto"><slot name="description" @slotchange=${() => this.requestUpdate()}>${host.description}</slot></div>`
      : nothing}${host.showError() && !this.validity.valid
      ? html`<div id="err" part="error" role="alert" dir="auto"><slot name="error">${this.validationMessage}</slot></div>`
      : nothing}${host.announceChanges
      ? html`<span class="sr-only" role="status" aria-live="polite">${host.announcement}</span>`
      : nothing}</div>`;
  }
}
