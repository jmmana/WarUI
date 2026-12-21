import { renderText, renderLabel } from './transfer-render-status.js';
import { html, nothing } from 'lit';
import { transferPath, transferText, type TransferEntry } from './transfer-model.js';
import { cssomStyle } from '../../base/cssom-style.js';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { isObject } from './transfer-constants.js';
import { getSideFilter } from './transfer-view.js';
import { getExpandedKeys, toggleExpanded } from './transfer-tree.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Renders the cells of one table row. */
function renderCells(host: WarTransferListHost, side: string, e: TransferEntry, columns: NonNullable<WarTransferListHost['columns']>, get: (f: string | undefined) => unknown): WarTransferListTemplateResult {
    const item = e.item;
    return html`${columns.map((c, ci) => {
      const raw = c.field === 'label' ? e.label : get(c.field);
      const text = c.format
        ? c.format(raw, item)
        : raw === undefined || raw === null
          ? ''
          : transferText(raw);
      return html`<span
        class="cell"
        role="gridcell"
        data-align=${c.align ?? nothing}
        data-col=${ci}
        aria-describedby=${`${host.localName}-${side}-col${ci}`}
        >${c.cellTemplate ? c.cellTemplate({ value: raw, item }) : ci === 0 ? html`<span class="text" part="item-label">${renderLabel(host, side, e)}</span>` : text}</span
      >`;
    })}`;
  }

/** Renders the avatar or the icon before the label of one item. */
function renderLead(host: WarTransferListHost, e: TransferEntry, avatar: unknown, icon: unknown): WarTransferListTemplateResult | typeof nothing {
    const failed = host.failedImages.has(e.canon);
    const initials = e.label
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join('');
    const size = host.leadingVisualSize;
    return typeof avatar === 'string' && avatar
        ? html`<span
            class="avatar"
            part="avatar"
            data-shape=${host.avatarShape}
            style=${cssomStyle({ '--_lead': size })}
            >${
              failed
                ? host.avatarFallback === 'initials'
                  ? html`<span class="initials">${initials}</span>`
                  : nothing
                : html`<img
                    src=${avatar}
                    alt=""
                    loading="lazy"
                    @error=${() => {
                      host.failedImages.add(e.canon);
                      host.requestUpdate();
                    }}
                  />`
            }</span
          >`
        : typeof icon === 'string' && icon
          ? html`<span
              class="icon"
              part="icon"
              aria-hidden="true"
              style=${cssomStyle({ '--_lead': size })}
              >${icon}</span
            >`
          : nothing;
  }

/** Renders the badge of one item. */
function renderBadge(host: WarTransferListHost, item: unknown, badgeValue: unknown, variantRaw: unknown): unknown {
    const variants = ['neutral', 'info', 'success', 'warning', 'danger'];
    const variant =
      typeof variantRaw === 'string' && variants.includes(variantRaw)
        ? variantRaw
        : 'neutral';
    return badgeValue === undefined || badgeValue === null
        ? nothing
        : host.badgeTemplate
          ? host.badgeTemplate({ value: badgeValue, variant, item })
          : html`<span
              class="badge-chip"
              part="badge"
              data-variant=${variant}
              data-style=${host.badgeStyle}
              >${host.badgeStyle === 'dot' ? html`<span class="visually-hidden">${transferText(badgeValue)}</span>` : transferText(badgeValue)}</span
            >`;
  }

/** Renders the text block of one item, or what the item template returns. */
function renderMain(host: WarTransferListHost, side: string, e: TransferEntry, index: number, selected: boolean, q: string, secondary: unknown): unknown {
    const item = e.item;
    return host.itemTemplate
      ? host.itemTemplate({
          item,
          checked: selected,
          disabled: e.disabled,
          panel: side,
          index,
          highlightText: q,
        })
      : html`<span class="main" part="item-main"
          >${
            host.textOverflow === 'middle' && e.label.length > 12
              ? html`<span
                  class="text middle"
                  part="item-label"
                  title=${host.showOverflowTooltip ? e.label : nothing}
                  ><span class="mid-start">${e.label.slice(0, -6)}</span
                  ><span class="mid-end">${e.label.slice(-6)}</span></span
                >`
              : renderText(host, side, e)
          }${
            secondary !== undefined && secondary !== null
              ? html`<span
                  class="secondary"
                  part="secondary"
                  style=${cssomStyle({ '--_lines': host.secondaryTextLines })}
                  >${transferText(secondary)}</span
                >`
              : nothing
          }${e.description ? html`<span class="description"> ${e.description}</span>` : nothing}</span
        >`;
  }

/** Renders body. */
export function renderBody(host: WarTransferListHost, side: string, e: TransferEntry, index: number, selected: boolean): WarTransferListTemplateResult {
    const item = e.item;
    const get = (f: string | undefined): unknown =>
      f && isObject(item) ? transferPath(item, f) : undefined;
    const q = getSideFilter(host, side).trim();
    if (host.viewMode === 'table' && host.columns?.length)
      return renderCells(host, side, e, host.columns, get);
    const icon = get(host.iconField);
    const avatar = get(host.avatarField);
    const lead = renderLead(host, e, avatar, icon);
    const secondary = get(host.secondaryTextField);
    const badgeValue = get(host.badgeField);
    const variantRaw = get(host.badgeVariantField);
    const badge = renderBadge(host, item, badgeValue, variantRaw);
    const body = renderMain(host, side, e, index, selected, q, secondary);
    const meta = host.treeMode ? host.tree.get(e.canon) : undefined;
    const open = getExpandedKeys(host).has(e.canon);
    return html`${
        meta
          ? html`<span
                class="indent"
                style=${cssomStyle({ '--_depth': meta.depth })}
              ></span
              >${
                meta.children.length
                  ? html`<button
                      class="expander"
                      type="button"
                      aria-expanded=${open ? 'true' : 'false'}
                      aria-label=${e.label}
                      @click=${(ev: MouseEvent) => {
                        ev.stopPropagation();
                        toggleExpanded(host, e.key);
                      }}
                    >
                      ${open ? '▾' : '▸'}
                    </button>`
                  : html`<span class="expander-gap"></span>`
              }`
          : nothing
      }<span class="label" part="label" data-overflow=${host.textOverflow}
        >${lead}${body}${badge}</span
      >`;
  }
