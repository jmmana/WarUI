import type { WarButton } from '../../components/button/war-button.js';

/** The text of the elements named by the host's `aria-labelledby`. */
export function getLabelledByText(host: WarButton): string {
  return (host.getAttribute('aria-labelledby')?.split(/\s+/u) ?? [])
    .map((id) => host.ownerDocument.getElementById(id)?.textContent?.trim())
    .filter(Boolean)
    .join(' ');
}
