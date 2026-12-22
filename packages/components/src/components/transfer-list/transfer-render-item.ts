import { handlePointerDown } from './transfer-dnd-pointer.js';
import { isDragEnabled, isInBucket } from './transfer-dnd-rules.js';
import type { WarTransferList } from './war-transfer-list.js';
import { html, nothing } from 'lit';
import { type TransferEntry } from './transfer-model.js';
import { cssomStyle } from '../../base/cssom-style.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { type Move } from './transfer-data-types.js';
import { getCanonKey } from './transfer-value.js';
import { getVisibleEntries } from './transfer-visible.js';
import { getExpandedKeys } from './transfer-tree.js';
import { getSideTitle, getTranslation } from './transfer-locale.js';
import { emitTransferEvent } from './transfer-events.js';
import { getSideSelection, applyPick, getCheckState } from './transfer-selection.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import { getTestId } from './transfer-api-object.js';
import { handleItemKey } from './transfer-key-handler.js';
import { emitItemDoubleClick } from './transfer-focus.js';
import { renderBody } from './transfer-render-body.js';
import type { WarTransferListHost } from './transfer-host.js';

/** True when the item is the roving-focus stop of its list. */
function isItemTabbable(host: WarTransferListHost, side: string, e: TransferEntry): boolean {
  const focusKey = host.focusInternal.get(side);
  const vis = getVisibleEntries(host, side);
  const chosen = (getSideSelection(host)[side] ?? []).map((k) => getCanonKey(host, k));
  const first =
    host.initialFocus === 'selected'
      ? (vis.find((x) => chosen.includes(x.canon)) ?? vis[0])?.canon
      : vis[0]?.canon;
  return focusKey !== undefined ? focusKey === e.canon : first === e.canon;
}

/** True when a drag hovers over this row of this list. */
function isItemDropTarget(host: WarTransferListHost, side: string, index: number): boolean {
  return host.over?.host === (host as unknown as WarTransferList) && host.over.side === side && host.over.row === index;
}

/** Shows the focus ring when the item gets focus from the keyboard. */
function handleItemFocus(host: WarTransferListHost, side: string, e: TransferEntry): void {
  if (!host.isKeyboard) return;
  host.fvCanon = e.canon;
  host.fvSide = side;
  host.requestUpdate();
}

/** Hides the focus ring when the item loses focus. */
function handleItemBlur(host: WarTransferListHost): void {
  if (host.fvCanon === undefined) return;
  host.fvCanon = undefined;
  host.requestUpdate();
}

/** Picks the item on a row click. */
function handleItemClick(host: WarTransferListHost, side: string, e: TransferEntry, ev: MouseEvent): void {
  if (host.selectOnRowClick || e.disabled)
    applyPick(host, side, e, {
      shift: ev.shiftKey,
      additive: ev.ctrlKey || ev.metaKey,
      toggle: false,
    });
}

/** Renders the row checkbox, or nothing when checkboxes are off. */
function renderItemCheckbox(host: WarTransferListHost, side: string, e: TransferEntry, selected: boolean): WarTransferListTemplateResult | typeof nothing {
  if (!host.showCheckboxes) return nothing;
  return html`<input
      type="checkbox"
      part="checkbox"
      tabindex="-1"
      aria-label=${e.label}
      .checked=${selected || (host.treeMode && getCheckState(host, side, e) === 'all')}
      .indeterminate=${host.treeMode && getCheckState(host, side, e) === 'some'}
      ?disabled=${e.disabled || host.disabled || (e.locked && !host.lockedSelectable)}
      @click=${(ev: MouseEvent) => {
        ev.stopPropagation();
        applyPick(host, side, e, {
          shift: ev.shiftKey,
          additive: ev.ctrlKey || ev.metaKey,
          toggle: true,
        });
      }}
    />`;
}

/** Renders the button that moves one item to the other list. */
function renderItemMoveButton(host: WarTransferListHost, side: string, e: TransferEntry): WarTransferListTemplateResult | typeof nothing {
  if (!host.itemMoveButton) return nothing;
  return html`<button
      class="button item-move"
      part="button item-move"
      type="button"
      tabindex="-1"
      ?disabled=${e.disabled || host.disabled || host.readOnly}
      aria-label=${getTranslation(host, side === 'source' ? 'moveItemTo' : 'moveItemTo', { label: e.label, title: getSideTitle(host, side === 'source' ? (host.ids[0] ?? 'target') : 'source') })}
      @click=${(ev: MouseEvent) => {
        ev.stopPropagation();
        const toSource = side !== 'source';
        const move: Move = host.multi
          ? {
              from: side,
              to: toSource ? 'source' : (host.ids[0] ?? 'target'),
            }
          : toSource
            ? 'toSource'
            : 'toTarget';
        void applyMoveKeys(host, [e.key], move, 'button', 'itemMove');
      }}
    >
      ${side === 'source' ? '›' : '‹'}
    </button>`;
}

/** Renders the button that removes one item from a target list. */
function renderItemRemoveButton(host: WarTransferListHost, side: string, e: TransferEntry): WarTransferListTemplateResult | typeof nothing {
  if (!host.showItemRemove || side === 'source') return nothing;
  return html`<button
      class="button"
      part="remove"
      type="button"
      aria-label=${getTranslation(host, 'remove', { label: e.label })}
      @click=${(ev: MouseEvent) => {
        ev.stopPropagation();
        emitTransferEvent(host, 'itemremove', 'onItemRemove', { key: e.key }, [
          e.key,
        ]);
        void applyMoveKeys(host, [e.key],
          { from: side, to: 'source' },
          'remove',
          'remove',
        );
      }}
    >
      ×
    </button>`;
}

/** Renders one item row of a list. */
export function renderItem(host: WarTransferListHost, side: string, e: TransferEntry, index: number): WarTransferListTemplateResult {
  const selected = (getSideSelection(host)[side] ?? []).some(
    (k) => getCanonKey(host, k) === e.canon,
  );
  const isCopied = side === 'source' && host.transferMode === 'copy' && isInBucket(host, e.canon);
  const isOver = isItemDropTarget(host, side, index);
  const tree = host.tree.get(e.canon);
  return html`<li
    class="item" part="item" data-testid=${getTestId(host, 'item', e.key, side)}
    role=${host.viewMode === 'table' ? 'row' : 'option'}
    aria-level=${host.treeMode ? (tree?.depth ?? 0) + 1 : nothing}
    aria-expanded=${host.treeMode && tree?.children.length ? (getExpandedKeys(host).has(e.canon) ? 'true' : 'false') : nothing}
    data-index=${index} aria-selected=${selected ? 'true' : 'false'} data-side=${side}
    ?data-selected=${selected} ?data-disabled=${e.disabled}
    ?data-focus-visible=${host.fvCanon === e.canon && host.fvSide === side}
    @focus=${() => handleItemFocus(host, side, e)} @blur=${() => handleItemBlur(host)}
    aria-setsize=${getVisibleEntries(host, side).length} aria-posinset=${index + 1}
    aria-describedby=${e.disabled && e.reason ? `${host.localName}-${side}-r${index}` : nothing}
    ?data-moved=${host.moved.has(e.canon)} ?data-entering=${host.entering.has(e.canon)}
    style=${host.entering.has(e.canon) ? cssomStyle({ '--_i': index }) : nothing}
    data-drop-style=${host.dropIndicator}
    aria-disabled=${e.disabled || isCopied ? 'true' : nothing}
    title=${e.disabled && e.reason ? e.reason : nothing}
    ?data-copied=${isCopied} ?data-locked=${e.locked} ?data-missing=${e.missing}
    tabindex=${isItemTabbable(host, side, e) ? 0 : -1}
    @click=${(ev: MouseEvent) => handleItemClick(host, side, e, ev)}
    @dblclick=${() => emitItemDoubleClick(host, side, e)}
    @pointerdown=${isDragEnabled(host) ? (ev: PointerEvent) => handlePointerDown(host, ev, side, e) : undefined}
    aria-grabbed=${host.grab && host.grab.canon === e.canon && host.grab.side === side ? 'true' : nothing}
    data-drop=${isOver ? (host.over?.before ? 'before' : 'after') : nothing}
    ?data-invalid=${isOver && !host.over?.allowed}
    ?data-dragging=${Boolean(host.drag?.active && host.drag.side === side && host.drag.keys.some((k) => getCanonKey(host, k) === e.canon))}
    @keydown=${(ev: KeyboardEvent) => handleItemKey(host, ev, side, index)}
  >
    ${renderItemCheckbox(host, side, e, selected)}
    ${selected ? html`<span class="check" part="item-check" aria-hidden="true"><slot name="icon-check">${host.icons?.['check'] ?? ''}</slot></span>` : nothing}
    ${renderBody(host, side, e, index, selected)}
    ${e.disabled && e.reason ? html`<span class="sr-only" id=${`${host.localName}-${side}-r${index}`}>${e.reason}</span>` : nothing}
    ${renderItemMoveButton(host, side, e)}
    ${renderItemRemoveButton(host, side, e)}
  </li>`;
}
