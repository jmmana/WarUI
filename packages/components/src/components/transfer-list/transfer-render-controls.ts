import { html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { transferShift } from './transfer-dnd.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { getCanonKey, getBuckets } from './transfer-value.js';
import { getTranslation } from './transfer-locale.js';
import { getSideSelection } from './transfer-selection.js';
import { canReorder } from './transfer-dnd-rules.js';
import { applyMoveUp, applyMoveDown, applyMoveToTop, applyMoveToBottom } from './transfer-reorder.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Renders ghost. */
export function renderGhost(host: WarTransferListHost): WarTransferListTemplateResult | typeof nothing {
    const d = host.drag;
    if (!d?.active) return nothing;
    const count = d.keys.length;
    const badge = host.dragBadge;
    const format =
      typeof badge === 'object' && badge.format
        ? badge.format(count)
        : String(count);
    const body = host.renderDragPreview
      ? host.renderDragPreview({ count, label: d.label })
      : html`<span class="ghost-label">${d.label}</span>`;
    return html`<div
      class="ghost"
      part="drag-preview"
      aria-hidden="true"
      style=${cssomStyle({ '--_gx': `${host.ghostX}px`, '--_gy': `${host.ghostY}px` })}
    >
      ${body}
      ${count > 1 && badge !== false ? html`<span class="badge" part="drag-badge">${format}</span>` : nothing}
    </div>`;
  }

/** Renders move buttons. */
export function renderMoveButtons(host: WarTransferListHost, side: string): WarTransferListTemplateResult | typeof nothing {
    if (!host.showMoveButtons || !canReorder(host, side)) return nothing;
    const edge = host.moveButtons?.showEdge === true;
    const list = getBuckets(host)[side] ?? [];
    const chosen = (getSideSelection(host)[side] ?? []).filter((k) => !host.getPinnedKey(k));
    const probe = (step: 'up' | 'down' | 'top' | 'bottom'): boolean => {
      if (!chosen.length) return false;
      const next = transferShift(
        list,
        chosen,
        step,
        (k) => getCanonKey(host, k),
        host.getPinnedKey,
      );
      return next.some((k, i) => getCanonKey(host, k) !== getCanonKey(host, list[i]));
    };
    const defs: Array<[string, string, string, () => boolean]> = [
      ...(edge
        ? ([['top', '⇈', 'moveToTop', () => applyMoveToTop(host, side)]] as Array<
            [string, string, string, () => boolean]
          >)
        : []),
      ['up', '↑', 'moveUp', () => applyMoveUp(host, side)],
      ['down', '↓', 'moveDown', () => applyMoveDown(host, side)],
      ...(edge
        ? ([
            ['bottom', '⇊', 'moveToBottom', () => applyMoveToBottom(host, side)],
          ] as Array<[string, string, string, () => boolean]>)
        : []),
    ];
    return html`<div
      class="order-buttons"
      part="order-buttons"
      role="group"
      data-position=${host.moveButtons?.position ?? 'bottom'}
    >
      ${defs.map(([step, icon, msg, run]) => {
        const can = probe(step as 'up');
        return html`<button
          class="button"
          part="button order-button"
          type="button"
          data-order=${step}
          aria-label=${getTranslation(host, msg)}
          aria-disabled=${can ? 'false' : 'true'}
          @click=${() => can && run()}
        >
          ${icon}
        </button>`;
      })}
    </div>`;
  }
