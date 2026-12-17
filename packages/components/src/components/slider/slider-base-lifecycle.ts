import { SliderValueValidationPropertiesBase } from './slider-base-value-validation-properties.js';
import { SliderLocalePropertiesBase } from './slider-base-locale-properties.js';
import { SliderInteractionShapePropertiesBase } from './slider-base-interaction-shape-properties.js';
import { SliderDisplayPropertiesBase } from './slider-base-display-properties.js';
import { SliderMediaThemePropertiesBase } from './slider-base-media-theme-properties.js';
import { SliderRuntimePropertiesBase } from './slider-base-runtime-properties.js';
import { SliderStatePropertiesBase } from './slider-base-state-properties.js';
import { handleHostPointerEnter, handleHostPointerLeave, handleHostFocusIn, handleHostFocusOut, handleDocumentVisibilityChange } from './slider-host-events.js';
import { getSliderHost } from './slider-host.js';
import { getActiveRenderRoot, getShadowActiveElement, syncUpgradePredefinedProperties, handleDestroy, getResourceCounts } from './slider-observers.js';
import { handleConnected, handleDisconnected, handleFirstUpdated, handleUpdated } from './slider-lifecycle.js';
import { type WarSliderResourceCounts } from './slider-reliability.js';
import { type PropertyValues } from 'lit';
import { handleWillUpdate } from './slider-will-update.js';
import { renderSlider } from './slider-render.js';
import { SliderDiagnosticsBase } from './slider-base-diagnostics.js';

/** Holds the lifecycle overrides, host listeners, observers and render of the slider. */
export class SliderLifecycleBase extends SliderDiagnosticsBase {
  static override properties = {
    ...SliderValueValidationPropertiesBase.properties,
    ...SliderLocalePropertiesBase.properties,
    ...SliderInteractionShapePropertiesBase.properties,
    ...SliderDisplayPropertiesBase.properties,
    ...SliderMediaThemePropertiesBase.properties,
    ...SliderRuntimePropertiesBase.properties,
    ...SliderStatePropertiesBase.properties,
  };

  /** Getter so wrapper-gen does not force a string-only form value type. */
  static get formAssociated(): boolean {
    return true;
  }

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'dir', 'empty-content'];
  }

  private readonly handleHostPointerEnter = (): void => handleHostPointerEnter(getSliderHost(this));

  private readonly handleHostPointerLeave = (): void => handleHostPointerLeave(getSliderHost(this));

  private readonly handleHostFocusIn = (e: FocusEvent): void => handleHostFocusIn(getSliderHost(this), e);

  private readonly handleHostFocusOut = (e: FocusEvent): void => handleHostFocusOut(getSliderHost(this), e);

  private hasShadowFocusBeforeUpdate = false;

  private unobserveSharedResize: (() => void) | null = null;

  private intersectionObserver: IntersectionObserver | null = null;

  private unobserveSharedIntersection: (() => void) | null = null;

  private lastObservedTrackHeight = 0;

  private lastObservedBaseHeight = 0;

  private skippedHiddenResizes = 0;

  private previousFocusTarget: HTMLElement | null = null;

  private isHostListenersAttached = false;

  private isDestroyed = false;

  private isVisibilityListenerBound = false;

  private readonly handleDocumentVisibilityChange = (): void => handleDocumentVisibilityChange(getSliderHost(this));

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
    this.isDestroyed = false;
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

  override render() { return renderSlider(getSliderHost(this)); }
}
