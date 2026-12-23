import type { WarRangeSliderState } from './range-slider-types.js';
import { getRangeSliderHost } from './range-slider-host.js';
import { WarRangeSliderBaseFormat } from './range-slider-base-format.js';

/** Dirty and touched tracking, validation results, state and diagnostics of the range slider. */
export abstract class WarRangeSliderBaseValidation extends WarRangeSliderBaseFormat {
  // ---- state ---------------------------------------------------------------

  get dirty(): boolean {
    const host = getRangeSliderHost(this);
    return !!host.initial && host.initial.join() !== host.points.join();
  }
  get touched(): boolean {
    const host = getRangeSliderHost(this);
    return host.touchedFlag;
  }
  get pristine(): boolean {
    return !this.dirty;
  }
  markPristine(): void {
    const host = getRangeSliderHost(this);
    host.initial = [...host.points];
    host.touchedFlag = false;
    this.requestUpdate();
  }
  get errors(): readonly string[] {
    const host = getRangeSliderHost(this);
    const errors: string[] = [];
    if (this.error) errors.push(this.error);
    if (this.required && !this.value?.some((v) => v !== null))
      errors.push(host.text('rangeSliderRequired'));
    for (const validator of this.validators ?? []) {
      try {
        const message = validator(host.externalOf(host.points));
        if (message) errors.push(message);
      } catch (error) {
        errors.push(String(error));
      }
    }
    return errors;
  }
  get warnings(): readonly string[] {
    const host = getRangeSliderHost(this);
    if (!this.warn || this.warn.length < 2) return [];
    const [low, high] = this.warn as [number, number];
    return host.points.some((p) => p < low || p > high)
      ? [this.warnMessage || `${low} – ${high}`]
      : [];
  }
  /** Snapshot for tests and debugging. */
  getState(): WarRangeSliderState {
    const host = getRangeSliderHost(this);
    return {
      value: host.externalOf(host.points),
      raw: [...host.points],
      ...host.bounds,
      dirty: this.dirty,
      touched: this.touched,
      pristine: this.pristine,
      disabled: this.disabled,
      readOnly: this.readOnly,
      busy: this.busy,
      errors: this.errors,
      warnings: this.warnings,
    };
  }
  /** Local interaction counts per source; nothing is sent anywhere. */
  getStats(): Record<string, number> {
    const host = getRangeSliderHost(this);
    return { ...host.stats };
  }
  /** Render timings and live resources of this instance. */
  diagnostics(): {
    renders: number;
    lastRenderMs: number;
    timers: number;
    history: number;
    thumbs: number;
  } {
    const host = getRangeSliderHost(this);
    return {
      renders: host.renders,
      lastRenderMs: host.lastRenderMs,
      timers: host.timers.size,
      history: host.undoStack.length,
      thumbs: host.points.length,
    };
  }
}
