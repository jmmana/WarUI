import { _now, _fiscalConfig, getActiveValue } from './month-year-picker-mode-storage.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type { WarMonthYearPickerFiscalConfig, WarMonthYearPickerValue } from './month-year-picker-model.js';
import { willUpdate } from './month-year-picker-will-update.js';
import type { PropertyValues } from 'lit';
import { MonthYearPickerInternalStateBase } from './month-year-picker-base-internal-state.js';

/** Holds the disconnect, persistence, page start and update hooks of the month-year picker. */
export abstract class MonthYearPickerLifecycleBase extends MonthYearPickerInternalStateBase {
  override disconnectedCallback(): void {
    this._destroyed = true;
    if (this._transitionTimer) {
      clearTimeout(this._transitionTimer);
      this._transitionTimer = null;
    }
    if (this._transitionResolve) {
      this._transitionResolve(false);
      this._transitionResolve = null;
    }
    for (const item of this._transitionQueue) {
      item.resolve(false);
    }
    if (this._navAnnounceTimer) {
      clearTimeout(this._navAnnounceTimer);
      this._navAnnounceTimer = null;
    }
    if (this._availabilityTimer) {
      clearTimeout(this._availabilityTimer);
      this._availabilityTimer = null;
    }
    if (this._availabilityAbort) {
      this._availabilityAbort.abort();
      this._availabilityAbort = null;
    }
    this._transitionQueue = [];
    super.disconnectedCallback();
  }

  protected _now(): Date {
    return _now(getMonthYearPickerHost(this));
  }

  protected _fiscalConfig(): WarMonthYearPickerFiscalConfig {
    return _fiscalConfig(getMonthYearPickerHost(this));
  }

  protected _activeValue(): WarMonthYearPickerValue | null {
    return getActiveValue(getMonthYearPickerHost(this));
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    willUpdate(getMonthYearPickerHost(this), changed);
  }
}
