import type { WarButton } from '../../components/button/war-button.js';
import { getRawLabelText } from './get-raw-label-text.js';
import { getLabelledByText } from './get-labelled-by-text.js';
import { getLoadingMode } from './get-loading-mode.js';

/** The explicit accessible name, or '' when the visible label names the button. */
export function getExplicitName(host: WarButton): string {
  const raw = getRawLabelText(host);
  return (
    host.label.trim() ||
    host.getAttribute('aria-label')?.trim() ||
    getLabelledByText(host) ||
    (getLoadingMode(host) === 'hide' ? raw : '') ||
    (host.imageSrc && !raw ? (host.imageAlt ?? '') : '')
  );
}
