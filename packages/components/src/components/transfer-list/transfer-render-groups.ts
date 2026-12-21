import { html, nothing } from 'lit';
import { type TransferEntry } from './transfer-model.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { getCanonKey } from './transfer-value.js';
import { setFiltersReset } from './transfer-view.js';
import { applyClearSearch } from './transfer-filter.js';
import { getVisibleCore } from './transfer-visible.js';
import { getGroupOf, getCollapsedGroups, toggleGroup } from './transfer-tree.js';
import { isSelectable, getTranslation } from './transfer-locale.js';
import { getSideSelection, applySelection } from './transfer-selection.js';
import { renderItem } from './transfer-render-item.js';
import { getEmptyReason, getEmptyLabel, applyChipRemoval } from './transfer-render-status.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Renders column headers. */
export function renderColumnHeaders(host: WarTransferListHost, side: string): WarTransferListTemplateResult | typeof nothing {
    if (
      host.viewMode !== 'table' ||
      !host.columns?.length ||
      !host.showColumnHeaders
    )
      return nothing;
    return html`<li class="column-headers" role="row">
      ${host.columns.map((c, i) => html`<span class="column-header" role="columnheader" id=${`${host.localName}-${side}-col${i}`} data-align=${c.align ?? nothing}>${c.headerTemplate ? c.headerTemplate(c) : (c.title ?? c.field)}</span>`)}
    </li>`;
  }

/** Renders the select box of a group header. */
function renderGroupCheck(host: WarTransferListHost, side: string, g: string, selectable: TransferEntry[], pickedSel: number): WarTransferListTemplateResult {
    return html`<input
                  type="checkbox"
                  class="group-check"
                  aria-label=${g}
                  .checked=${selectable.length > 0 && pickedSel === selectable.length}
                  .indeterminate=${pickedSel > 0 && pickedSel < selectable.length}
                  @click=${(ev: MouseEvent) => {
                    ev.stopPropagation();
                    const keys = (getSideSelection(host)[side] ?? []).filter(
                      (k) => !selectable.some((s) => s.canon === getCanonKey(host, k)),
                    );
                    applySelection(host, side,
                      pickedSel === selectable.length
                        ? keys
                        : [...keys, ...selectable.map((s) => s.key)],
                      'group',
                    );
                  }}
                />`;
  }

/** Renders the title of a group header, a toggle button when groups collapse. */
function renderGroupTitle(host: WarTransferListHost, id: string, side: string, g: string, ctx: Parameters<NonNullable<WarTransferListHost['groupHeaderTemplate']>>[0], isCollapsed: boolean): WarTransferListTemplateResult {
    return host.collapsibleGroups
              ? html`<button
                  class="group-toggle"
                  type="button"
                  id=${id}
                  aria-expanded=${isCollapsed ? 'false' : 'true'}
                  @click=${() => toggleGroup(host, side, g)}
                >
                  ${isCollapsed ? '▸' : '▾'}
                  ${host.groupHeaderTemplate ? host.groupHeaderTemplate(ctx) : (host.groupLabel?.(g) ?? g)}
                </button>`
              : html`<span
                  class="group-title"
                  id=${id}
                  >${host.groupHeaderTemplate ? host.groupHeaderTemplate(ctx) : (host.groupLabel?.(g) ?? g)}</span
                >`;
  }

/** Renders grouped. */
export function renderGrouped(host: WarTransferListHost, side: string, list: TransferEntry[]): WarTransferListTemplateResult {
    const base = getVisibleCore(host, side);
    const groups: string[] = [];
    for (const e of base)
      if (!groups.includes(getGroupOf(host, e))) groups.push(getGroupOf(host, e));
    const collapsed = getCollapsedGroups(host, side);
    const sel = new Set((getSideSelection(host)[side] ?? []).map((k) => getCanonKey(host, k)));
    return html`${groups.map((g) => {
      const members = base.filter((e) => getGroupOf(host, e) === g);
      const picked = members.filter((e) => sel.has(e.canon)).length;
      const selectable = members.filter((e) => isSelectable(host, e));
      const pickedSel = selectable.filter((e) => sel.has(e.canon)).length;
      const isCollapsed = collapsed.has(g);
      const ctx = {
        key: g,
        items: members.map((e) => e.item),
        checkedCount: picked,
        collapsed: isCollapsed,
      };
      return html`<li
          class="group-header"
          part="group-header"
          role="presentation"
          data-group=${g}
        >
          ${host.groupSelectable ? renderGroupCheck(host, side, g, selectable, pickedSel) : nothing}
          ${renderGroupTitle(host, `${host.localName}-${side}-g${groups.indexOf(g)}`, side, g, ctx, isCollapsed)}
          <span class="group-count">${members.length}</span>
        </li>
        ${
          isCollapsed
            ? nothing
            : html`<li role="presentation" class="group-body">
                <ul
                  role="group"
                  aria-labelledby=${`${host.localName}-${side}-g${groups.indexOf(g)}`}
                >
                  ${list.filter((e) => getGroupOf(host, e) === g).map((e) => renderItem(host, side, e, list.indexOf(e)))}
                </ul>
              </li>`
        }`;
    })}`;
  }

/** Renders footer. */
export function renderFooter(host: WarTransferListHost, side: string, checked: number, total: number): WarTransferListTemplateResult | typeof nothing {
    const f = host.footerTemplate;
    if (!f && !host.showFooter) return nothing;
    const ctx = { panel: side, checkedCount: checked, totalCount: total };
    const fn =
      typeof f === 'function'
        ? f
        : (f?.[side] ?? (side !== 'source' ? f?.['target'] : undefined));
    if (fn) return html`<div class="footer" part="footer">${fn(ctx)}</div>`;
    if (host.showFooter && !f)
      return html`<div class="footer" part="footer">${checked}/${total}</div>`;
    return nothing;
  }

/** Renders empty. */
export function renderEmpty(host: WarTransferListHost, side: string, total: number): WarTransferListTemplateResult {
    const ctx = {
      list: side,
      total,
      panel: side,
      reason: getEmptyReason(host, side, total),
    };
    if (total === 0)
      return html`<div class="empty" part="empty">
        <span class="empty-icon" part="icon" aria-hidden="true"
          ><slot name="icon-empty">${host.icons?.['empty'] ?? ''}</slot></span
        >
        ${host.emptyTemplate ? host.emptyTemplate(ctx) : getEmptyLabel(host, side, ctx.reason)}
      </div>`;
    const actions = host.noResultsActions ?? [];
    return html`<div class="empty no-results" part="no-results" role="status">
      ${host.noResultsTemplate ? host.noResultsTemplate(ctx) : getEmptyLabel(host, side, 'noMatches')}
      ${actions.map(
        (a) =>
          html`<button
            class="recover"
            type="button"
            data-action=${a}
            @click=${() => {
              if (a === 'clearSearch') applyClearSearch(host, side);
              else if (a === 'removeLastChip') applyChipRemoval(host, side);
              else setFiltersReset(host, side);
            }}
          >
            ${getTranslation(host, a)}
          </button>`,
      )}
    </div>`;
  }
