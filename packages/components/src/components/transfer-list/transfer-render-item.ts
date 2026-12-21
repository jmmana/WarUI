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

/** Renders item. */
export function renderItem(host: WarTransferListHost, side: string, e: TransferEntry, index: number): WarTransferListTemplateResult {
    const selected = (getSideSelection(host)[side] ?? []).some(
      (k) => getCanonKey(host, k) === e.canon,
    );
    const focusKey = host.focusInternal.get(side);
    const vis = getVisibleEntries(host, side);
    const chosen = (getSideSelection(host)[side] ?? []).map((k) => getCanonKey(host, k));
    const first =
      host.initialFocus === 'selected'
        ? (vis.find((x) => chosen.includes(x.canon)) ?? vis[0])?.canon
        : vis[0]?.canon;
    const tabbable =
      focusKey !== undefined ? focusKey === e.canon : first === e.canon;
    return html`<li
      class="item"
      part="item"
      data-testid=${getTestId(host, 'item', e.key, side)}
      role=${host.viewMode === 'table' ? 'row' : 'option'}
      aria-level=${host.treeMode ? (host.tree.get(e.canon)?.depth ?? 0) + 1 : nothing}
      aria-expanded=${host.treeMode && host.tree.get(e.canon)?.children.length ? (getExpandedKeys(host).has(e.canon) ? 'true' : 'false') : nothing}
      data-index=${index}
      aria-selected=${selected ? 'true' : 'false'}
      data-side=${side}
      ?data-selected=${selected}
      ?data-disabled=${e.disabled}
      ?data-focus-visible=${host.fvCanon === e.canon && host.fvSide === side}
      @focus=${() => {
        if (host.isKeyboard) {
          host.fvCanon = e.canon;
          host.fvSide = side;
          host.requestUpdate();
        }
      }}
      @blur=${() => {
        if (host.fvCanon !== undefined) {
          host.fvCanon = undefined;
          host.requestUpdate();
        }
      }}
      aria-setsize=${getVisibleEntries(host, side).length}
      aria-posinset=${index + 1}
      aria-describedby=${e.disabled && e.reason ? `${host.localName}-${side}-r${index}` : nothing}
      ?data-moved=${host.moved.has(e.canon)}
      ?data-entering=${host.entering.has(e.canon)}
      style=${host.entering.has(e.canon) ? cssomStyle({ '--_i': index }) : nothing}
      data-drop-style=${host.dropIndicator}
      aria-disabled=${e.disabled || (side === 'source' && host.transferMode === 'copy' && isInBucket(host, e.canon)) ? 'true' : nothing}
      title=${e.disabled && e.reason ? e.reason : nothing}
      ?data-copied=${side === 'source' && host.transferMode === 'copy' && isInBucket(host, e.canon)}
      ?data-locked=${e.locked}
      ?data-missing=${e.missing}
      tabindex=${tabbable ? 0 : -1}
      @click=${(ev: MouseEvent) => {
        if (host.selectOnRowClick || e.disabled)
          applyPick(host, side, e, {
            shift: ev.shiftKey,
            additive: ev.ctrlKey || ev.metaKey,
            toggle: false,
          });
      }}
      @dblclick=${() => emitItemDoubleClick(host, side, e)}
      @pointerdown=${isDragEnabled(host) ? (ev: PointerEvent) => handlePointerDown(host, ev, side, e) : undefined}
      aria-grabbed=${host.grab && host.grab.canon === e.canon && host.grab.side === side ? 'true' : nothing}
      data-drop=${host.over?.host === (host as unknown as WarTransferList) && host.over.side === side && host.over.row === index ? (host.over.before ? 'before' : 'after') : nothing}
      ?data-invalid=${host.over?.host === (host as unknown as WarTransferList) && host.over.side === side && host.over.row === index && !host.over.allowed}
      ?data-dragging=${Boolean(host.drag?.active && host.drag.side === side && host.drag.keys.some((k) => getCanonKey(host, k) === e.canon))}
      @keydown=${(ev: KeyboardEvent) => handleItemKey(host, ev, side, index)}
    >
      ${
        host.showCheckboxes
          ? html`<input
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
            />`
          : nothing
      }
      ${
        selected
          ? html`<span class="check" part="item-check" aria-hidden="true"
              ><slot name="icon-check"
                >${host.icons?.['check'] ?? ''}</slot
              ></span
            >`
          : nothing
      }
      ${renderBody(host, side, e, index, selected)}
      ${
        e.disabled && e.reason
          ? html`<span
              class="sr-only"
              id=${`${host.localName}-${side}-r${index}`}
              >${e.reason}</span
            >`
          : nothing
      }
      ${
        host.itemMoveButton
          ? html`<button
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
            </button>`
          : nothing
      }
      ${
        host.showItemRemove && side !== 'source'
          ? html`<button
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
            </button>`
          : nothing
      }
    </li>`;
  }
