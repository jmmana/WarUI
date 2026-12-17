import { getActiveRenderRoot, getShadowActiveElement, syncUpgradePredefinedProperties, handleDestroy, getResourceCounts } from './slider-observers.js';
import { getSliderHost } from './slider-host.js';
import { handleFormReset, handleFormDisabled, handleFormStateRestore, getFormValue } from './slider-form-state.js';
import { handleConnected, handleDisconnected, handleFirstUpdated, handleUpdated } from './slider-lifecycle.js';
import { type WarSliderResourceCounts } from './slider-reliability.js';
import { type PropertyValues } from 'lit';
import { handleWillUpdate } from './slider-will-update.js';
import { type WarSliderChangeSource, type WarSliderInteractionCause } from './slider-event-types.js';
import { applyRawChange } from './slider-change.js';
import { SliderValueApiBase } from './slider-base-value-api.js';

/** Declares the lifecycle, form callback and focus overrides of the slider. */
export class SliderLifecycleBase extends SliderValueApiBase {
  override focus(options?: FocusOptions): void {
    if (this.disabled || this.print || !this.isConnected) return;
    const thumb = getActiveRenderRoot(getSliderHost(this))?.querySelector<HTMLElement>('.thumb');
    if (thumb) {
      thumb.focus(options);
    } else {
      super.focus(options);
      void this.updateComplete.then(() => {
        if (!this.disabled && !this.print && this.isConnected) {
          getActiveRenderRoot(getSliderHost(this))?.querySelector<HTMLElement>('.thumb')?.focus(options);
        }
      });
    }
  }

  override blur(): void {
    if (!this.isConnected) return;
    const thumb = getActiveRenderRoot(getSliderHost(this))?.querySelector<HTMLElement>('.thumb');
    if (thumb && getShadowActiveElement(getSliderHost(this)) === thumb) {
      thumb.blur();
    } else {
      super.blur();
    }
  }

  formResetCallback(): void { handleFormReset(getSliderHost(this)); }

  formDisabledCallback(disabled: boolean): void { handleFormDisabled(getSliderHost(this), disabled); }

  formStateRestoreCallback(state: string | File | FormData | null): void { handleFormStateRestore(getSliderHost(this), state); }

  override attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    super.attributeChangedCallback(name, oldVal, newVal);
    if (name === 'dir' && oldVal !== newVal) {
      this.requestUpdate();
    } else if (name === 'empty-content' && oldVal !== newVal) {
      this.emptyMessage = newVal ?? '';
    }
  }

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: unknown,
  ): void {
    if (this.perf) {
      if (getSliderHost(this).perfPendingRequestsInCycle > 0) {
        getSliderHost(this).perfBatchedCount += 1;
      }
      getSliderHost(this).perfPendingRequestsInCycle += 1;
    }
    super.requestUpdate(name, oldValue, options as never);
  }

  override connectedCallback(): void {
    getSliderHost(this).isDestroyed = false;
    syncUpgradePredefinedProperties(getSliderHost(this));
    super.connectedCallback();
    handleConnected(getSliderHost(this));
  }

  override disconnectedCallback(): void { handleDisconnected(getSliderHost(this), () => super.disconnectedCallback()); }

  /** Releases all listeners, timers, observers, audio contexts, and caches explicitly. */
  destroy(): void { handleDestroy(getSliderHost(this)); }

  /** Returns counts of currently retained listeners, timers, observers, and caches for leak checks. */
  getResourceCounts(): WarSliderResourceCounts { return getResourceCounts(getSliderHost(this)); }

  protected override firstUpdated(): void { handleFirstUpdated(getSliderHost(this)); }

  protected override updated(changed: PropertyValues): void { super.updated(changed); handleUpdated(getSliderHost(this)); }

  protected override willUpdate(changed: PropertyValues): void { handleWillUpdate(getSliderHost(this), changed); }

  private applyRawChange(candidateRaw: number, options: { programmatic: boolean; source: WarSliderChangeSource; cause: WarSliderInteractionCause; emitInput: boolean; emitChange: boolean; stepOverride?: number; skipSnap?: boolean; feedback?: boolean; },): boolean { return applyRawChange(getSliderHost(this), candidateRaw, options); }

  /** Returns the serialized form submission value based on `submitAs` (or `null` when disabled or rating untouched). */
  getFormValue(): string | null { return getFormValue(getSliderHost(this)); }
}
