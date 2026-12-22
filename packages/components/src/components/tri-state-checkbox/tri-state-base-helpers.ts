import type { WarTriState, Source, WarTriStateChangeDetail } from './tri-state-types.js';
import { isState } from './tri-state-values.js';
import { getTriStateHost } from './tri-state-host.js';
import { TriStateBaseStateApi } from './tri-state-base-state-api.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';

/** Labels, announcements and transitions of the tri-state checkbox. */
export abstract class TriStateBaseHelpers extends TriStateBaseStateApi {
  /** Mirrors the control state onto data-war-* attributes for deterministic tests. @exception default-path */
  private syncTestHooks(): void {
    const host = getTriStateHost(this);
    const state = this.getState();
    const flag = (name: string, on: boolean) =>
      this.toggleAttribute(`data-war-${name}`, on);
    this.dataset.warState = state;
    flag('indeterminate', state === 'indeterminate');
    flag('checked', state === 'checked');
    flag('disabled', host.disabled || host.formDisabled);
    flag('readonly', host.readOnly);
    flag('invalid', host.showError() && !this.validity.valid);
  }


  /** Returns the default state when valid, else unchecked. @exception default-path */
  private initialState(): WarTriState {
    const host = getTriStateHost(this);
    return isState(host.defaultState) ? host.defaultState : 'unchecked';
  }


  /** Returns the form value that belongs to a state. @exception default-path */
  private valueFor(state: WarTriState): string {
    const host = getTriStateHost(this);
    if (state === 'checked') return host.checkedValue ?? 'checked';
    if (state === 'indeterminate')
      return host.indeterminateValue ?? 'indeterminate';
    return host.uncheckedValue ?? 'unchecked';
  }


  /** Builds the change detail that the public `setState()` and `reset()` methods emit. @exception sync-public-contract */
  private detail(
    state: WarTriState,
    previousState: WarTriState,
    source: Source,
  ): WarTriStateChangeDetail {
    return {
      state,
      previousState,
      source,
      indeterminate: state === 'indeterminate',
      checked: state === 'checked',
      value: this.valueFor(state),
    };
  }


  /** Spoken name of a state in the active language (custom label or built-in). @exception sync-public-contract */
  getStateName(state: WarTriState = this.getState()): string {
    const host = getTriStateHost(this);
    return (
      this.stateText(state) ||
      host.localize.message(
        state === 'checked'
          ? 'triStateChecked'
          : state === 'indeterminate'
            ? 'triStateIndeterminate'
            : 'triStateUnchecked',
      )
    );
  }


  /** The resolved language of this control. @exception sync-public-contract */
  get locale(): string {
    const host = getTriStateHost(this);
    return host.localize.locale;
  }


  /** The resolved writing direction of this control. @exception sync-public-contract */
  get direction(): 'ltr' | 'rtl' {
    const host = getTriStateHost(this);
    const computed =
      typeof getComputedStyle === 'function'
        ? getComputedStyle(this).direction
        : '';
    return computed === 'rtl' ? 'rtl' : host.localize.direction;
  }


  /** Localized "2 of 4 selected" summary with locale-formatted numbers. @exception sync-public-contract */
  formatSelectionSummary(selected: number, total: number): string {
    const host = getTriStateHost(this);
    const format = new Intl.NumberFormat(host.localize.locale);
    return host.localize.message('triStateGroupSummary', {
      selected: format.format(selected),
      total: format.format(total),
    });
  }


  /** The submitted value of a state (checkedValue, indeterminateValue, uncheckedValue). @exception sync-public-contract */
  getSerializedValue(state: WarTriState = this.getState()): string {
    return this.valueFor(state);
  }


  /** Returns the readable text of a state. @exception default-path */
  private stateText(state: WarTriState): string {
    const host = getTriStateHost(this);
    return (
      (state === 'checked'
        ? host.checkedLabel
        : state === 'indeterminate'
          ? host.indeterminateLabel
          : host.uncheckedLabel) || ''
    );
  }


  /** Computes the accessible name that the public state methods write to the form internals. @exception sync-public-contract */
  private accessibleName(): string {
    const host = getTriStateHost(this);
    const direct = this.getAttribute('aria-label');
    if (direct) return direct;
    const ids = this.getAttribute('aria-labelledby');
    if (ids) {
      const root = this.getRootNode() as Document | ShadowRoot;
      const text = ids
        .split(/\s+/)
        .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
        .filter(Boolean)
        .join(' ');
      if (text) return text;
    }
    const labels = host.internals?.labels
      ? Array.from(host.internals.labels)
      : [];
    const fromLabel = labels[0]?.textContent?.trim();
    return (
      fromLabel || host.label || host.localize.message('triStateCheckboxLabel')
    );
  }


  /** Updates the form value and internals for the public `setState()`, `toggle()` and `reset()` methods. @exception sync-public-contract */
  private updateIndicator(source = 'change'): void {
    const host = getTriStateHost(this);
    const now = this.getState();
    if (host.trackHistory && this.recorded && this.recorded !== now)
      this.history.push({ from: this.recorded, to: now, at: Date.now(), source });
    if (host.announceChanges && host.initialized && this.recorded !== now) {
      const name = this.accessibleName();
      host.announcement = host.announcementFormatter
        ? host.announcementFormatter(now, name)
        : `${name}: ${this.getStateName(now)}`;
    }
    this.recorded = now;
    setInternalsFormValue(host.internals, host.formValue());
    if (host.validationTiming === 'onChange' && this.validity.valueMissing)
      host.errorShown = true;
    else if (this.validity.valid) host.errorShown = false;
    this.requestUpdate('indeterminate', !getTriStateHost(this).indeterminate);
    this.requestUpdate();
  }


  /** Emits the change after the public `state` setter, which reports synchronously. @exception sync-public-contract */
  private notifyProgrammatic(previous: WarTriState): void {
    const host = getTriStateHost(this);
    const next = this.getState();
    if (previous === next) return;
    this.updateIndicator();
    if (host.initialized && !host.interacting)
      this.emit('change', this.detail(next, previous, 'programmatic'));
  }


  /** Commits a state change for the public `setState()` and `reset()` methods. @exception sync-public-contract */
  private commit(next: WarTriState, source: Source): void {
    const host = getTriStateHost(this);
    const previous = this.getState();
    if (next === previous) return;
    if (source === 'reset' && host.controlled !== undefined) {
      const old = host.controlled;
      host.controlled = next;
      this.requestUpdate('state', old);
    }
    host.active = next;
    if (!host.initialized && source !== 'reset') host.initialized = true;
    this.updateIndicator();
    if (this.isConnected && host.initialized)
      this.emit('change', this.detail(next, previous, source));
  }
}
