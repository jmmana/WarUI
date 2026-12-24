import { getKbGroupChecked } from './multi-select-keyboard.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectPlaceholderFor } from './ms-mobile.js';
import { getLocalText } from './ms-i18n.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import { kbGroupKeys } from './multi-select-keyboard.js';
import { computeResults, setOpen } from './multi-select-open-state.js';
import { renderKeyHelp } from './multi-select-render-chips.js';
import { renderVirtual } from './multi-select-render-groups.js';
import { renderOption, bulkPressed } from './multi-select-render-options.js';
import { renderCreateRow } from './multi-select-render-panel.js';

/** Renders the combobox text input. */
export function renderSearchInput(host: MultiSelectHost, values: readonly unknown[], listId: string, active: MultiSelectHost['tracker']['active']) {
  return html`
      <input
        part="input"
        type="text"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        aria-expanded=${String(host.open)}
        aria-controls=${listId}
        aria-activedescendant=${ifDefined(host.open && host.focusStrategy !== 'roving' ? (host.activeGroup !== undefined ? `${host.uid}-group-${kbGroupKeys(host).indexOf(host.activeGroup)}` : active ? `${host.uid}-opt-${active.id}` : undefined) : undefined)}
        aria-label=${ifDefined(host.label || undefined)}
        aria-required=${ifDefined(host.required ? 'true' : undefined)}
        aria-invalid=${ifDefined(host.errorsVisible ? 'true' : undefined)}
        aria-describedby=${ifDefined(getDescriptionIds(host))}
        .value=${host.query}
        dir=${ifDefined(host.inputDir === 'auto' ? 'auto' : undefined)}
        @compositionend=${() => {
          if (host.filterDuringComposition) return;
          host.source?.input(host.query);
          host.results = computeResults(host);
          host.tracker.update(host.results);
          host.requestUpdate();
        }}
        placeholder=${values.length === 0 ? multiSelectPlaceholderFor(host.viewWidth, host.placeholder, host.compactPlaceholder, host.compactThreshold) : ''}
        ?disabled=${host.disabled || host.isFormDisabled}
        ?readonly=${host.readonly || !host.filterable}
        @input=${host.handleInputEvent}
        @paste=${host.onPaste}
        @keydown=${host.handleKeydownEvent}
        @click=${() => {
          if (host.openOn.includes('click')) setOpen(host, true);
        }}
      />
  `;
}

/** Renders the chevron, select-all and panel search controls. */
export function renderControlButtons(host: MultiSelectHost) {
  return html`
      ${
        host.chevron
          ? html`<button
              part="chevron"
              type="button"
              tabindex="-1"
              aria-hidden="true"
              ?disabled=${host.locked}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => {
                host.input?.focus();
                setOpen(host, !host.open);
              }}
            >
              ▾
            </button>`
          : nothing
      }
      ${
        host.selectAll && !host.locked && host.results.length > 0
          ? html`<button
              part="bulk"
              type="button"
              aria-pressed=${bulkPressed(host)}
              @click=${host.onBulk}
            >
              ${
                host.bulk().state('visible') === 'all'
                  ? host.clearAllText
                  : host.selectAllText
              }
            </button>`
          : nothing
      }
      ${renderPanelSearch(host)}
  `;
}

/** Renders the search box shown inside the panel. */
function renderPanelSearch(host: MultiSelectHost) {
  return host.filterPlacement === 'panel'
          ? html`<input
              part="panel-search"
              type="search"
              autocomplete="off"
              aria-label=${host.label || 'Search'}
              .value=${host.query}
              @input=${(e: Event) =>
                host.setFilter((e.target as HTMLInputElement).value)}
            />`
          : nothing;
}

/** Renders the option list container. */
export function renderListbox(host: MultiSelectHost, listId: string) {
  return html`
      <div
        part="listbox"
        role="listbox"
        id=${listId}
        aria-multiselectable="true"
        aria-busy=${ifDefined(host.source?.state === 'loading' ? 'true' : undefined)}
        aria-label=${ifDefined(host.label || undefined)}
        ?hidden=${!host.open}
        style=${styleMap(getListboxStyle(host))}
        @scroll=${host.handleScrollEvent}
      >
        ${renderCreateRow(host, 'first')}
        ${renderListContent(host)}
        ${renderCreateRow(host, 'last')}
      </div>
  `;
}

/** Renders the options, or the loading, error and empty state. */
function renderListContent(host: MultiSelectHost) {
  return html`
        ${
          host.results.length === 0
            ? host.source?.state === 'loading'
              ? html`<div part="empty loading" role="presentation">
                  ${host.loadingText}
                </div>`
              : host.source?.state === 'error'
                ? html`<div part="empty error" role="presentation">
                    ${host.errorText}
                    <button
                      part="retry"
                      type="button"
                      @click=${() => host.source?.retry()}
                    >
                      Retry
                    </button>
                  </div>`
                : host.source && host.source.state !== 'empty'
                  ? nothing
                  : html`<div part="empty" role="presentation">
                      ${host.noResultsText}
                    </div>`
            : host.panelLayout === 'columns' && host.treeData.length > 0
              ? host.renderFeature('columns')
              : host.virtualActive
                ? renderVirtual(host)
                : host.groupRows
                  ? host.renderFeature('groupBy', { option: renderOption, isChecked: getKbGroupChecked })
                  : host.results.map((option) => renderOption(host, option))
        }
  `;
}

/** Renders the offline note, totals, footer slot, apply bar, key help and live status. */
export function renderPanelFooter(host: MultiSelectHost) {
  return html`
      ${host.offline ? html`<div part="offline" role="status">${host.offlineText}</div>` : nothing}
      ${
        host.serverTotal !== undefined
          ? html`<div part="total">${host.totalText}</div>`
          : nothing
      }
      <slot name="footer" part="panel-footer"></slot>
      ${
        host.applyMode === 'deferred' && host.open
          ? html`<div part="apply-bar">
              <button part="apply" type="button" @click=${() => host.apply()}>
                Apply
              </button>
              <button
                part="cancel"
                type="button"
                @click=${() => host.cancel()}
              >
                Cancel
              </button>
            </div>`
          : nothing
      }
      ${host.helpOpen ? renderKeyHelp(host) : nothing}
      <span part="status" role="status" aria-live=${host.announcePoliteness}
        >${host.announcement}</span
      >
  `;
}

/** The ids of the texts that describe the input: the error and the counter. */
function getDescriptionIds(host: MultiSelectHost): string | undefined {
  const error = host.errorsVisible && host.errorPlacement !== 'none' ? `${host.uid}-error` : '';
  const count = host.showCounter ? `${host.uid}-count` : '';
  return `${error} ${count}`.trim() || undefined;
}

/** Renders the helper text and the error message below the field. */
export function renderFieldMessages(host: MultiSelectHost) {
  const extra = host.renderFeature('errors');
  return html`
    ${
      host.helperText && !host.errorsVisible
        ? html`<div part="helper" id="${host.uid}-helper">
            ${host.helperText}
          </div>`
        : nothing
    }
    ${
      host.asyncRunner.pending
        ? html`<div part="helper pending" role="status">
            ${getLocalText(host, 'error.pending')}
          </div>`
        : nothing
    }
    ${extra === nothing ? renderDefaultError(host) : extra}
  `;
}

/** The plain error block, used until the errors feature is asked for. */
function renderDefaultError(host: MultiSelectHost) {
  return host.showErrors && host.errorPlacement !== 'none' && host.errorsVisible
    ? html`<div part="error" id="${host.uid}-error" role="alert">
        <slot name="error">${host.errors[0]?.message}</slot>
      </div>`
    : nothing;
}

/** Fixed list height when the options are virtualised. */
function getListboxStyle(host: MultiSelectHost): Record<string, string> {
  return host.virtualActive || host.virtualGroups
    ? { blockSize: `${host.listHeight}px`, maxBlockSize: 'none' }
    : {};
}
