import type { MultiSelectFactoryOptions, MultiSelectHandle } from './ms-factory.js';
import type { MultiSelectInputModality, MultiSelectPanelMode } from './ms-mobile.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { MultiSelectStore } from './ms-api.js';
import { createMultiSelect } from './ms-factory.js';
import { multiSelectIsMobile, multiSelectNativeUnsupported, multiSelectResolvePanelMode } from './ms-mobile.js';
import { teardownSource } from './multi-select-data-source.js';

/** Executes subscribe for WarMultiSelect. */
export function subscribe<T>(host: MultiSelectHost, listener: (slice: T) => void, selector?: (state: { count: number; query: string; open: boolean }) => T, equal?: (a: T, b: T) => boolean,): () => void {
  host.storeCache ??= new MultiSelectStore(() => host.storeState());
  return host.storeCache.subscribe(listener, selector, equal);
}

/** Executes mountInto for WarMultiSelect. */
export function mountInto(self: MultiSelectHost, host: HTMLElement, options: MultiSelectFactoryOptions,): MultiSelectHandle {
  return createMultiSelect(host, options);
}

/** Handles onResize callback for WarMultiSelect. */
export function onResize(host: MultiSelectHost): void {
  const w =
    host.breakpointSource === 'container'
      ? host.clientWidth
      : (globalThis.innerWidth ?? 0);
  host.updateViewport(w);
}

/** Executes isMobileMode for WarMultiSelect. */
export function isMobileMode(host: MultiSelectHost): boolean {
  return host.mobileNow;
}

/** Executes updateViewport for WarMultiSelect. */
export function updateViewport(host: MultiSelectHost, width: number): boolean {
  host.viewWidth = width;
  const next = multiSelectIsMobile(width, host.mobileBreakpoint);
  if (next === host.mobileNow) return false;
  host.mobileNow = next;
  host.emit('mobile-mode-change', { mobile: next, width });
  host.requestUpdate();
  return true;
}

/** Computes panelModeResolved for WarMultiSelect. */
export function panelModeResolved(host: MultiSelectHost): MultiSelectPanelMode {
  return multiSelectResolvePanelMode({
    mode: host.panelMode,
    mobileMode: host.mobilePanelMode,
    mobile: host.mobileNow,
    optionCount: host.results.length,
    fullscreenThreshold: host.fullscreenThreshold,
    modality: host.modality,
    modalityAware: host.modalityAware,
  });
}

/** Computes lastInputModality for WarMultiSelect. */
export function lastInputModality(host: MultiSelectHost): MultiSelectInputModality {
  return host.modality;
}

/** Executes noteModality for WarMultiSelect. */
export function noteModality(host: MultiSelectHost, modality: MultiSelectInputModality): void {
  host.modality = modality;
}

/** Executes snapSheet for WarMultiSelect. */
export function snapSheet(host: MultiSelectHost, index: number): boolean {
  if (index < 0 || index >= host.sheetSnapPoints.length) return false;
  host.sheetInitialSnap = index;
  host.emit('sheet-snap-change', {
    index,
    height: host.sheetSnapPoints[index],
  });
  return true;
}

/** Executes nativeUnsupportedFeatures for WarMultiSelect. */
export function nativeUnsupportedFeatures(host: MultiSelectHost): string[] {
  return multiSelectNativeUnsupported({
    grouped: host.groupBy !== undefined && host.groupBy !== '',
    hasTemplates:
      host.optionTemplate !== undefined || host.tagTemplate !== undefined,
    maxSelected: host.maxSelected,
    virtual: host.virtualScroll,
    allowCreate: host.allowCreate,
  });
}

/** Handles onOnline callback for WarMultiSelect. */
export function onOnline(host: MultiSelectHost): void {
  host.offline = false;
  host.source?.retry();
}

/** Handles onOffline callback for WarMultiSelect. */
export function onOffline(host: MultiSelectHost): void {
  host.offline = true;
}

/** Computes isDestroyed for WarMultiSelect. */
export function isDestroyed(host: MultiSelectHost): boolean {
  return host.destroyed;
}

/** Executes destroy for WarMultiSelect. */
export function closeValue(host: MultiSelectHost, options: { flush?: boolean } = {}): void {
  if (host.destroyed) return;
  host.destroyed = true;
  if (options.flush) host.persistNow();
  host.searchAbort?.abort();
  clearTimeout(host.searchTimer);
  for (const c of host.pendingControllers.values()) c.abort();
  host.emit('destroy', { flushed: options.flush === true });
  teardownSource(host);
}
