import type { LayoutItem } from '@warlockcode/warui-core/dashboard/collision-modes';
import {
  type GridGeometry,
  itemPixelRect,
} from '@warlockcode/warui-core/dashboard/grid-geometry';
import type { DashboardItem } from './dashboard-layout-types.js';
import { type TemplateResult, html, nothing } from 'lit';
import {
  dashboardChromeParts,
  dashboardHeaderModel,
  dashboardSplitActions,
} from '@warlockcode/warui-core/dashboard/panel-definitions';
import { repeat } from 'lit/directives/repeat.js';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import {
  handleTileBlur,
  handleTileFocus,
  renderPanelBody,
  TileClasses,
} from './dashboard-layout-hooks.js';
import { DashboardLayoutBaseLifecycle } from './dashboard-layout-base-lifecycle.js';

/** The naming of a custom header is loaded when a page first fills one. */
function handleHeaderSlot(event: Event): void {
  // Read now: the target is cleared once the event has passed.
  const slot = event.target as HTMLSlotElement;
  void import('./dashboard-slot-title.js').then((m) => m.applySlotTitle(slot));
}

/** Tile and grid rendering of the dashboard layout.
 *
 * @csspart grid
 * @csspart tile
 * @csspart header
 * @csspart title
 * @csspart grip
 * @csspart body
 * @csspart handle
 * @csspart placeholder
 * @csspart hidden-menu
 */
export abstract class DashboardLayoutBaseRender extends DashboardLayoutBaseLifecycle {
  private readonly tileClasses = new TileClasses();

  private place(
    el: HTMLElement,
    item: LayoutItem,
    geometry: GridGeometry,
  ): void {
    const rect = itemPixelRect(geometry, item);
    el.style.setProperty('--_x', `${rect.left}px`);
    el.style.setProperty('--_y', `${rect.top}px`);
    el.style.setProperty('--_w', `${rect.width}px`);
    el.style.setProperty('--_h', `${rect.height}px`);
  }

  // --------------------------------------------------------- render

  private renderTile(item: DashboardItem): TemplateResult {
    const host = getDashboardLayoutHost(this);
    const view = host.view;
    const title = item.title ?? item.id;
    const grabbed = host.drag?.keyboard && host.drag.id === item.id;
    const dragging = host.drag?.id === item.id;
    const editing = host.canEdit(item);
    const { w, h, x, y } = item;
    const state = { w, h, x, y, dragging: dragging && host.drag?.mode === 'move' };
    const extra = this.tileClasses.get(host, item, state, (e) => this.fail(e));
    const parts = dashboardChromeParts(item.chrome);
    const first = this.isTabStop(item);
    return html`<section
      class=${`tile ${extra}`.trim()}
      part="tile"
      data-id=${item.id}
      data-chrome=${item.chrome ?? 'card'}
      ?data-no-border=${!parts.border}
      ?data-flat=${!parts.elevated}
      ?data-no-background=${!parts.background}
      role="group"
      tabindex=${first ? 0 : -1}
      aria-labelledby=${`t-${item.id}`}
      aria-roledescription=${host.editable ? this.text('dashMovable') : nothing}
      aria-describedby=${item.description ? `d-${item.id}` : nothing}
      aria-description=${item.locked || item.static ? `${this.text('dashLockedBadge')}. ${this.getPanelPositionText(item.id)}` : editing ? `${this.getPanelPositionText(item.id)}. ${this.text('dashKeyMove')}` : this.getPanelPositionText(item.id)}
      aria-posinset=${host.order().findIndex((p) => p.id === item.id) + 1}
      aria-setsize=${view.items.length}
      ?data-dragging=${dragging && host.drag?.mode === 'move'}
      ?data-resizing=${dragging && host.drag?.mode === 'resize'}
      ?data-selected=${grabbed}
      ?data-locked=${Boolean(item.locked || item.static || host.locked)}
      ?data-derived=${item.derived}
      ?data-editing=${editing}
      aria-disabled=${item.locked || item.static ? 'true' : nothing}
      @focusin=${(e: Event) => {
        handleTileFocus(e);
        host.focusId = item.id;
      }}
      @focusout=${handleTileBlur}
      @keydown=${(e: KeyboardEvent) => host.handleKeyDown(e, item)}
    >
      ${this.renderHeading(item, title, grabbed, parts)}
      ${renderPanelBody(item)}
      ${this.renderResizeHandle(item, title)}
    </section>`;
  }

  /** True when the panel is the one in the tab order: the focused one, or the first in reading order. */
  private isTabStop(item: DashboardItem): boolean {
    const host = getDashboardLayoutHost(this);
    return host.focusId
      ? host.focusId === item.id
      : host.order()[0]?.id === item.id;
  }

  /** The panel heading: the header bar when its chrome shows one, otherwise a hidden title and the grip. */
  private renderHeading(
    item: DashboardItem,
    title: string,
    grabbed: boolean | undefined,
    parts: ReturnType<typeof dashboardChromeParts>,
  ): unknown {
    const host = getDashboardLayoutHost(this);
    const headerModel = dashboardHeaderModel({
      id: item.id,
      title: item.title,
      icon: item.icon,
      subtitle: item.subtitle,
      chrome: item.chrome,
    });
    const split = dashboardSplitActions(
      item.actions ?? [],
      host.maxHeaderActions ?? 2,
    );
    return parts.header && headerModel.visible
      ? html`<header
          part="header"
          @pointerdown=${(e: PointerEvent) => host.onPointerDown(e, item, 'move')}
        >
          ${headerModel.icon ? html`<span class="icon" part="icon" aria-hidden="true">${headerModel.icon}</span>` : nothing}
          <slot name=${`header-${item.id}`} @slotchange=${handleHeaderSlot}
            ><span
              class="title"
              part="title"
              title=${title}
              id=${`t-${item.id}`}
              >${this.isolate(title)}</span
            >${headerModel.subtitle ? html`<span class="subtitle" part="subtitle">${headerModel.subtitle}</span>` : nothing}</slot
          >
          ${item.locked || item.static ? html`<span class="lock" part="lock" role="img" aria-label=${this.text('dashLockedBadge')}>${this.text('dashLockedBadge')}</span>` : nothing}
          <slot name="actions"></slot>
          <slot name=${`actions-${item.id}`}></slot>
          ${this.renderHeaderActions(item, split)}
          ${this.renderGrip(item, title, grabbed)}
        </header>`
      : html`<span class="sr-only" id=${`t-${item.id}`}>${title}</span
          >${host.editable ? this.renderGrip(item, title, grabbed) : nothing}`;
  }

  /** The button that moves a panel; the `grip-<id>` slot changes what it shows. */
  private renderGrip(
    item: DashboardItem,
    title: string,
    grabbed: boolean | undefined,
  ): TemplateResult {
    const host = getDashboardLayoutHost(this);
    return html`<button
      type="button"
      class="grip"
      part="grip"
      tabindex="-1"
      aria-label=${this.text('dashGrip', { title })}
      aria-pressed=${grabbed ? 'true' : 'false'}
      ?disabled=${!host.canDrag(item)}
      @pointerdown=${(e: PointerEvent) => host.onPointerDown(e, item, 'move')}
    >
      <slot name=${`grip-${item.id}`}>⠿</slot>
    </button>`;
  }

  /** The visible header actions of a panel and the overflow menu with the rest. */
  private renderHeaderActions(
    item: DashboardItem,
    split: ReturnType<typeof dashboardSplitActions>,
  ): unknown {
    return html`${split.visible.map((a) => html`<button type="button" class="action" part="action" data-action=${a.id} ?disabled=${a.disabled} @click=${() => this.send('panel-action', { id: item.id, action: a.id })}>${a.label}</button>`)}
    ${
      split.overflow.length
        ? html`<details class="overflow" part="overflow">
            <summary aria-label=${this.text('dashHidden')}>…</summary>
            ${split.overflow.map((a) => html`<button type="button" class="action" part="action" data-action=${a.id} ?disabled=${a.disabled} @click=${() => this.send('panel-action', { id: item.id, action: a.id })}>${a.label}</button>`)}
          </details>`
        : nothing
    }`;
  }

  /** The handle at the corner that resizes a panel, or nothing when it cannot be resized. */
  private renderResizeHandle(item: DashboardItem, title: string): unknown {
    const host = getDashboardLayoutHost(this);
    return host.canResize(item)
      ? html`<button
          type="button"
          class="handle war-dash__handle--se"
          part="handle"
          tabindex="-1"
          aria-label=${this.text('dashHandle', { title })}
          @pointerdown=${(e: PointerEvent) => host.onPointerDown(e, item, 'resize')}
        ></button>`
      : nothing;
  }

  protected override render(): TemplateResult {
    const host = getDashboardLayoutHost(this);
    const view = host.view ?? host.buildView();
    const list = host.drag?.preview ?? view.items;
    const opened = view.hidden.find((p) => p.id === host.opened);
    return this.kit(
      html`<div
          class="grid war-dash"
          part="grid"
          role="region"
          aria-label=${this.label || this.text('dashLabel')}
          aria-roledescription=${this.text('dashRole')}
          aria-colcount=${view.columns}
          data-breakpoint=${view.bp.name}
          ?data-stacked=${view.stacked}
          ?data-edit-mode=${host.editable}
          ?data-unstyled=${host.unstyled}
        >
          ${this.renderFeature('pointer', view)}
          ${
            list.length === 0
              ? html`<slot name="empty"><p>${this.text('dashEmpty')}</p></slot>`
              : nothing
          }
          ${repeat(
            [...list.filter((i) => view.items.some((v) => v.id === i.id))].sort(
              (a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id),
            ),
            (item) => item.id,
            (item) => this.renderTile(item),
          )}
          ${this.renderPlaceholder()}
          <slot @slotchange=${() => this.requestUpdate()}></slot>
        </div>
        ${this.renderFeature('hidden', view, opened)} ${this.renderExtras()}`,
    );
  }

  /** The drop preview shown while a panel is dragged. */
  private renderPlaceholder(): unknown {
    const host = getDashboardLayoutHost(this);
    return host.drag
      ? html`<div
          class="placeholder"
          part="placeholder"
          aria-hidden="true"
          ?data-invalid=${host.drag.invalid}
        >
          <slot name="placeholder"></slot>
        </div>`
      : nothing;
  }

  protected override get defaultKeys(): Record<string, string> {
    return {
      [this.text('dashKeyArrows')]: this.text('dashKeyFocus'),
      [this.text('dashKeySpace')]: this.text('dashKeyMove'),
      [this.text('dashKeyShiftArrow')]: this.text('dashKeyResize'),
    };
  }
}
