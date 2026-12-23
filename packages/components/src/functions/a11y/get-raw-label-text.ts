import type { WarButton } from '../../components/button/war-button.js';
import { getSlottedLabelText } from '../../components/button/button-host.js';

/** The visible label text: the default slot, else the host text. */
export function getRawLabelText(host: WarButton): string {
  return getSlottedLabelText(host) || host.textContent?.trim() || '';
}
