import { html, nothing, type TemplateResult } from 'lit';
import { readText } from './list-box-model.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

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

/** Executes renderTools for WarListBox. */
export function renderTools(host: ListBoxHost): TemplateResult {
  const matches = host.findMode ? host.matchedValues : [];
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

/** Executes renderFooter for WarListBox. */
export function renderFooter(host: ListBoxHost): TemplateResult {
  const rows = host.shown.filter((e) => !e.separator).length;
  const more = host.loadMore
    ? host.totalCount === null || host.items.length < host.totalCount
    : host.pageSize > 0 && host.entries.length > host.pageSize * host.pages;
  const active = host.entry(host.tooltipFor);
  const tip =
    active && !host.dismissedTooltip
      ? host.previewTemplate
        ? host.previewTemplate(active.item, {
            selected: host.value.includes(active.value),
            active: true,
          })
        : (active.item.tooltip ?? '')
      : '';
  const names = host.selectedItems;
  return html`
    ${
      tip
        ? html`<div class="tip" role="tooltip" part="tooltip">
            <slot name="tooltip">${tip}</slot>
          </div>`
        : nothing
    }
    ${
      host.showCount
        ? html`<div part="count">
            ${host.text('listBoxResults', {
              count: rows,
            })}${
              host.totalCount !== null
                ? ` / ${host.digits(host.totalCount)}`
                : ''
            }
          </div>`
        : nothing
    }
    ${
      more
        ? html`<div class="tools">
            ${host.button(
              host.busy
                ? host.text('listBoxLoading')
                : host.text('listBoxMore'),
              () => host.more(),
            )}
          </div>`
        : nothing
    }
    ${
      host.preset === 'checklist'
        ? html`<progress
              max="1"
              .value=${host.progress}
              aria-label=${host.text('listBoxProgress')}
            ></progress
            ><span
              >${new Intl.NumberFormat(host.language, {
                style: 'percent',
              }).format(host.progress)}</span
            >`
        : nothing
    }
    ${
      host.preset === 'activity'
        ? html`<div class="tools">
            ${host.button(host.text('listBoxMarkAll'), () => host.markRead())}
            ${host.button(host.text('listBoxDismiss'), () => {
              if (host.value[0]) host.removeItem(host.value[0]);
            })}
          </div>`
        : nothing
    }
    ${
      host.creatable &&
      host.query.trim() &&
      !host.entries.some((e) => e.text === host.query.trim())
        ? html`<div class="tools">
            ${host.button(
              host.text('listBoxCreate', { name: host.query.trim() }),
              () => host.create(),
            )}
          </div>`
        : nothing
    }
    ${
      host.keyboardAlternatives && host.reorderable
        ? html`<div class="tools">
            ${host.button(host.text('listBoxTop'), () => host.moveToTop())}
            ${host.button(host.text('listBoxUp'), () => host.moveUp())}
            ${host.button(host.text('listBoxDown'), () => host.moveDown())}
            ${host.button(host.text('listBoxBottom'), () =>
              host.moveToBottom(),
            )}
          </div>`
        : nothing
    }
    ${
      host.transferTo
        ? html`<div class="tools">
            ${host.button(host.text('listBoxTransfer'), () => host.transfer())}
            ${host.button(host.text('listBoxTransferAll'), () =>
              host.transfer(undefined, true),
            )}
          </div>`
        : nothing
    }
    ${
      host.actions && (host.menuOpen || host.keyboardAlternatives)
        ? html`<div class="menu" role="menu" part="menu">
            ${host.actions.map(
              (action) =>
                html`<button
                  type="button"
                  role="menuitem"
                  @click=${() => {
                    host.menuOpen = false;
                    host.send('action', {
                      id: action.id,
                      value: [...host.value],
                    });
                    host.requestUpdate();
                  }}
                >
                  ${action.label}
                </button>`,
            )}
          </div>`
        : nothing
    }
    ${
      host.showSummary
        ? html`<div part="summary">
            ${
              host.summaryTemplate
                ? host.summaryTemplate(names)
                : host.text('listBoxSelectedCount', { count: names.length })
            }
          </div>`
        : nothing
    }
  `;
}
