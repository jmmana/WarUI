export type { TreeColumn } from './tree-grid-types.js';
import { WarElement } from '../../base/war-element.js';
import { treeGridStyles } from './tree-grid-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { TreeNode, TreeRow, TreeOptions } from './tree-model.js';
import { cssomStyle } from '../../base/cssom-style.js';
import { type TemplateResult, html } from 'lit';
import type { TreeExpansionProps } from './tree-expansion.js';
import type { TreeColumnProps } from './tree-columns-ui.js';
import type { TreeQueryProps } from './tree-query.js';
import type { TreeSelectionProps } from './tree-selection.js';
import type { TreeEditingProps } from './tree-editing.js';
import type { TreeDndProps } from './tree-dnd.js';
import type { TreeRowsProps } from './tree-rows.js';
import type { TreeScaleProps } from './tree-scale.js';
import type { TreeServerProps } from './tree-server.js';
import type { TreeIoProps } from './tree-io.js';
import type { TreeA11yProps } from './tree-a11y.js';
import type { TreeIntlProps } from './tree-intl.js';
import type { TreeApiProps } from './tree-api.js';
import type { TreeMenuProps } from './tree-menu.js';
import type { TreeCommandProps } from './tree-commands.js';
import type { TreeToolbarProps } from './features/toolbar.js';
import type { TreeStatusProps } from './features/status.js';
import type { TreePluginProps } from './tree-plugins.js';
import type { TreePlatformProps } from './tree-platform.js';
import type { TreeAliasProps } from './tree-aliases.js';
import type { TreeRendererProps } from './features/renderers.js';
import type { TreeStateProps } from './tree-state.js';
import type { TreeImportOptions } from './features/importing.js';
import type { TreePrintOptions } from './tree-print.js';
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
    exporting: {
      props: { exportOptions: undefined },
      load: () => import('./features/exporting.js'),
    },
    importing: {
      props: { importOptions: undefined },
      load: () => import('./features/importing.js'),
    },
    print: {
      props: { printOptions: undefined },
      load: () => import('./features/print.js'),
    },
    renderers: {
      props: { rendererRecycling: undefined, rendererPoolSize: undefined },
      load: () => import('./features/renderers.js'),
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
  protected renderNoticeBody(row: TreeRow): TemplateResult | unknown {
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
        Load
        more${this.server.remaining(id) === undefined ? '' : ` (${this.server.remaining(id)} remaining)`}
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
    return html`<span class="notice" role="alert">Could not load</span>
      <button
        type="button"
        class="retry"
        data-retry=${id}
        @click=${() => void this.retryNodeLoad(id)}
      >
        Retry
      </button>`;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
defineWarElement('tree-grid', WarTreeGrid);

declare global {
  interface HTMLElementTagNameMap {
    'war-tree-grid': WarTreeGrid;
  }
}
