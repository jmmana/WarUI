import { AutocompleteBaseKeyboardVirtual } from './autocomplete-base-keyboard-virtual.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { autoCompleteRedactQuery } from './autocomplete-security.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { applyTeardownSource } from './autocomplete-cache-source-scopes.js';
import { autocompleteSurface } from './autocomplete-surface-loader.js';
import { syncPresentation } from './autocomplete-overlay-portal.js';

export class AutocompleteBaseLifecycle extends AutocompleteBaseKeyboardVirtual {
  override connectedCallback(): void {
    const host = getAutocompleteHost(this);
    super.connectedCallback();
    autocompleteSurface.loadOnUse(this);
    window.addEventListener('scroll', host.handleScrollOrResize, true);
    window.addEventListener('resize', host.handleScrollOrResize);
    window.addEventListener('online', host.handleConnectivity);
    window.addEventListener('offline', host.handleConnectivity);
    host.initialValue ??= host.value;
    if (host.getEffectiveDataSource() && !host.source) host.applySetupSource();
  }

  override disconnectedCallback(): void {
    const host = getAutocompleteHost(this);
    super.disconnectedCallback();
    window.removeEventListener('scroll', host.handleScrollOrResize, true);
    window.removeEventListener('resize', host.handleScrollOrResize);
    window.removeEventListener('online', host.handleConnectivity);
    window.removeEventListener('offline', host.handleConnectivity);
    applyTeardownSource(host);
    host.resizeObs?.disconnect();
    if (host.storageSync)
      window.removeEventListener('storage', host.storageSync);
    host.storageSync = undefined;
    host.viewportOff?.();
    host.resizeObs = undefined;
  }

  private applySheetOpened(): void {
    const host = getAutocompleteHost(this);
    if (!host.open) return;
    if (!host.presentationLockWhileOpen || host.presentation === 'dropdown')
      syncPresentation(host);
    if (!host.inSheetMode || host.isSheetOpen) return;
    autoCompleteFeature('sheet').applySheetOpened(this as unknown as WarAutocomplete);
  }

  private applySheetClosed(): void {
    if (!getAutocompleteHost(this).isSheetOpen) return;
    autoCompleteFeature('sheet').applySheetClosed(this as unknown as WarAutocomplete);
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
