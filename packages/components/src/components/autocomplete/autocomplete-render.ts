import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import {
  renderAdornment,
  renderFieldLabel,
  renderPrefixAdornment,
} from './autocomplete-render-adornments.js';
import { renderGhost } from './autocomplete-render-ghost.js';
import { renderComboInput } from './autocomplete-render-input.js';
import { renderListbox } from './autocomplete-render-listbox.js';
import type { WarAutocomplete } from './war-autocomplete.js';

/** Executes render for WarAutocomplete. */
export function render(host: AutocompleteHost) {
  const listId = `${host.uid}-list`;
  const active = host.tracker.active;
  const results = host.listMounted ? host.results : [];
  const custom = results.length
    ? host.renderCustomRows(results, active)
    : undefined;
  return html`
    ${renderFieldLabel(host)}
    <div
      part="base"
      class=${host.classNames?.root ?? ''}
      @focusout=${host.onFocusout}
      @pointerenter=${() => {
        if (host.prefetchOnHover) host.prefetch();
      }}
    >
      ${renderPrefixAdornment(host)}<slot name="prefix"></slot>${host.renderPrefix()}${host.renderTags()}
      ${renderComboInput(host, listId, active)}
      ${host.adornmentOrder.map((item) => renderAdornment(host, item))}
      ${renderListbox(host, listId, results, active, custom)}
      ${renderGhost(host)}
      ${host.helperText && !host.shownError ? html`<span part="helper-text">${host.helperText}</span>` : nothing}
      ${host.hint ? html`<span part="hint" id="${host.uid}-hint">${host.hint}</span>` : nothing}
      ${host.shownError ? html`<span part="error-message" id="${host.uid}-error">${host.shownError}</span>` : nothing}
      <span
        part="status"
        data-testid=${ifDefined(host.testId ? `${host.testId}-status` : undefined)}
        role="status"
        aria-live="polite"
        >${host.announcement}</span
      >
    </div>
    ${host.renderAfter()}
  `;
}
