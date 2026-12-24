/** What a draw applies to the host for its theme, density, locale and direction. */
import type { DataViewHost } from './data-view-host.js';
import { dataViewFeatures as F, registerDataViewFeatures } from './features.js';

/** Applies every registered theme and locale step to a drawn view. */
export function syncLook(host: DataViewHost): void {
  F.syncTheme?.(host);
  F.syncDensity?.(host);
  if (host.theme) F.syncTokens?.(host);
  F.syncStates?.(host);
  F.syncMotion2?.(host);
  F.syncParts?.(host);
  F.syncConditional?.(host);
  F.syncUnstyled?.(host);
  F.syncScope?.(host);
  if (host.indexBar) F.syncIndex?.(host);
  if (host.hasAttribute('dir') || host.locale) F.syncDir?.(host);
  if (host.formatting?.relativeRefreshInterval !== undefined)
    F.syncRelative?.(host as never);
}

registerDataViewFeatures({ syncLook });
