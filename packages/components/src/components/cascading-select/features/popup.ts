/** The popup of the cascading select, loaded when it is opened, inline or searchable. */
import { html, nothing, type TemplateResult } from 'lit';
import { cssomStyle } from '../../../base/cssom-style.js';
import { cascadingSelectFormatMessage, cascadingSelectPath, type CascadingNode } from '../cascading-model.js';
import type { CascadingSelectHost } from '../cascading-select-host.js';
import { getCascadingSelectInternals } from '../cascading-select-internals.js';
import { lang } from '../cascading-select-theme.js';
import { handleColumns } from '../cascading-select-popup.js';
import { handleResults, setQuery, chooseResult } from '../cascading-select-search.js';
import { goBack } from '../cascading-select-interaction.js';
import { renderLabel, renderColumn, renderAccordion, isCompact } from '../cascading-select-render-options.js';
import { getOptionId } from '../cascading-select-render-value.js';

/** The search results listed instead of the columns. */
function renderResults(host: CascadingSelectHost): TemplateResult {
  const internals = getCascadingSelectInternals(host);
  const results = handleResults(host);
  if (internals.remoteLoading)
    return html`<div class="message" role="status">
      ${host.msgs.loading}…
    </div>`;
  if (results.length === 0)
    return html`<div class="message" role="status">
      ${host.noResultsText ?? host.msgs.noResults}
    </div>`;
  return html`<ul
    class="results"
    role="listbox"
    part="results"
    aria-label=${cascadingSelectFormatMessage(host.msgs.results, { count: results.length }, lang(host))}
  >
    ${results.map(
      ({ node, path }, i) =>
        html`<li
          id=${getOptionId(host, node)}
          class="option result"
          part="option result"
          role="option"
          aria-selected=${String(internals.checked.has(node.key))}
          aria-posinset=${i + 1}
          aria-setsize=${results.length}
          data-active=${String(internals.active === node)}
          @click=${() => chooseResult(host, node)}
        >
          <span class="label"
            >${
              host.resultPath && path.length > 1
                ? path
                    .slice(0, -1)
                    .map((p) => html`${p.label}${host.resultSeparator}`)
                : nothing
            }${renderLabel(host, node)}</span
          >
        </li>`,
    )}
  </ul>`;
}

/** Renders the breadcrumb header and the back button. */
function renderPathHeader(host: CascadingSelectHost, compact: boolean) {
  const internals = getCascadingSelectInternals(host);
  return host.pathHeader || compact
        ? html`<div class="header" part="path-header">
            ${compact && internals.path.length > 0 ? html`<button type="button" class="back" @click=${() => goBack(host)}>‹ ${host.msgs.back}</button>` : nothing}
            ${internals.path.map(
              (n) =>
                html`<button
                  type="button"
                  class="crumb"
                  @click=${() => {
                    internals.path = cascadingSelectPath(n);
                    host.emit('pathclick', { node: n });
                    host.requestUpdate();
                  }}
                >
                  ${n.label}
                </button>`,
            )}
          </div>`
        : nothing;
}

/** Renders the search input of the popup. */
function renderSearchInput(host: CascadingSelectHost, activeId: string | undefined) {
  const internals = getCascadingSelectInternals(host);
  return host.showSearch
        ? html`<input
            class="search"
            part="search"
            type="search"
            role="searchbox"
            aria-label=${host.msgs.search}
            placeholder=${host.msgs.search}
            aria-controls=${`${internals.id}-list`}
            aria-activedescendant=${activeId ?? nothing}
            .value=${internals.query}
            @input=${(e: Event) => setQuery(host, (e.target as HTMLInputElement).value)}
          />`
        : nothing;
}

/** Renders the results, accordion or column views of the popup. */
function renderColumns(host: CascadingSelectHost, searching: boolean, visible: CascadingNode[][], base: number) {
  const internals = getCascadingSelectInternals(host);
  return searching
          ? renderResults(host)
          : host.display === 'accordion'
            ? renderAccordion(host, internals.tree.roots)
            : visible.map((nodes, i) =>
                renderColumn(host, 
                  nodes,
                  base + i,
                  base + i > 0 ? internals.path[base + i - 1] : undefined,
                ),
              );
}

/** The popup, or nothing while it is closed and not inline. */
export function render(host: CascadingSelectHost): TemplateResult | typeof nothing {
  const internals = getCascadingSelectInternals(host);
  if (!host.open && !host.inline) return nothing;
  const searching = internals.query.trim().length > 0;
  const columns = handleColumns(host);
  const compact = isCompact(host);
  const visible = compact ? columns.slice(-1) : columns;
  const base = compact ? columns.length - 1 : 0;
  const activeId = internals.active ? getOptionId(host, internals.active) : undefined;
  return html`<div
    id=${`${internals.id}-popup`}
    class="popup"
    part="popup"
    data-display=${host.display}
    data-vertical=${internals.vertical}
    data-align=${internals.align}
    data-compact=${String(compact)}
    style=${cssomStyle({ '--_offset': `${host.offset}px`, '--_col-width': host.columnWidth === 'auto' ? 'max-content' : host.columnWidth, '--_max-height': host.maxHeight ?? host.height })}
    @keydown=${internals.onKeydown}
  >
    ${renderPathHeader(host, compact)}
    ${renderSearchInput(host, activeId)}
    ${host.multiple && host.showSelectAll ? html`<button type="button" class="select-all" @click=${() => host.selectAll()}>${host.msgs.selectAll}</button>` : nothing}
    <div
      id=${`${internals.id}-list`}
      class="columns"
      part="columns"
      role="tree"
      aria-multiselectable=${host.multiple ? 'true' : nothing}
      aria-label=${host.label || host.msgs.placeholder}
    >
      ${renderColumns(host, searching, visible, base)}
    </div>
    ${host.error !== undefined && host.error !== null ? html`<div class="message error" role="alert">${host.errorTemplate ? host.errorTemplate(host.error) : host.msgs.loadError}</div>` : nothing}
    ${internals.tree.roots.length === 0 && !searching ? html`<div class="message">${host.emptyTemplate ? host.emptyTemplate() : host.msgs.empty}</div>` : nothing}
  </div>`;
}
