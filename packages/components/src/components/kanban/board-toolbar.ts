import { getLeafColumns } from './board-groups.js';
import { html, nothing, type TemplateResult } from 'lit';
import type { KanbanHost } from './kanban-host.js';
import { resolveTags } from './board-tags.js';
import { getBoardUi } from './board-state.js';
import type { KanbanText } from './kanban-text.js';
import { canChange } from './data-access.js';

/** Renders the search box and the label chips. */
function renderSearch(host: KanbanHost, text: KanbanText): TemplateResult {
  const { labels } = getBoardUi(host);
  const all = [
    ...new Set(
      host.viewCards.flatMap((card) =>
        resolveTags(host, card).map((label) => label.text),
      ),
    ),
  ];
  return html`
    <input
      type="search"
      class="war-kanban-input war-kanban-search"
      data-search
      aria-label=${text('kanbanSearch')}
      placeholder=${text('kanbanSearch')}
      .value=${host.searchText ?? ''}
    />
    ${
      all.length
        ? html`<span
            class="war-kanban-chips"
            role="group"
            aria-label=${text('kanbanFilterLabels')}
            >${all.map(
              (label) =>
                html`<button
                  type="button"
                  class="war-kanban-chip"
                  data-action="toggle-label"
                  data-label=${label}
                  aria-pressed=${String(labels.has(label))}
                >
                  ${label}
                </button>`,
            )}</span
          >`
        : nothing
    }
    ${labels.size || host.searchText ? html`<button type="button" class="war-kanban-button" data-action="clear-filters">${text('kanbanClearFilters')}</button>` : nothing}
  `;
}

/** Renders what acts on the selected cards. */
function renderSelection(
  host: KanbanHost,
  text: KanbanText,
): TemplateResult | typeof nothing {
  const count = host.selectedIds?.length ?? 0;
  if (host.selectionMode !== 'multiple' || !count) return nothing;
  return html`<span class="war-kanban-selection">
    <strong>${text('kanbanSelected', { count })}</strong>
    ${
      host.reorderable && !host.readOnly && canChange(host, 'move')
        ? html`<select
            class="war-kanban-input"
            data-move-to
            aria-label=${text('kanbanMoveTo')}
          >
            <option value="" selected>${text('kanbanMoveTo')}</option>
            ${getLeafColumns(host).map((column) => html`<option value=${column.id}>${column.title}</option>`)}
          </select>`
        : nothing
    }
    ${host.editable && !host.readOnly && canChange(host, 'delete') ? html`<button type="button" class="war-kanban-button" data-action="delete-selected">${text('kanbanDeleteSelected')}</button>` : nothing}
    <button
      type="button"
      class="war-kanban-button"
      data-action="clear-selection"
    >
      ${text('kanbanClearSelection')}
    </button>
  </span>`;
}

/** Renders the built-in toolbar, or nothing when it has nothing to show. */
export function renderToolbar(
  host: KanbanHost,
  text: KanbanText,
): TemplateResult | typeof nothing {
  const selection = renderSelection(host, text);
  if (!host.searchable && selection === nothing) return nothing;
  return html`<div class="war-kanban-toolbar" part="toolbar">
    ${host.searchable ? renderSearch(host, text) : nothing}${selection}
  </div>`;
}
