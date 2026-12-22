import { html, nothing } from 'lit';
import { loadFeature } from '../../base/features.js';
import { safeHref } from '../icon-button/icon-sanitizer.js';
import { formatNumber } from './breadcrumb-extras.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';
import { getLinkTarget, handleLinkClick } from './breadcrumb-navigation.js';
import { handlePrefetch } from './breadcrumb-sections.js';
import { openItemMenu } from './breadcrumb-menu-actions.js';
import { canAcceptDrop, handleDrop } from './breadcrumb-drag-drop.js';
import { renderSeparator } from './breadcrumb-render.js';

/** Executes renderItem for WarBreadcrumb. */
export function renderItem(host: BreadcrumbHost, item: WarBreadcrumbItem, index: number, current: boolean) {
  const { href, target, rel, external } = resolveItemLink(item, current, host);
  const { limit, label, currentPage, content } = resolveItemContent(current, host, item, index);
  const step = renderItemStep(href, item, limit, label, target, rel, currentPage, host, index, content, external);
  const tooltip = item.tooltip || item.title || (item.truncate ? label : '');
  if (tooltip && !item.disabled) void loadFeature(host, 'tooltip');
  const kind = current && host.childrenMenu ? 'children' : 'siblings';
  const hasMenu =
    (kind === 'siblings' ? host.siblingsMenu : host.childrenMenu) &&
    (!!host.loadItems || (item[kind]?.length ?? 0) > 0);
  const menuKey = `${kind}-${index}`;
  const split = hasMenu && (host.splitItems || current);
  const trigger = renderMenuTrigger(hasMenu, host, menuKey, kind, index);
  const total = host.trail.length;
  return html`<li
    part="item"
    aria-setsize=${host.reportSetSize ? total : nothing}
    aria-posinset=${host.reportSetSize ? index + 1 : nothing}
    ?data-drop-over=${host.dropOver === index}
    @dragover=${resolveDragOverHandler(host, index)}
    @dragleave=${resolveDragLeaveHandler(host)}
    @drop=${resolveDropHandler(host, item, index)}
    @contextmenu=${resolveContextMenuHandler(host, index)}
  >
    ${index > 0 ? renderSeparator(host) : nothing}
    ${
      tooltip && !item.disabled
        ? html`<war-tooltip
            .content=${tooltip}
            .openDelay=${host.tooltipDelay}
            .onlyWhenTruncated=${!!item.truncate && !item.tooltip && !item.title}
            >${step}</war-tooltip
          >`
        : step
    }
    ${renderTrailingSeparator(host, index)}
    ${split || !hasMenu ? trigger : nothing}
    ${renderOpenMenu(hasMenu, host, menuKey, index)}
    ${renderContextMenu(host, index, item)}
    ${renderItemBadge(item, host)}
    ${renderDisabledReason(item)}
  </li>`;
}

/** Resolves the href, rel and target of a breadcrumb item link. */
function resolveItemLink(item: WarBreadcrumbItem, current: boolean, host: BreadcrumbHost) {
  const href = item.disabled || (current && !host.linkCurrent)
    ? undefined
    : safeHref(item.href);
  const rel = new Set(item.rel?.split(/\s+/).filter(Boolean));
  const target = getLinkTarget(host, item);
  const external = host.isExternal(item);
  if (target.toLowerCase() === '_blank') {
    rel.delete('opener');
    rel.add('noopener');
  }
  if (external) {
    rel.delete('opener');
    rel.add('noopener');
    rel.add('noreferrer');
  }
  return { href, target, rel, external };
}

/** Resolves the icon, label and content of a breadcrumb item. */
function resolveItemContent(current: boolean, host: BreadcrumbHost, item: WarBreadcrumbItem, index: number) {
  const currentPage = current ? host.currentValue : nothing;
  const icon = item.icon
    ? html`<span part="icon" inert aria-hidden="true"
        >${typeof item.icon === 'string' ? item.icon : item.icon.cloneNode(true)}</span
      >`
    : nothing;
  const resolved = item.id && host.labelResolver
    ? (host.labelCache.get(item.id) ?? host.placeholder)
    : item.label;
  const label = host.labelMode === 'short' && item.shortLabel
    ? item.shortLabel
    : resolved;
  const iconMode = host.labelMode === 'icon' && !!item.icon;
  const limit = current ? host.currentMaxWidth : host.itemMaxWidth;
  const text = html`<span
    class=${(item.icon && item.iconOnly) || iconMode ? 'visually-hidden' : nothing}
    >${label}</span
  >`;
  const defaultContent = item.iconPosition === 'after'
    ? html`${text}${icon}`
    : html`${icon}${text}`;
  const content = host.itemTemplate
    ? host.itemTemplate({ ...item, label }, index, {
      current,
      disabled: !!item.disabled,
    })
    : html`<slot name=${`item-${index}`}>${defaultContent}</slot>`;
  return { limit, label, currentPage, content };
}

/** Renders the link or label step of a breadcrumb item. */
function renderItemStep(href: string | undefined, item: WarBreadcrumbItem, limit: string, label: string, target: string, rel: Set<string>, currentPage: unknown, host: BreadcrumbHost, index: number, content: unknown, external: boolean) {
  return href
    ? html`<a
        part="link"
        ?data-truncate=${item.truncate}
        ?data-limit=${!!limit}
        style=${limit ? `--war-breadcrumb-limit:${limit}` : nothing}
        title=${limit && !item.title ? label : nothing}
        href=${href}
        target=${target || nothing}
        rel=${[...rel].join(' ') || nothing}
        aria-current=${currentPage}
        @click=${(event: MouseEvent) => handleLinkClick(host, event, item, index)}
        @pointerenter=${() => handlePrefetch(host, item, index)}
        @focus=${() => handlePrefetch(host, item, index)}
        >${content}${host.externalIcon && external
        ? html`<span part="external" aria-hidden="true"> ↗</span
                ><span class="visually-hidden"> ${host.getMessage('breadcrumbExternal')}</span>`
        : nothing}</a
      >`
    : html`<span
        part="label"
        ?data-truncate=${item.truncate}
        ?data-limit=${!!limit}
        style=${limit ? `--war-breadcrumb-limit:${limit}` : nothing}
        title=${limit && !item.title ? label : nothing}
        aria-current=${currentPage}
        aria-disabled=${item.disabled ? 'true' : nothing}
        tabindex=${!item.disabled && (item.tooltip || item.title || item.truncate) ? 0 : nothing}
        >${content}</span
      >`;
}

/** Renders the menu trigger of a breadcrumb item. */
function renderMenuTrigger(hasMenu: boolean, host: BreadcrumbHost, menuKey: string, kind: 'children' | 'siblings', index: number) {
  return hasMenu
    ? html`<button
        type="button"
        part="menu-button"
        aria-haspopup="menu"
        aria-expanded=${String(host.menu?.key === menuKey)}
        aria-label=${host.getMessage(
      kind === 'siblings' ? 'breadcrumbSiblings' : 'breadcrumbChildren'
    )}
        @click=${() => void openItemMenu(host, index, kind)}
      >
        ▾
      </button>`
    : nothing;
}

/** Resolves the dragover handler of a breadcrumb item. */
function resolveDragOverHandler(host: BreadcrumbHost, index: number): unknown {
  return host.dropTarget
    ? (event: DragEvent) => {
      if (!canAcceptDrop(host, Array.from(event.dataTransfer?.types ?? [])))
        return;
      event.preventDefault();
      host.dropOver = index;
      host.requestUpdate();
    }
    : nothing;
}

/** Resolves the dragleave handler of a breadcrumb item. */
function resolveDragLeaveHandler(host: BreadcrumbHost): unknown {
  return host.dropTarget
    ? () => {
      host.dropOver = -1;
      host.requestUpdate();
    }
    : nothing;
}

/** Resolves the drop handler of a breadcrumb item. */
function resolveDropHandler(host: BreadcrumbHost, item: WarBreadcrumbItem, index: number): unknown {
  return host.dropTarget
    ? (event: DragEvent) => handleDrop(host, event, item, index)
    : nothing;
}

/** Resolves the context-menu handler of a breadcrumb item. */
function resolveContextMenuHandler(host: BreadcrumbHost, index: number): unknown {
  return host.contextMenu && host.menuItems.length
    ? (event: MouseEvent) => {
      event.preventDefault();
      host.contextFor = index;
      host.requestUpdate();
    }
    : nothing;
}

/** Renders the trailing separator of the last breadcrumb item. */
function renderTrailingSeparator(host: BreadcrumbHost, index: number): unknown {
  return host.trailingSeparator && index === host.trail.length - 1
    ? renderSeparator(host)
    : nothing;
}

/** Renders the open menu of a breadcrumb item. */
function renderOpenMenu(hasMenu: boolean, host: BreadcrumbHost, menuKey: string, index: number): unknown {
  return hasMenu && host.menu?.key === menuKey
    ? host.renderFeature('menu', host.menu.entries, index)
    : nothing;
}

/** Renders the context menu of a breadcrumb item. */
function renderContextMenu(host: BreadcrumbHost, index: number, item: WarBreadcrumbItem): unknown {
  return host.contextFor === index
    ? html`<div
            part="menu"
            role="menu"
            @keydown=${(event: KeyboardEvent) => host.handleMenuKeydown(event)}
          >
            ${host.menuItems.map(
      (action) => html`<button
                  type="button"
                  part="menu-item"
                  role="menuitem"
                  @click=${() => {
          host.contextFor = -1;
          host.requestUpdate();
          host.emit('breadcrumb-menu-action', {
            action: action.id,
            item,
            index,
          });
        } }
                >
                  ${action.label}
                </button>`
    )}
          </div>`
    : nothing;
}

/** Renders the badge of a breadcrumb item. */
function renderItemBadge(item: WarBreadcrumbItem, host: BreadcrumbHost): unknown {
  return item.badge !== undefined && !(item.badge === 0 && item.hideZeroBadge)
    ? html`<span part="badge" data-color=${item.badgeColor ?? 'neutral'}
            >${formatNumber(item.badge, host.effectiveLocale, host.numberingSystem)}</span
          >`
    : nothing;
}

/** Renders the disabled reason of a breadcrumb item. */
function renderDisabledReason(item: WarBreadcrumbItem): unknown {
  return item.disabled && item.disabledReason
    ? html`<span part="disabled-reason"> (${item.disabledReason})</span>`
    : nothing;
}
