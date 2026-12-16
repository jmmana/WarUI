/** The accessible name parts several content features read. */
import { enumOr } from '../../base/variants.js';
import { getSlottedLabelText, isButtonBusy } from './button-host.js';
import { LOADING_LABELS } from './button-options.js';
import type { WarButton } from './war-button.js';

/** The text of the elements named by the host's `aria-labelledby`. */
export function getLabelledByText(host: WarButton): string {
  return (host.getAttribute('aria-labelledby')?.split(/\s+/u) ?? [])
    .map((id) => host.ownerDocument.getElementById(id)?.textContent?.trim())
    .filter(Boolean)
    .join(' ');
}

/** What the label does while busy: `keep`, `hide` or `replace`. */
export function getLoadingMode(host: WarButton): 'keep' | 'hide' | 'replace' {
  return isButtonBusy(host)
    ? enumOr(host.labelWhileLoading, LOADING_LABELS, 'keep')
    : 'keep';
}

/** The visible label text: the default slot, else the host text. */
export function getRawLabelText(host: WarButton): string {
  return getSlottedLabelText(host) || host.textContent?.trim() || '';
}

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
