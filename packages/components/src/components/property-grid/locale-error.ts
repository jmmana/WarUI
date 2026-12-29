/** The message the grid shows when a locale could not be loaded. */
import { html, nothing } from 'lit';
import type { WarPropertyGrid } from './war-property-grid.js';

const failed = new WeakMap<WarPropertyGrid, string>();

/** Shows a message, or takes it away with `undefined`. */
export function setLocaleError(host: WarPropertyGrid, message?: string): void {
  if (message === undefined) failed.delete(host);
  else failed.set(host, message);
  host.requestUpdate();
}

/** The message under the rows; the live region has already said it. */
export function renderLocaleError(host: WarPropertyGrid): unknown {
  const message = failed.get(host);
  return message ? html`<p part="error locale-error">${message}</p>` : nothing;
}
