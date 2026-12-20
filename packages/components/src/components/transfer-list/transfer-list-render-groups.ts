import { html, nothing } from 'lit';
import type { WarTransferListTemplateResult } from './transfer-list-api-types.js';
import type { TransferListHost } from './transfer-list-host.js';
import { renderItem } from './transfer-list-render-item.js';
import { handleC } from './transfer-list-model.js';
import { handleCommitSelection, handleSel, handleSelectable } from './transfer-list-selection.js';
import { handleCollapsedGroups, handleGroupOf } from './transfer-list-tree-groups.js';
import { handleVisibleCore } from './transfer-list-visible-entries.js';
import type { TransferEntry } from './transfer-model.js';

type GroupCtx = { key: string; items: unknown[]; checkedCount: number; collapsed: boolean };

/** Renders the select-all checkbox of a group header. */
function renderGroupCheck(host: TransferListHost, side: string, g: string, selectable: TransferEntry[], pickedSel: number) {
  return html`<input type="checkbox" class="group-check" aria-label=${g} .checked=${selectable.length > 0 && pickedSel === selectable.length} .indeterminate=${pickedSel > 0 && pickedSel < selectable.length} @click=${(ev: MouseEvent) => {
      ev.stopPropagation();
      const keys = (handleSel(host)[side] ?? []).filter(
        (k) => !selectable.some((s) => s.canon === handleC(host, k)),
      );
      handleCommitSelection(
        host,
        side,
        pickedSel === selectable.length ? keys : [...keys, ...selectable.map((s) => s.key)],
        'group',
      );
    }} />`;
}

/** Renders the title, or the collapse toggle, of a group header. */
function renderGroupTitle(host: TransferListHost, side: string, g: string, id: string, ctx: GroupCtx) {
  const label = host.groupHeaderTemplate ? host.groupHeaderTemplate(ctx) : (host.groupLabel?.(g) ?? g);
  return host.collapsibleGroups
    ? html`<button class="group-toggle" type="button" id=${id} aria-expanded=${ctx.collapsed ? 'false' : 'true'} @click=${() => host.toggleGroup(side, g)} > ${ctx.collapsed ? '▸' : '▾'} ${label} </button>`
    : html`<span class="group-title" id=${id}>${label}</span>`;
}

/** Renders one group: its header and, when open, its items. */
function renderGroup(host: TransferListHost, side: string, g: string, state: { base: TransferEntry[]; list: TransferEntry[]; sel: Set<unknown>; collapsed: Set<string>; index: number }) {
  const { base, list, sel, collapsed } = state;
  const members = base.filter((e) => handleGroupOf(host, e) === g);
  const selectable = members.filter((e) => handleSelectable(host, e));
  const pickedSel = selectable.filter((e) => sel.has(e.canon)).length;
  const isCollapsed = collapsed.has(g);
  const id = `${host.localName}-${side}-g${state.index}`;
  const ctx = {
    key: g,
    items: members.map((e) => e.item),
    checkedCount: members.filter((e) => sel.has(e.canon)).length,
    collapsed: isCollapsed,
  };
  return html`<li class="group-header" part="group-header" role="presentation" data-group=${g}> ${host.groupSelectable ? renderGroupCheck(host, side, g, selectable, pickedSel) : nothing} ${renderGroupTitle(host, side, g, id, ctx)} <span class="group-count">${members.length}</span> </li> ${
      isCollapsed
        ? nothing
        : html`<li role="presentation" class="group-body"> <ul role="group" aria-labelledby=${id}> ${list.filter((e) => handleGroupOf(host, e) === g).map((e) => renderItem(host, side, e, list.indexOf(e)))} </ul> </li>`
    }`;
}

/** Executes renderGrouped for WarTransferList. */
export function renderGrouped(host: TransferListHost, side: string, list: TransferEntry[]): WarTransferListTemplateResult {
  const base = handleVisibleCore(host, side);
  const groups: string[] = [];
  for (const e of base)
    if (!groups.includes(handleGroupOf(host, e))) groups.push(handleGroupOf(host, e));
  const collapsed = handleCollapsedGroups(host, side);
  const sel = new Set((handleSel(host)[side] ?? []).map((k) => handleC(host, k)));
  return html`${groups.map((g, index) => renderGroup(host, side, g, { base, list, sel, collapsed, index }))}`;
}
