import { _now, _fiscalConfig, _getAllowedModes, _storage, _readPersistedMode, _writePersistedMode, _computePageStart, _defaultViewForMode, _isControlledValue, _activeValue } from './month-year-picker-mode-storage.js';
import { getMonthYearPickerHost } from './month-year-picker-host.js';
import type {
  WarMonthYearPickerFiscalConfig,
  WarMonthYearPickerMode,
  WarMonthYearPickerStorageAdapter,
  WarMonthYearPickerView,
  WarMonthYearPickerValue,
} from './month-year-picker-model.js';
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

  protected _getAllowedModes(): WarMonthYearPickerMode[] {
    return _getAllowedModes(getMonthYearPickerHost(this));
  }

  protected _storage(): WarMonthYearPickerStorageAdapter | null {
    return _storage(getMonthYearPickerHost(this));
  }

  protected _readPersistedMode(): WarMonthYearPickerMode | null {
    return _readPersistedMode(getMonthYearPickerHost(this));
  }

  protected _writePersistedMode(mode: WarMonthYearPickerMode): void {
    _writePersistedMode(getMonthYearPickerHost(this), mode);
  }

  protected _computePageStart(year: number, perPage: number): number {
    return _computePageStart(getMonthYearPickerHost(this), year, perPage);
  }

  protected _defaultViewForMode(
    mode: WarMonthYearPickerMode,
  ): WarMonthYearPickerView {
    return _defaultViewForMode(getMonthYearPickerHost(this), mode);
  }

  protected _isControlledValue(): boolean {
    return _isControlledValue(getMonthYearPickerHost(this));
  }

  protected _activeValue(): WarMonthYearPickerValue | null {
    return _activeValue(getMonthYearPickerHost(this));
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    willUpdate(getMonthYearPickerHost(this), changed);
  }
}
