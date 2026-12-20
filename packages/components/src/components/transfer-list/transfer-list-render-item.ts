import { cssomStyle } from '../../base/cssom-style.js';
import { html, nothing } from 'lit';
import type { WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { handleFire } from './transfer-list-events.js';
import { handleDbl } from './transfer-list-focus.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleKey, resolveShortcutMove } from './transfer-list-keyboard.js';
import { handleTitleOf } from './transfer-list-labels.js';
import { handleT } from './transfer-list-messages.js';
import { getIds, handleC, handleInBucket } from './transfer-list-model.js';
import { handleDndOn, handlePointerDown } from './transfer-list-pointer-drag.js';
import { renderBody } from './transfer-list-render-item-body.js';
import { handleCheckState, handlePick, handleSel } from './transfer-list-selection.js';
import { handleExpanded } from './transfer-list-tree-groups.js';
import { handleVisible } from './transfer-list-visible-entries.js';
import type { TransferEntry } from './transfer-model.js';

/** Tells whether the item holds the roving tab stop. */
function isTabbableItem(host: TransferListHost, side: string, e: TransferEntry): boolean {
  const focusKey = getTransferListInternals(host).focus.get(side);
  const vis = handleVisible(host, side);
  const chosen = (handleSel(host)[side] ?? []).map((k) => handleC(host, k));
  const first =
    host.initialFocus === 'selected'
      ? (vis.find((x) => chosen.includes(x.canon)) ?? vis[0])?.canon
      : vis[0]?.canon;
  return focusKey !== undefined ? focusKey === e.canon : first === e.canon;
}

/** Renders the selection checkbox of an item. */
function renderItemCheckbox(host: TransferListHost, side: string, e: TransferEntry, selected: boolean) {
  return html`<input type="checkbox" part="checkbox" tabindex="-1" aria-label=${e.label} .checked=${selected || (host.treeMode && handleCheckState(host, side, e) === 'all')} .indeterminate=${host.treeMode && handleCheckState(host, side, e) === 'some'} ?disabled=${e.disabled || host.disabled || (e.locked && !host.lockedSelectable)} @click=${(ev: MouseEvent) => {
      ev.stopPropagation();
      handlePick(host, side, e, { shift: ev.shiftKey, additive: ev.ctrlKey || ev.metaKey, toggle: true });
    }} />`;
}

/** Renders the per-item move and remove buttons. */
function renderItemButtons(host: TransferListHost, side: string, e: TransferEntry, index: number) {
  return html`${
    e.disabled && e.reason
      ? html`<span class="sr-only" id=${`${host.localName}-${side}-r${index}`}>${e.reason}</span>`
      : nothing
  } ${
    host.itemMoveButton
      ? html`<button class="button item-move" part="button item-move" type="button" tabindex="-1" ?disabled=${e.disabled || host.disabled || host.readOnly} aria-label=${handleT(host, 'moveItemTo', { label: e.label, title: handleTitleOf(host, side === 'source' ? (getIds(host)[0] ?? 'target') : 'source') })} @click=${(ev: MouseEvent) => {
            ev.stopPropagation();
            void host.moveKeys([e.key], resolveShortcutMove(host, side), 'button', 'itemMove');
          }} > ${side === 'source' ? '›' : '‹'} </button>`
      : nothing
  } ${
    host.showItemRemove && side !== 'source'
      ? html`<button class="button" part="remove" type="button" aria-label=${handleT(host, 'remove', { label: e.label })} @click=${(ev: MouseEvent) => {
            ev.stopPropagation();
            handleFire(host, 'itemremove', 'onItemRemove', { key: e.key }, [e.key]);
            void host.moveKeys([e.key], { from: side, to: 'source' }, 'remove', 'remove');
          }} > × </button>`
      : nothing
  }`;
}

/** Tracks keyboard focus-visible on an item. */
function handleItemFocus(host: TransferListHost, side: string, e: TransferEntry): void {
  const internals = getTransferListInternals(host);
  if (!internals.kbd) return;
  internals.fvCanon = e.canon;
  internals.fvSide = side;
  host.requestUpdate();
}

/** Clears focus-visible when an item loses focus. */
function handleItemBlur(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  if (internals.fvCanon === undefined) return;
  internals.fvCanon = undefined;
  host.requestUpdate();
}

/** Executes renderItem for WarTransferList. */
export function renderItem(host: TransferListHost, side: string, e: TransferEntry, index: number): WarTransferListTemplateResult {
  const internals = getTransferListInternals(host);
  const selected = (handleSel(host)[side] ?? []).some((k) => handleC(host, k) === e.canon);
  const copied = side === 'source' && host.transferMode === 'copy' && handleInBucket(host, e.canon);
  const over = internals.over?.host === host && internals.over.side === side && internals.over.row === index ? internals.over : undefined;
  return html`<li class="item" part="item" data-testid=${host.getTestId('item', e.key, side)} role=${host.viewMode === 'table' ? 'row' : 'option'} aria-level=${host.treeMode ? (internals.tree.get(e.canon)?.depth ?? 0) + 1 : nothing} aria-expanded=${host.treeMode && internals.tree.get(e.canon)?.children.length ? (handleExpanded(host).has(e.canon) ? 'true' : 'false') : nothing} data-index=${index} aria-selected=${selected ? 'true' : 'false'} data-side=${side} ?data-selected=${selected} ?data-disabled=${e.disabled} ?data-focus-visible=${internals.fvCanon === e.canon && internals.fvSide === side} @focus=${() => handleItemFocus(host, side, e)} @blur=${() => handleItemBlur(host)} aria-setsize=${handleVisible(host, side).length} aria-posinset=${index + 1} aria-describedby=${e.disabled && e.reason ? `${host.localName}-${side}-r${index}` : nothing} ?data-moved=${internals.moved.has(e.canon)} ?data-entering=${internals.entering.has(e.canon)} style=${internals.entering.has(e.canon) ? cssomStyle({ '--_i': index }) : nothing} data-drop-style=${host.dropIndicator} aria-disabled=${e.disabled || copied ? 'true' : nothing} title=${e.disabled && e.reason ? e.reason : nothing} ?data-copied=${copied} ?data-locked=${e.locked} ?data-missing=${e.missing} tabindex=${isTabbableItem(host, side, e) ? 0 : -1} @click=${(ev: MouseEvent) => {
      if (host.selectOnRowClick || e.disabled)
        handlePick(host, side, e, { shift: ev.shiftKey, additive: ev.ctrlKey || ev.metaKey, toggle: false });
    }} @dblclick=${() => handleDbl(host, side, e)} @pointerdown=${handleDndOn(host) ? (ev: PointerEvent) => handlePointerDown(host, ev, side, e) : undefined} aria-grabbed=${internals.grab && internals.grab.canon === e.canon && internals.grab.side === side ? 'true' : nothing} data-drop=${over ? (over.before ? 'before' : 'after') : nothing} ?data-invalid=${Boolean(over && !over.allowed)} ?data-dragging=${Boolean(internals.drag?.active && internals.drag.side === side && internals.drag.keys.some((k) => handleC(host, k) === e.canon))} @keydown=${(ev: KeyboardEvent) => handleKey(host, ev, side, index)} > ${host.showCheckboxes ? renderItemCheckbox(host, side, e, selected) : nothing} ${
      selected
        ? html`<span class="check" part="item-check" aria-hidden="true" ><slot name="icon-check">${host.icons?.['check'] ?? ''}</slot></span >`
        : nothing
    } ${renderBody(host, side, e, index, selected)} ${renderItemButtons(host, side, e, index)} </li>`;
}
