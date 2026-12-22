import { html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { findItem } from './dropdown-model.js';
import type { WarDropdownItem } from './dropdown-types.js';
import { getDropdownHost } from './dropdown-host.js';
import { DropdownBaseList } from './dropdown-base-list.js';
import type * as Search from './features/search.js';

/** Panel body rendering of the dropdown: state messages, list layouts and the extra controls. */
export abstract class DropdownBaseBody extends DropdownBaseList {
  protected override renderBody(): unknown {
    const host = getDropdownHost(this);
    if (host.lazyPanel && !this.present && !this.inline) return nothing;
    const items = this.visibleItems();
    const role = this.pattern === 'listbox' ? 'listbox' : 'menu';
    const total = items.filter((i) => host.reachable(i)).length;
    const inner = this.renderPanelContent(items, role, total);
    const active = findItem(host.source, host.active);
    return html`<div
      @keydown=${host.handleListKeydown}
      ?data-sticky=${host.stickyHeadings}
      ?data-columns=${host.columns > 1}
      style=${cssomStyle({ '--_columns': `${host.columns}` })}
    >
      ${this.feature<typeof Search>('search')?.input(this)}
      ${this.renderBackButton()}
      ${this.renderSelectAll()}
      ${inner}
      ${this.feature<typeof Search>('search')?.createRow(this, items)}
      ${
        active?.tooltip
          ? html`<div part="preview" role="note">${active.tooltip}</div>`
          : nothing
      }
      ${
        host.note
          ? html`<div part="note" role="status">${host.note}</div>`
          : nothing
      }
      <slot></slot>
    </div>`;
  }

  /** The error, loading, empty or item list state of the panel. */
  private renderPanelContent(
    items: readonly WarDropdownItem[],
    role: string,
    total: number,
  ): unknown {
    const host = getDropdownHost(this);
    if (this.error)
      return html`<div part="error" role="alert">
        ${this.error}
        <button type="button" @click=${() => void this.retry()}>
          ${this.text('popoverRetry')}
        </button>
      </div>`;
    if (this.loading)
      return html`<div part="loading" role="status">
        ${this.text('popoverLoading')}
      </div>`;
    if (!items.length)
      return html`<div part="empty">
        <slot name="empty"
          >${host.emptyMessage || this.text('popoverEmpty')}</slot
        >
      </div>`;
    if (host.virtual) return this.renderFeature('virtual', items, role);
    if (host.layout === 'cascade') return this.renderCascade(items, role);
    if (host.loadMore) return this.renderFeature('remote', items, role, total);
    return host.list(items, role, 0, total);
  }

  /** The cascade layout: one column for the root and one for every open submenu. */
  private renderCascade(items: readonly WarDropdownItem[], role: string): unknown {
    const host = getDropdownHost(this);
    const columns = [
      items,
      ...host.path.map((id) => findItem(host.source, id)?.children ?? []),
    ];
    return html`<div part="cascade">
      ${columns.map((column) => host.list(column, role))}
    </div>`;
  }

  /** The button that goes up one level in the drilldown layout. */
  private renderBackButton(): unknown {
    const host = getDropdownHost(this);
    if (host.layout !== 'drilldown' || !host.path.length) return nothing;
    return html`<button
      type="button"
      part="item back"
      data-id="__back"
      @click=${(e: Event) => {
        e.stopPropagation();
        host.closeLevel();
      }}
    >
      ‹ ${this.text('popoverBack')}
    </button>`;
  }

  /** The button that selects every item of a multiple dropdown. */
  private renderSelectAll(): unknown {
    const host = getDropdownHost(this);
    if (!host.selectAll || !host.multiple) return nothing;
    return html`<button
      type="button"
      part="select-all"
      @click=${() => void this.toggleAll()}
    >
      ✓ ${this.format.number(host.values.length)} /
      ${this.format.number(host.source.length)}
    </button>`;
  }
}
