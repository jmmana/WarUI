/** What a field shows when the code of a feature it needs did not download. */
import { html, render } from 'lit';
import type { WarAutocomplete } from './war-autocomplete.js';

/** Draws the error with a Retry button; it needs no code of the feature. */
export function renderLoadFailure(
  host: WarAutocomplete,
  retry: () => void,
): void {
  render(
    html`<div role="alert" part="error">
      ${host.errorText}
      <button type="button" part="retry" @click=${retry}>
        ${host.retryText}
      </button>
    </div>`,
    host.renderRoot as HTMLElement,
    { host },
  );
}
