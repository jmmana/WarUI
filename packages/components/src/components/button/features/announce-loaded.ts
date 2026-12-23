/** Announces the `loaded` string when an activation finishes loading. Loaded by `announce-loaded`. */
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { getButtonLiveRegion } from '../button-content.js';
import { getButtonString, resolveHostLocale } from '../button-text.js';
import type { WarButton } from '../war-button.js';

/** Writes the `loaded` string to the polite live region. */
export function emitLoadedAnnouncement(host: WarButton): void {
  const region = getButtonLiveRegion(host.ownerDocument, 'polite');
  region.lang = resolveHostLocale(host) ?? '';
  region.textContent = getButtonString(host, 'loaded') ?? '';
}

/** Loads the loading feature up front, so its busy announcement comes first. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'loading');
  return {};
}
