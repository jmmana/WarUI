import type { MultiSelectFactoryOptions, MultiSelectHandle } from './ms-factory.js';
import type { MultiSelectInputModality, MultiSelectPanelMode } from './ms-mobile.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { onOnline, onOffline } from './multi-select-lifecycle.js';
import { isDestroyed, closeSrc } from './multi-select-lifecycle.js';
import { subscribe, mountInto, onResize, isMobileMode, updateViewport, panelModeResolved, lastInputModality, noteModality, snapSheet, nativeUnsupportedFeatures } from './multi-select-lifecycle.js';
import { MultiSelectBaseKeyboard } from './multi-select-base-keyboard.js';
import { syncSetupSource, handleStopAsync, handleResumeAsync, teardownSource } from './multi-select-data-source.js';
import { endGesture } from './multi-select-pointer.js';

export class MultiSelectBaseLifecycle extends MultiSelectBaseKeyboard {
  private readonly onOnline = (): void => onOnline(getMultiSelectHost(this));

  private readonly onOffline = (): void => onOffline(getMultiSelectHost(this));

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const ok = super.emit(name, detail, options);
    if (getMultiSelectHost(this).unifiedEvents && name !== 'event')
      super.emit('event', {
        type: `war-${name}`,
        source: 'war-multi-select',
        timestamp: Date.now(),
        target: this,
        payload: detail,
      });
    return ok;
  }

  /** Whether destroy() ran (A20-F28). */
  get isDestroyed(): boolean { return isDestroyed(getMultiSelectHost(this)); }

  /** Aborts pending work and detaches; later calls are no-ops (A20-F28). */
  destroy(options: { flush?: boolean } = {}): void { closeSrc(getMultiSelectHost(this), options); }

  /** Subscribes to a selected slice of the state; returns the unsubscribe (A20-F22). */
  subscribe<T>(listener: (slice: T) => void, selector?: (state: { count: number; query: string; open: boolean }) => T, equal?: (a: T, b: T) => boolean,): () => void { return subscribe<T>(getMultiSelectHost(this), listener, selector, equal); }

  /** Mounts a new field into host with the vanilla factory (A21-F01). */
  mountInto(host: HTMLElement, options: MultiSelectFactoryOptions,): MultiSelectHandle { return mountInto(getMultiSelectHost(this), host, options); }

  private readonly onResize = (): void => onResize(getMultiSelectHost(this));

  /** Whether the field is currently in mobile mode (A23-F01). */
  isMobileMode(): boolean { return isMobileMode(getMultiSelectHost(this)); }

  /** Feeds a measured width; flips the mobile mode and emits mobile-mode-change (A23-F01). */
  updateViewport(width: number): boolean { return updateViewport(getMultiSelectHost(this), width); }

  /** Panel mode in effect (A23-F06, F24). */
  get panelModeResolved(): MultiSelectPanelMode { return panelModeResolved(getMultiSelectHost(this)); }

  /** Last input device seen on the field (A23-F24). */
  get lastInputModality(): MultiSelectInputModality { return lastInputModality(getMultiSelectHost(this)); }

  /** Records the input modality, for example from a pointer or key event (A23-F24). */
  noteModality(modality: MultiSelectInputModality): void { noteModality(getMultiSelectHost(this), modality); }

  /** Moves the sheet to a snap point and emits sheet-snap-change (A23-F07). */
  snapSheet(index: number): boolean { return snapSheet(getMultiSelectHost(this), index); }

  /** Features lost when the native fallback is used (A23-F16). */
  nativeUnsupportedFeatures(): string[] { return nativeUnsupportedFeatures(getMultiSelectHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('invalid', getMultiSelectHost(this).handleInvalidEvent);
    handleResumeAsync(getMultiSelectHost(this));
    document.addEventListener('pointerdown', getMultiSelectHost(this).handleDocPointerDownEvent, true);
    document.addEventListener('pointermove', getMultiSelectHost(this).handleDocPointerMoveEvent);
    document.addEventListener('pointerup', getMultiSelectHost(this).handleDocPointerEndEvent);
    document.addEventListener('pointercancel', getMultiSelectHost(this).handleDocPointerCancelEvent);
    globalThis.addEventListener?.('blur', getMultiSelectHost(this).handleWindowBlurEvent);
    globalThis.addEventListener?.('resize', this.onResize);
    globalThis.addEventListener?.('online', this.onOnline);
    globalThis.addEventListener?.('offline', this.onOffline);
    if (getMultiSelectHost(this).dataSource && !getMultiSelectHost(this).source) syncSetupSource(getMultiSelectHost(this));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('invalid', getMultiSelectHost(this).handleInvalidEvent);
    document.removeEventListener('pointerdown', getMultiSelectHost(this).handleDocPointerDownEvent, true);
    document.removeEventListener('pointermove', getMultiSelectHost(this).handleDocPointerMoveEvent);
    document.removeEventListener('pointerup', getMultiSelectHost(this).handleDocPointerEndEvent);
    document.removeEventListener('pointercancel', getMultiSelectHost(this).handleDocPointerCancelEvent);
    globalThis.removeEventListener?.('blur', getMultiSelectHost(this).handleWindowBlurEvent);
    clearTimeout(getMultiSelectHost(this).searchTimer);
    handleStopAsync(getMultiSelectHost(this));
    endGesture(getMultiSelectHost(this), false);
    getMultiSelectHost(this).unlockScroll?.();
    getMultiSelectHost(this).unlockScroll = undefined;
    globalThis.removeEventListener?.('online', this.onOnline);
    globalThis.removeEventListener?.('resize', this.onResize);
    globalThis.removeEventListener?.('offline', this.onOffline);
    getMultiSelectHost(this).sourceOff?.();
    getMultiSelectHost(this).sourceOff = undefined;
    teardownSource(getMultiSelectHost(this));
  }
}
