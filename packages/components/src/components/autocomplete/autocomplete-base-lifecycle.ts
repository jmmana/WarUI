import { AutocompleteBaseKeyboardVirtual } from './autocomplete-base-keyboard-virtual.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { autoCompleteRedactQuery } from './autocomplete-security.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseLifecycle extends AutocompleteBaseKeyboardVirtual {
  override connectedCallback(): void {
    const host = getAutocompleteHost(this);
    super.connectedCallback();
    window.addEventListener('scroll', host.onScrollOrResize, true);
    window.addEventListener('resize', host.onScrollOrResize);
    window.addEventListener('online', host.onConnectivity);
    window.addEventListener('offline', host.onConnectivity);
    host.initialValue ??= host.value;
    if (host.effectiveDataSource() && !host.source) host.setupSource();
  }

  override disconnectedCallback(): void {
    const host = getAutocompleteHost(this);
    super.disconnectedCallback();
    window.removeEventListener('scroll', host.onScrollOrResize, true);
    window.removeEventListener('resize', host.onScrollOrResize);
    window.removeEventListener('online', host.onConnectivity);
    window.removeEventListener('offline', host.onConnectivity);
    host.teardownSource();
    host.resizeObs?.disconnect();
    if (host.storageSync)
      window.removeEventListener('storage', host.storageSync);
    host.storageSync = undefined;
    host.viewportOff?.();
    host.resizeObs = undefined;
  }

  private sheetOpened(): void {
    const host = getAutocompleteHost(this);
    if (!host.open) return;
    if (!host.presentationLockWhileOpen || host.presentation === 'dropdown')
      host.syncPresentation();
    if (!host.inSheetMode || host.sheetOpen) return;
    autoCompleteFeature('sheet').sheetOpened(this as unknown as WarAutocomplete);
  }

  private sheetClosed(): void {
    if (!getAutocompleteHost(this).sheetOpen) return;
    autoCompleteFeature('sheet').sheetClosed(this as unknown as WarAutocomplete);
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const host = getAutocompleteHost(this);
    if (
      host.redactQuery !== 'none' &&
      detail !== null &&
      typeof detail === 'object' &&
      typeof (detail as { query?: unknown }).query === 'string'
    ) {
      detail = {
        ...(detail as object),
        query: autoCompleteRedactQuery(
          (detail as unknown as { query: string }).query,
          host.redactQuery,
        ),
      } as unknown as T;
    }
    if (host.debugEvents) {
      host.eventLog.push({
        name,
        sequence: ++host.eventSeq,
        timestamp: performance.now(),
        ...(name === 'request' ? { detail } : {}),
      });
      if (host.eventLog.length > 200) host.eventLog.shift();
    }
    host.bus.emit(name, detail);
    return super.emit(name, detail, options);
  }
}
