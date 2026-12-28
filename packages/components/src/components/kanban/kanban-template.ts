import { html, nothing, type TemplateResult } from 'lit';
import { renderPlainColumns } from './board-shell.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { KanbanHost } from './kanban-host.js';
import { getBlockSize } from './kanban-block-size.js';

/** Renders the whole board: shell, header, columns and footer. @exception default-path */
export function renderKanbanBoard(
  host: KanbanHost,
  defaultWidth: number,
): TemplateResult {
  const justifyContent =
    host.columnWidthMode === 'fluid' && host.boardAlign !== 'start'
      ? `safe ${host.boardAlign}`
      : undefined;
  const blockHeight =
    host.heightMode === 'fill-parent'
      ? '100%'
      : host.heightMode === 'fixed'
        ? getBlockSize(host.height)
        : undefined;
  const maxBlockSize = getBlockSize(host.maxHeight);
  const columns = host.renderFeature('board', 'columns', defaultWidth);
  return html`
    <div
      class="war-kanban-shell"
      style=${styleMap({ blockSize: blockHeight, maxBlockSize })}
    >
      ${host.renderFeature('board', 'header', defaultWidth)}
      <div
        class="war-kanban"
        style=${styleMap({ justifyContent })}
        part="board"
        role="region"
        aria-label=${host.boardLabel}
        tabindex=${host.scrollable ? '0' : '-1'}
      >
        ${columns === nothing ? renderPlainColumns(host, defaultWidth) : columns}
      </div>
      ${host.renderFeature('board', 'footer', defaultWidth)}
    </div>
  `;
}
