import { html,nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { isPlaceholder } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import { getLayoutStrategy } from './layout.js';
import type { WarDataListLayoutName,WarDataListSkeletonTemplate } from './types.js';

/** Computes the inline styles of an item. */
function computeItemStyles(host: DataListHost, row: Row, placeholder: boolean, layout: WarDataListLayoutName) {
  const item = row.item;
  const sizeValue =
    typeof host.itemSize === 'function'
      ? host.itemSize(item, row.index)
      : host.itemSize;
  const styles: Record<string, string> = {
    ...(placeholder ? {} : host.itemStyle?.(item, row.index)),
  };
  if (typeof sizeValue === 'number' && host.sizeMode === 'fixed') {
    styles['block-size'] = `${sizeValue}px`;
    styles['overflow'] = 'hidden';
  } else if (host.sizeMode === 'variable' && layout === 'list')
    styles['contain-intrinsic-block-size'] =
      `auto ${host.estimatedItemSize}px`;
  const strategy = getLayoutStrategy(layout);
  if (strategy?.place) {
    const spot = strategy.place(row.index, host.columns());
    styles['grid-column'] = String(spot.column + 1);
    styles['grid-row'] = String(spot.row + 1);
  }
  return styles;
}

/** Renders the divider between two list items. */
function renderDivider(host: DataListHost, row: Row, previous: Row | undefined, layout: WarDataListLayoutName, placeholder: boolean) {
  const item = row.item;
  return previous && layout === 'list' && host.dividers !== 'none' && !placeholder
    ? host.dividers === 'custom' && host.dividerTemplate
      ? html`<div class="divider custom" aria-hidden="true">
          ${host.dividerTemplate({ previous: previous.item, next: item })}
        </div>`
      : html`<div
          class=${`divider ${host.dividers}`}
          aria-hidden="true"
          style=${styleMap(host.dividers === 'inset' ? { 'margin-inline-start': `${host.dividerInset}px` } : {})}
        ></div>`
    : nothing;
}

/** Renders the drag handle of a reorderable item. */
function renderDragHandle(host: DataListHost, row: Row) {
  return host.reorderable && host.dragHandle
    ? html`<span
        class="drag-handle"
        part="drag-handle"
        draggable="true"
        role="button"
        aria-label="Drag to reorder"
        @pointerdown=${() => {
          host.handleDrag = true;
        }}
        @pointerup=${() => {
          host.handleDrag = false;
        }}
        @dragstart=${(event: DragEvent) => {
          host.onDragStart(event, row);
          host.handleDrag = false;
        }}
        @dragend=${() => host.onDragEnd()}
        >☰</span
      >`
    : nothing;
}

/** Renders the detail toggle button of an item. */
function renderDetailToggle(host: DataListHost, row: Row) {
  return host.detailTemplate
    ? html`<button
        type="button"
        class="detail-toggle"
        tabindex="-1"
        aria-expanded=${String(host.detailOpen.has(row.key))}
        aria-label=${`Details for ${host.label(row)}`}
        @click=${(event: Event) => {
          event.stopPropagation();
          host.toggleDetail(row.key);
        }}
      >
        ${host.detailOpen.has(row.key) ? '\u2212' : '+'}
      </button>`
    : nothing;
}

/** Computes the class list of an item. */
function computeItemClass(host: DataListHost, row: Row, placeholder: boolean) {
  const item = row.item;
  const custom = placeholder ? '' : (host.itemClass?.(item, row.index) ?? '');
  const changed =
    host.animateChanges &&
    (host.lastDiff.inserted.includes(row.key) ||
      host.lastDiff.updated.includes(row.key) ||
      host.lastDiff.moved.some((move) => move.key === row.key));
  const animated =
    host.transitioning &&
    row.index < (host.transitions?.maxAnimatedItems ?? 50);
  return ['item', changed ? 'changed' : '', animated ? 'animated' : '', custom, host.partClass('item') ?? ''].filter(Boolean).join(' ');
}

/** Executes renderBody for WarDataList. */
export function renderBody(host: DataListHost, row: Row, previous: Row | undefined, layout: WarDataListLayoutName,) {
  const item = row.item;
  const placeholder = isPlaceholder(item);
  const styles = computeItemStyles(host, row, placeholder, layout);
  const itemClass = computeItemClass(host, row, placeholder);
  const divider = renderDivider(host, row, previous, layout, placeholder);
  return html`${host.dropIndicatorFor(row)}${divider}
    <div
      part="item"
      role=${host.itemRoleName()}
      aria-level=${row.node ? row.node.level + 1 : nothing}
      aria-expanded=${row.node?.hasChildren ? String(host.expandedNodes.has(row.key)) : nothing}
      data-match=${host.matchedKeys.has(row.key) ? 'true' : nothing}
      class=${itemClass}
      style=${styleMap(styles)}
      tabindex=${placeholder || (host.disabled(row) && !host.disabledFocusable) ? '-1' : '0'}
      data-selected=${String(host.isSelected(row.key))}
      aria-disabled=${host.disabled(row) && !placeholder ? 'true' : nothing}
      data-index=${row.index}
      aria-label=${host.ariaLabelField ? String(host.fieldAccessor(item, host.ariaLabelField, row.index)) : host.label(row)}
      aria-busy=${String(host.pendingKeys.has(row.key) || placeholder)}
      aria-current=${host.selectedKeys.includes(row.key) ? 'true' : 'false'}
      aria-setsize=${host.unknownTotal ? -1 : (host.total ?? (host.dataProvider ? -1 : host.rows.length))}
      aria-posinset=${(host.rangeMode ? host.viewportStart : host.start) + row.index + 1}
      @focus=${() => {
        if (host.focusedKey !== row.key) {
          host.focusedKey = row.key;
          host.event('focusChange', { key: row.key, item });
        }
      }}
      @click=${(event: MouseEvent) => host.onItemClick(event, row)}
      @dblclick=${(event: MouseEvent) => host.onItemDoubleClick(event, row)}
      @pointerdown=${(event: PointerEvent) => host.onPointerDown(event, row)}
      @pointermove=${(event: PointerEvent) => host.onPointerMove(event)}
      @pointerup=${() => host.onPointerEnd(row)}
      @pointercancel=${() => host.onPointerEnd(row)}
      @contextmenu=${(event: MouseEvent) => host.onContextMenu(event, row)}
      draggable=${host.reorderable && !host.dragHandle ? 'true' : nothing}
      @dragstart=${(event: DragEvent) => host.onDragStart(event, row)}
      @dragover=${(event: DragEvent) => host.onDragOver(event)}
      @drop=${(event: DragEvent) => host.onDrop(event)}
      @dragend=${() => host.onDragEnd()}
      @keydown=${(event: KeyboardEvent) => host.keyboard(event, row)}
    >
      ${renderDragHandle(host, row)}${host.renderTreeAffordances(row)}${host.checkboxPosition === 'start' ? host.checkboxTemplate(row) : nothing}${host.content(row)}${renderDetailToggle(host, row)}${host.checkboxPosition === 'end' ? host.checkboxTemplate(row) : nothing}${host.pendingKeys.has(row.key) && host.pendingTemplate ? html`<span class="pending">${host.pendingTemplate}</span>` : nothing}${host.renderSwipe(row)}
    </div>`;
}

/** Executes skeletons for WarDataList. */
export function skeletons(host: DataListHost, layout: WarDataListLayoutName) {
  const count = host.skeletonCount || (host.loading ? 3 : 0);
  if (typeof host.loadingTemplate === 'function')
    return Array.from(
      { length: Math.max(1, count) },
      (_, index) =>
        html`<div class="skeleton" aria-hidden="true">
          ${(host.loadingTemplate as WarDataListSkeletonTemplate)({ index, layout })}
        </div>`,
    );
  if (!count) return [html`${host.loadingTemplate}`];
  return Array.from(
    { length: count },
    () =>
      html`<div class=${`skeleton ${host.skeletonShape}`} aria-hidden="true">
        <span class="bone avatar-bone"></span
        ><span class="bone line-bone"></span>
      </div>`,
  );
}
