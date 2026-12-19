import type { CascadingNode } from './cascading-model.js';
import { html, nothing, type TemplateResult } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { cascadingSelectFormatMessage, cascadingSelectPath, cascadingSelectPathText } from './cascading-model.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import type { WarCascadingSelect } from './war-cascading-select.js';
import { tree, live, valid, msgs, selectedNodes } from './cascading-select-state.js';
import { lang } from './cascading-select-theme.js';
import { clear } from './cascading-select-form.js';
import { toggle, handleColumns, select, selectAll } from './cascading-select-popup.js';
import { handleResults, search, setQuery, chooseResult } from './cascading-select-search.js';
import { onKeydown, goBack } from './cascading-select-interaction.js';
import { renderValue, renderLabel, optionId, renderColumn, renderAccordion, isCompact } from './cascading-select-render-options.js';

/** Executes renderResults for WarCascadingSelect. */
export function renderResults(host: CascadingSelectHost): TemplateResult {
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
          id=${optionId(host, node)}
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

/** Renders the clear button when the field can be cleared. */
function renderClearButton(host: CascadingSelectHost, count: number) {
  return host.clearable && count > 0 && !host.disabled && !host.readOnly
          ? html`<button
              type="button"
              class="clear"
              part="clear"
              aria-label=${host.msgs.clear}
              @click=${(e: Event) => {
                e.stopPropagation();
                host.clear();
              }}
            >
              ×
            </button>`
          : nothing;
}

/** Renders the error or help status message under the field. */
function renderStatus(host: CascadingSelectHost) {
  const internals = getCascadingSelectInternals(host);
  return internals.touched && !internals.valid
        ? html`<div
            class="status error"
            id=${`${internals.id}-msg`}
            part="status"
            role="alert"
          >
            ${internals.message}
          </div>`
        : host.statusMessage
          ? html`<div class="status" id=${`${internals.id}-msg`} part="status">
              ${host.statusMessage}
            </div>`
          : nothing;
}

/** Executes renderPopup for WarCascadingSelect. */
export function renderPopup(host: CascadingSelectHost): TemplateResult | typeof nothing {
  const internals = getCascadingSelectInternals(host);
  if (!host.open && !host.inline) return nothing;
  const searching = internals.query.trim().length > 0;
  const columns = handleColumns(host);
  const compact = isCompact(host);
  const visible = compact ? columns.slice(-1) : columns;
  const base = compact ? columns.length - 1 : 0;
  const activeId = internals.active ? optionId(host, internals.active) : undefined;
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

/** Executes render for WarCascadingSelect. */
export function render(host: CascadingSelectHost): TemplateResult {
  const internals = getCascadingSelectInternals(host);
  const start = performance.now();
  const nodes = host.selectedNodes;
  const active =
    host.open && internals.active ? optionId(host, internals.active) : undefined;
  const result = html`
    <div
      class="field"
      part="field"
      data-testid=${host.testMode ? 'cascading-field' : nothing}
      role="combobox"
      tabindex=${host.disabled ? '-1' : '0'}
      aria-haspopup="tree"
      aria-expanded=${String(host.open)}
      aria-controls=${`${internals.id}-popup`}
      aria-label=${host.label || nothing}
      aria-disabled=${host.disabled ? 'true' : nothing}
      aria-readonly=${host.readOnly ? 'true' : nothing}
      aria-required=${host.required ? 'true' : nothing}
      aria-describedby=${host.statusMessage || (internals.touched && !internals.valid) ? `${internals.id}-msg` : nothing}
      aria-invalid=${!internals.valid || host.status === 'error' ? 'true' : nothing}
      aria-activedescendant=${host.focusModel === 'descendant' ? (active ?? nothing) : nothing}
      data-value-text=${nodes.map((n) => cascadingSelectPathText(n, ', ')).join('; ')}
      @click=${() => !host.inline && host.toggle()}
      @keydown=${internals.onKeydown}
    >
      <slot name="prefix"></slot>
      ${renderValue(host)}
      ${renderClearButton(host, nodes.length)}
      <slot name="suffix"></slot>
      <span class="arrow" part="arrow" aria-hidden="true">▾</span>
    </div>
    ${renderStatus(host)}
    ${renderPopup(host)}
    <div class="live" role="status" aria-live="polite" aria-atomic="true">
      ${internals.live}
    </div>
  `;
  internals.renderMs = performance.now() - start;
  return result;
}
