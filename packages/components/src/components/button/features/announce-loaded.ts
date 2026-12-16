/** Announces the `loaded` string when an activation finishes loading. Loaded by `announce-loaded`. */
import { buttonLiveRegion } from '../button-content.js';
import { getButtonString, resolveHostLocale } from '../button-text.js';
import type { WarButton } from '../war-button.js';

/** Writes the `loaded` string to the polite live region. */
export function emitLoadedAnnouncement(host: WarButton): void {
  const region = buttonLiveRegion(host.ownerDocument, 'polite');
  region.lang = resolveHostLocale(host) ?? '';
  region.textContent = getButtonString(host, 'loaded') ?? '';
}
