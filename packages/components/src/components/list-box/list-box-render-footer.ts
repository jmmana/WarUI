import { html, nothing, type TemplateResult } from 'lit';
import type { ListBoxHost } from './list-box-host.js';
/** Computes the tooltip content of the entry under the pointer, or an empty string. */
function computeTip(host: ListBoxHost) {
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
  return tip;
}

/** Renders the tooltip, result count and load-more button. */
function renderFooterStatus(host: ListBoxHost) {
  const rows = host.shown.filter((e) => !e.separator).length;
  const more = host.loadMore
    ? host.totalCount === null || host.items.length < host.totalCount
    : host.pageSize > 0 && host.entries.length > host.pageSize * host.pages;
  const tip = computeTip(host);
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
  `;
}

/** Renders the progress of a checklist and the activity buttons. */
function renderPresetTools(host: ListBoxHost) {
  return html`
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
  `;
}

/** Renders the create, reorder and transfer buttons. */
function renderEditTools(host: ListBoxHost) {
  return html`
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
  `;
}

/** Renders the actions menu and the selection summary. */
function renderMenuAndSummary(host: ListBoxHost) {
  const names = host.selectedItems;
  return html`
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

/** Executes renderFooter for WarListBox. */
export function renderFooter(host: ListBoxHost): TemplateResult {
  return html`
    ${renderFooterStatus(host)}
    ${renderPresetTools(host)}
    ${renderEditTools(host)}
    ${renderMenuAndSummary(host)}
  `;
}
