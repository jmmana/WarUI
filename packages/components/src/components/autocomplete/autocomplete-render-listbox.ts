import { autoCompleteFeature } from './autocomplete-features.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { renderCreateRow } from './autocomplete-create-groups.js';

/** Renders the loading, error or empty message for a list with no rows. */
export function renderEmptyState(host: AutocompleteHost) {
  return host.source?.state === 'loading'
              ? host.source.showLoading
                ? html`<div part="empty loading" role="presentation">
                    ${host.loadingTemplate?.() ?? host.loadingText}
                  </div>`
                : nothing
              : host.source?.state === 'error'
                ? host.errorTemplate
                  ? html`<div part="empty error" role="presentation">
                      ${host.errorTemplate(host.source.error, () =>
                        host.source?.retry(),
                      )}
                    </div>`
                  : html`<div part="empty error" role="presentation">
                      ${host.errorText}
                      <button
                        part="retry"
                        type="button"
                        tabindex="-1"
                        @mousedown=${(e: Event) => e.preventDefault()}
                        @click=${() => host.source?.retry()}
                      >
                        ${host.retryText}
                      </button>
                    </div>`
                : host.source && host.source.state !== 'empty'
                  ? nothing
                  : html`<div part="empty" role="presentation">
                      ${
                        (host.emptyTemplate ?? host.noResultsTemplate)
                          ? (host.emptyTemplate ?? host.noResultsTemplate)?.(
                              host.model.inputValue,
                            )
                          : host.renderEmpty()
                      }
                    </div>`;
}

/** Renders the result rows in the right layout. */
export function renderResultRows(
  host: AutocompleteHost,
  results: readonly OptionItem<unknown>[],
  active: OptionItem<unknown> | undefined,
  custom: unknown,
) {
  return custom !== undefined
              ? custom
              : host.virtualActive
                ? host.renderVirtual(results, active)
                : host.groupRows
                  ? host.groupVirtual
                    ? host.renderVirtualGroups(results, active)
                    : host.renderGroups(results, active)
                  : results.map((option) =>
                      host.renderOption(option, results, active),
                    );
}

/** Renders the listbox with its header, rows, empty state and footer. */
export function renderListbox(
  host: AutocompleteHost,
  listId: string,
  results: readonly OptionItem<unknown>[],
  active: OptionItem<unknown> | undefined,
  custom: unknown,
) {
  return html`
      <div
        part="listbox"
        data-testid=${ifDefined(host.testId ? `${host.testId}-listbox` : undefined)}
        class=${host.classNames?.listbox ?? ''}
        role=${host.popupRole}
        id=${listId}
        aria-multiselectable=${ifDefined(host.listMultiselectable ? 'true' : undefined)}
        ?hidden=${!host.open}
        style=${styleMap(
          host.virtualActive || host.groupVirtual
            ? { blockSize: `${host.listHeight}px`, maxBlockSize: 'none' }
            : {},
        )}
        @scroll=${host.handleScroll}
        @pointerdown=${host.handleSheetPointerDown}
        @touchmove=${() => {
          if (
            host.hideKeyboardOnScroll &&
            host.inSheetMode &&
            host.input === host.shadowRoot?.activeElement
          ) {
            host.input?.blur();
            host.emit('keyboard-hidden', {});
          }
        }}
        aria-label=${ifDefined(host.label || undefined)}
      >
        ${host.headerText ? html`<div part="header" role="presentation">${host.headerText}</div>` : nothing}
        ${host.source?.offlineFallback ? html`<div part="offline" role="presentation">${host.offlineText}</div>` : nothing}
        ${host.renderSections()}
        ${host.createPosition === 'top' ? renderCreateRow(host) : nothing}
        ${host.multiple && host.showSelectAll ? autoCompleteFeature('multi').renderSelectAll(host) : nothing} ${host.renderListStart()}
        ${results.length === 0 ? renderEmptyState(host) : renderResultRows(host, results, active, custom)}
        ${host.createPosition === 'bottom' ? renderCreateRow(host) : nothing}
        ${host.renderListEnd()} ${host.renderPaging(results.length)}
        ${host.footerText ? html`<div part="footer-text" role="presentation">${host.footerText}</div>` : nothing}
      </div>
  `;
}
