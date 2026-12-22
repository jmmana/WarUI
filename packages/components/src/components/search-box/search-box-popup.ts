import { renderMetaValues } from './search-box-meta.js';
import { applyChosenEntry } from './search-box-suggestions.js';
import { msg } from './search-box-api.js';
import { html, nothing } from 'lit';
import { abbreviate } from './extras.js';
import { highlightParts, parseSuggestions } from './suggest.js';
import type { Entry } from './search-box-types.js';
import { SYMBOLS } from './search-box-constants.js';
import type { SearchBoxHost } from './search-box-host.js';

/** Renders a single grouped suggestion option item with highlights, metadata, and remove action. */
function renderPopupOption(host: SearchBoxHost, entry: Entry, index: number, heading: string, marker: unknown) {
  return html`${heading ? html`<li class="group" part="group" role="presentation">${marker}${heading}</li>` : nothing}
        <li
          id=${entry.id}
          class="option"
          part="option"
          role="option"
          aria-selected=${index === host.activeIndex ? 'true' : 'false'}
          @mousedown=${(event: Event) => event.preventDefault()}
          @click=${() => applyChosenEntry(host, entry)}
        >
          <span>${renderLabel(host, entry)}</span>
          ${entry.detail ? html`<span class="detail">${entry.detail}</span>` : nothing}
          ${entry.suggestion ? renderMetaValues(host, entry.suggestion) : nothing}
          ${
            entry.kind === 'recent'
              ? html`<button
                  type="button"
                  class="remove"
                  aria-label=${msg(host, 'searchBoxRemoveRecent', { item: entry.label })}
                  @click=${(event: Event) => {
                    event.stopPropagation();
                    host.recentStore?.remove(entry.label);
                    host.requestUpdate();
                  }}
                >
                  ×
                </button>`
              : nothing
          }
        </li>`;
}

/** Renders grouped popup suggestion list items from computed entries. */
function renderPopupEntries(host: SearchBoxHost, entries: Entry[]) {
    let group: string | undefined;
    let kind: Entry['kind'] | undefined;
    const groups = [...new Set(entries.map((entry) => entry.group ?? ''))];
    return entries.map((entry, index) => {
      const heading =
        entry.group !== group || entry.kind !== kind
          ? (entry.group ??
            (entry.kind === 'suggestion' || entry.kind === 'manual'
              ? ''
              : getKindLabel(host, entry.kind)))
          : '';
      group = entry.group;
      kind = entry.kind;
      const slot = groups.indexOf(entry.group ?? '') % SYMBOLS.length;
      const marker =
        host.palette && entry.group
          ? html`<span class="marker" data-slot=${slot} aria-hidden="true"
              >${SYMBOLS[slot]}</span
            >`
          : nothing;
      return renderPopupOption(host, entry, index, heading, marker);
    });
}

/** Renders error, loading, or empty fallback status item for the suggestion popup. */
function renderPopupStatus(host: SearchBoxHost, entries: Entry[], failed: string, busy: boolean): unknown {
  let body: unknown;
  if (failed) body = html`<li class="state" role="alert">${failed}</li>`;
  else if (busy && !entries.length)
    body = html`<li class="state" role="status">
      ${msg(host, 'searchBoxLoading')}
    </li>`;
  else if (!entries.length) {
    // Without any source of suggestions an empty list would only hide the
    // date, builder and refinement controls under it.
    const source =
      host.provider || host.places || parseSuggestions(host.suggestions)[0];
    const panels = host.dateParsing || host.refine || host.builder;
    if (!host.value || (panels && !source)) return nothing;
    body = html`<li class="state" role="status">
      ${host.emptyText || msg(host, 'searchBoxEmpty')}
    </li>`;
  }
  return body;
}

/** Executes renderPopup for WarSearchBox. */
export function renderPopup(host: SearchBoxHost) {
  if (!host.menuOpen || host.disabled) return nothing;
  const entries = host.entries;
  const failed = host.error || host.fetchError;
  const busy = host.loading || host.fetching;
  const source =
    host.provider || host.places || parseSuggestions(host.suggestions)[0];
  const panels = host.dateParsing || host.refine || host.builder;
  if (!failed && !(busy && !entries.length) && !entries.length && (!host.value || (panels && !source))) return nothing;
  const body = entries.length
    ? renderPopupEntries(host, entries)
    : renderPopupStatus(host, entries, failed, busy);
  return html`<ul
    id="list"
    class="popup"
    part="popup"
    role="listbox"
    aria-label=${msg(host, 'searchBoxLabel')}
  >
    ${body}
  </ul>`;
}

/** Executes kindLabel for WarSearchBox. */
export function getKindLabel(host: SearchBoxHost, kind: Entry['kind']): string {
  if (kind === 'recent') return msg(host, 'searchBoxRecent');
  if (kind === 'saved') return msg(host, 'searchBoxSaved');
  return msg(host, 'searchBoxPopular');
}

/** Executes renderLabel for WarSearchBox. */
export function renderLabel(host: SearchBoxHost, entry: Entry) {
  if (entry.suggestion && host.suggestionTemplate)
    return host.suggestionTemplate(entry.suggestion);
  const label = abbreviate(
    entry.label,
    host.abbreviateAt,
    host.localize.locale,
  );
  if (host.noHighlight || !entry.ranges.length || label !== entry.label)
    return label;
  return highlightParts(entry.label, entry.ranges).map((part) =>
    part.hit ? html`<mark>${part.text}</mark>` : part.text,
  );
}
