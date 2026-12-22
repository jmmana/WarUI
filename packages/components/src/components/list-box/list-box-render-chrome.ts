import { html, nothing, type TemplateResult } from 'lit';
import { readText } from './list-box-model.js';
import type { ListBoxHost } from './list-box-host.js';

/** Executes button for WarListBox. */
export function button(host: ListBoxHost, label: string, run: () => unknown, pressed?: boolean,): TemplateResult {
  return html`<button
    type="button"
    part="button"
    aria-pressed=${pressed === undefined ? nothing : String(pressed)}
    ?disabled=${host.disabled || host.disabledByForm}
    @click=${() => void run()}
  >
    ${label}
  </button>`;
}

/** Renders the search box with its history. */
function renderSearch(host: ListBoxHost) {
  return html`
    ${
      host.searchable
        ? html`<input
              type="search"
              part="search"
              role="searchbox"
              aria-label=${host.placeholder || host.text('listBoxSearch')}
              placeholder=${host.placeholder || host.text('listBoxSearch')}
              list=${host.searchHistory ? 'history' : nothing}
              .value=${host.query}
              ?disabled=${host.disabled}
              @input=${(e: Event) => {
                const query = (e.target as HTMLInputElement).value;
                if (host.loadItems)
                  host.later(
                    'search',
                    () => void host.search(query),
                    host.debounce,
                  );
                else void host.search(query);
              }}
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  host.focus();
                }
                if (e.key === 'Enter' && host.findMode)
                  host.nextMatch(e.shiftKey ? -1 : 1);
              }}
            />
            ${
              host.searchHistory
                ? html`<datalist id="history">
                      ${host.searches.map((q) => html`<option value=${q}></option>`)}
                    </datalist>
                    <div class="tools" part="history">
                      ${host.searches.map((q) =>
                        host.button(q, () => host.search(q)),
                      )}
                    </div>`
                : nothing
            }`
        : nothing
    }
  `;
}

/** Renders the match counter and the previous and next match buttons. */
function renderFindControls(host: ListBoxHost, matches: readonly string[]) {
  return html`
    ${
      host.findMode && host.query
        ? html`<div class="tools">
            <span
              >${
                matches.length
                  ? `${host.digits(host.matchIndex + 1)}/${host.digits(matches.length)}`
                  : host.digits(0)
              }</span
            >
            ${host.button('↑', () => host.nextMatch(-1))}
            ${host.button('↓', () => host.nextMatch())}
          </div>`
        : nothing
    }
  `;
}

/** Renders the facet filter buttons. */
function renderFacets(host: ListBoxHost) {
  return html`
    ${
      host.facets
        ? html`<div class="tools" part="facets">
            ${host.facets.map(
              (facet) =>
                html`<span>${facet.label}:</span>${[
                    ...new Set(
                      host.entries
                        .map((e) => readText(e.item, facet.field))
                        .filter(Boolean),
                    ),
                  ].map((v) =>
                    host.button(
                      v,
                      () => host.toggleFacet(facet.field, v),
                      host.facetsOn.has(`${facet.field}=${v}`),
                    ),
                  )}`,
            )}
          </div>`
        : nothing
    }
  `;
}

/** Renders the select all, clear and invert buttons. */
function renderBulkActions(host: ListBoxHost) {
  return html`
    ${
      host.selectAllControl && host.multiple
        ? html`<div class="tools">
            ${host.button(host.text('listBoxSelectAll'), () =>
              host.selectAll('button'),
            )}
            ${host.button(host.text('listBoxClear'), () => host.clear())}
            ${host.button(host.text('listBoxInvert'), () => host.invert())}
          </div>`
        : nothing
    }
  `;
}

/** Executes renderTools for WarListBox. */
export function renderTools(host: ListBoxHost): TemplateResult {
  const matches = host.findMode ? host.matchedValues : [];
  return html`
    ${renderSearch(host)}
    ${renderFindControls(host, matches)}
    ${renderFacets(host)}
    ${renderBulkActions(host)}
  `;
}

export { renderFooter } from './list-box-render-footer.js';
