export type { TreeColumn } from './tree-grid-types.js';
import { WarElement } from '../../base/war-element.js';
import { treeGridStyles } from './tree-grid-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { TreeNode, TreeRow } from './tree-model.js';
import { cssomStyle } from '../../base/cssom-style.js';
import { type TemplateResult, html } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { TreeGridCells } from './tree-grid-cells.js';

/**
 * A tree of records in a grid: nested, flat or path data, lazy children,
 * expansion, and the ARIA treegrid pattern.
 *
 * @element war-tree-grid
 * @fires {CustomEvent} war-data-bound - Data was bound: `{count, maxDepth}`.
 * @fires {CustomEvent} war-row-expand - A row expanded.
 * @fires {CustomEvent} war-row-collapse - A row collapsed.
 * @fires {CustomEvent} war-before-row-expand - Cancelable, before expanding.
 * @fires {CustomEvent} war-before-row-collapse - Cancelable, before collapsing.
 * @fires {CustomEvent} war-expansion-state-change - Expansion changed.
 * @fires {CustomEvent} war-data-error - A child accessor threw.
 * @fires {CustomEvent} war-duplicate-row-id - Two rows share an id.
 * @fires {CustomEvent} war-row-data-changed - A row object changed.
 * @fires {CustomEvent} war-transaction-applied - A transaction ran.
 * @fires {CustomEvent} war-row-moved - A row moved.
 * @fires {CustomEvent} war-children-load-start - A child load began.
 * @fires {CustomEvent} war-children-loaded - Children arrived.
 * @fires {CustomEvent} war-children-load-error - A child load failed.
 * @fires {CustomEvent} war-children-load-aborted - A child load was dropped.
 * @csspart row - One row.
 * @csspart toggle - The expand toggle.
 * @csspart cell - One cell.
 * @cssprop --war-tree-indent - Indent per level.
 * @cssprop --war-tree-toggle-size - Size of the toggle.
 */
export class WarTreeGrid extends TreeGridCells {
  static override styles = [WarElement.styles, ...treeGridStyles];

  static override features = defineFeatures({
    columnFilter: {
      props: {},
      load: () => import('./features/column-filter.js'),
    },
    drag: {
      props: {
        rowDragEnabled: undefined,
        externalDropEnabled: undefined,
        externalDragEnabled: undefined,
        keyboardMoveEnabled: undefined,
        dragGroup: undefined,
      },
      load: () => import('./features/drag.js'),
    },
    editing: {
      props: { editMode: undefined },
      load: () => import('./features/editing.js'),
    },
    exporting: {
      props: { exportOptions: undefined },
      load: () => import('./features/exporting.js'),
    },
    importing: {
      props: { importOptions: undefined },
      load: () => import('./features/importing.js'),
    },
    menu: {
      props: {
        contextMenu: undefined,
        getContextMenuItems: undefined,
        getColumnMenuItems: undefined,
        columnMenu: undefined,
      },
      load: () => import('./features/menu.js'),
    },
    print: {
      props: { printOptions: undefined },
      load: () => import('./features/print.js'),
    },
    renderers: {
      props: { rendererRecycling: undefined, rendererPoolSize: undefined },
      load: () => import('./features/renderers.js'),
    },
    server: {
      props: { rowModelType: undefined },
      load: () => import('./features/server.js'),
    },
    status: {
      props: { statusBar: undefined },
      load: () => import('./features/status.js'),
    },
    toolbar: {
      props: { toolbar: undefined, toolbarRender: undefined },
      load: () => import('./features/toolbar.js'),
    },
  });

  protected fillerLabel(node: TreeNode): string {
    const last = node.id.split(this.model.opt.pathSeparator ?? '/').pop();
    return last ?? node.id;
  }

  protected renderNotice(
    row: TreeRow,
    levelVars: ReturnType<typeof cssomStyle>,
    index: number,
  ): TemplateResult {
    return html`<div
      class="row notice-row war-tree-level-${row.level - 1}"
      role="row"
      part="row"
      data-key=${row.key}
      data-kind=${row.kind}
      aria-level=${row.level}
      aria-rowindex=${index}
    >
      <div class="cell tree-cell" role="gridcell" style=${levelVars}>
        <span class="toggle spacer"></span>${this.renderNoticeBody(row)}
      </div>
    </div>`;
  }

  /** Body of a notice row by kind: placeholder, loading, error, load more or empty. */
  protected renderNoticeBody(row: TreeRow): unknown {
    const id = row.node.id;
    if (row.kind === 'placeholder')
      return html`<span class="notice" aria-hidden="true">...</span>`;
    if (row.kind === 'loading') return this.renderLoadingNotice(row);
    if (row.kind === 'error') return this.renderErrorNotice(row);
    if (row.kind === 'loadMore')
      return html`<button
        type="button"
        class="more"
        data-more=${id}
        @click=${() => void this.loadMoreChildren(id)}
      >
        ${this.server.remaining(id) === undefined
          ? this.intl.getBuiltInText('loadMore', 'Load more')
          : this.intl.getBuiltInText('loadMoreRemaining', 'Load more ({count} remaining)', { count: this.server.remaining(id)! })}
      </button>`;
    return html`<span class="notice" role="status" aria-hidden="false"
      >${this.noItemsText !== 'No items' ? this.noItemsText : this.getMessage('noItems')}</span
    >`;
  }

  /** Loading notice: custom template, skeleton cells or a spinner. */
  private renderLoadingNotice(row: TreeRow): unknown {
    if (this.loadingRowTemplate || this.loadingTemplate)
      return (this.loadingRowTemplate ?? this.loadingTemplate)!(row.node);
    if (this.skeletonRows)
      return html`${Array.from(
          { length: this.skeletonRows },
          () => html`<span class="skeleton" aria-hidden="true"></span>`,
        )}<span class="sr-only" role="status"
          >${this.getMessage('loadingText')}</span
        >`;
    return html`<span class="spin" aria-hidden="true"></span>
      <span class="notice" role="status"
        >${this.getMessage('loadingText')}</span
      >`;
  }

  /** Error notice: custom template or a message with a retry button. */
  private renderErrorNotice(row: TreeRow): unknown {
    const id = row.node.id;
    if (this.errorRowTemplate)
      return this.errorRowTemplate(row.node, () => void this.retryNodeLoad(id));
    return html`<span class="notice" role="alert">${this.intl.getBuiltInText('ui.loadFailed', 'Could not load')}</span>
      <button
        type="button"
        class="retry"
        data-retry=${id}
        @click=${() => void this.retryNodeLoad(id)}
      >
        ${this.intl.getBuiltInText('ui.retry', 'Retry')}
      </button>`;
  }
}

defineWarElement('tree-grid', WarTreeGrid);

declare global {
  interface HTMLElementTagNameMap {
    'war-tree-grid': WarTreeGrid;
  }
}
