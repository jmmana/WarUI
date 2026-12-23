import type {
  DockNode,
  DockPane,
} from '@warlockcode/warui-core/dock/document-area';
import type { DockZone } from '@warlockcode/warui-core/dock/docking';
import { nothing, html, type TemplateResult } from 'lit';
import type { WarDockTabPosition } from './dock-manager-types.js';
import { str, ZONES } from './dock-manager-zones.js';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import { getDockManagerHost } from './dock-manager-host.js';
import { WarDockManagerBaseTabRender } from './dock-manager-base-tab-render.js';

/** Template rendering of groups, panels and split nodes of the dock manager. */
export abstract class WarDockManagerBaseGroupRender extends WarDockManagerBaseTabRender {
  private renderGroup(group: DockNode, floating = false): TemplateResult {
    const host = getDockManagerHost(this);
    const panes = group.panes ?? [];
    const id = group.id ?? '';
    const position =
      (group['tabPosition'] as WarDockTabPosition | undefined) ??
      this.tabPosition;
    const maximized = this.maximizedId === id;
    const showZones = host.drag !== null && this.dockable && !floating;
    return html`<section
      class="group"
      part="group"
      data-group=${id}
      data-position=${position}
      data-sizing=${this.tabSizing}
      ?data-maximized=${maximized}
      @dragover=${(e: DragEvent) => host.onGroupDragOver(e, group)}
    >
      ${this.renderStrip(group, position, floating)}
      <div class="panels" part="panels">
        ${
          panes.length === 0
            ? html`<div class="empty" part="empty">
                ${this.text('dockManagerEmpty')}
              </div>`
            : panes.map((pane) => this.renderPanel(group, pane))
        }
        ${showZones ? this.renderZones(group, id) : nothing}
      </div>
    </section>`;
  }

  private renderStrip(
    group: DockNode,
    position: WarDockTabPosition,
    floating: boolean,
  ): TemplateResult {
    const host = getDockManagerHost(this);
    const panes = group.panes ?? [];
    const id = group.id ?? '';
    const vertical = position === 'left' || position === 'right';
    const over = this.overflowing?.[id] === true;
    const title = str(group.title, id);
    const active = panes.find((p) => p.id === group.activePaneId);
    const mode = this.compact ? 'menu' : this.overflow;
    const isScroll = over && mode === 'scroll';
    return html`<div class="strip" part="strip">
      ${isScroll ? this.renderScrollButton(id, -1, vertical) : nothing}
      ${
        this.compact
          ? html`<span class="title" part="title"
              >${String(active?.title ?? '')}</span
            >`
          : nothing
      }
      <div
        class="tabs"
        role="tablist"
        data-group=${id}
        data-overflow=${mode}
        aria-orientation=${vertical ? 'vertical' : 'horizontal'}
        aria-label=${this.text('dockManagerTabs', { group: title })}
      >
        ${repeat(
          panes,
          (p) => p.id,
          (p, i) => host.renderTab(group, p, i),
        )}
      </div>
      ${isScroll ? this.renderScrollButton(id, 1, vertical) : nothing}
      ${over || mode === 'menu' ? this.renderFeature('menu', group) : nothing}
      <slot name="toolbar"></slot>
      ${this.maximizable && !floating ? this.renderMaximizeButton(id, title) : nothing}
    </div>`;
  }

  private renderScrollButton(
    id: string,
    direction: 1 | -1,
    vertical: boolean,
  ): TemplateResult {
    const host = getDockManagerHost(this);
    const isRtl = this.direction === 'rtl';
    const isBack = direction === -1;
    const glyph = vertical
      ? isBack
        ? '▴'
        : '▾'
      : isBack === isRtl
        ? '›'
        : '‹';
    return html`<button
      type="button"
      class="tool"
      aria-label=${this.text(isBack ? 'dockManagerScrollBack' : 'dockManagerScrollOn')}
      @click=${() => host.scrollStrip(id, direction)}
    >
      ${glyph}
    </button>`;
  }

  private renderMaximizeButton(id: string, title: string): TemplateResult {
    const maximized = this.maximizedId === id;
    return html`<button
      type="button"
      class="tool"
      part="maximize"
      aria-pressed=${maximized ? 'true' : 'false'}
      aria-label=${this.text(maximized ? 'dockManagerRestore' : 'dockManagerMaximize', { name: title })}
      @click=${() => this.maximize(maximized ? null : id)}
    >
      ${maximized ? '❐' : '□'}
    </button>`;
  }

  private renderPanel(group: DockNode, pane: DockPane): TemplateResult {
    const host = getDockManagerHost(this);
    const isActive = group.activePaneId === pane.id;
    const render = !this.lazy || isActive || host.visited.has(pane.id);
    return html`<div
      class="panel"
      part="panel"
      role="tabpanel"
      id=${`panel-${pane.id}`}
      aria-labelledby=${`tab-${pane.id}`}
      ?hidden=${!isActive}
    >
      ${render ? html`<slot name=${pane.id}></slot>` : nothing}
    </div>`;
  }

  private renderZones(group: DockNode, id: string): TemplateResult {
    return html`<div class="zones" aria-hidden="true">
      ${ZONES.map((zone) => this.renderZone(group, id, zone))}
    </div>`;
  }

  private renderZone(
    group: DockNode,
    id: string,
    zone: DockZone,
  ): TemplateResult {
    const host = getDockManagerHost(this);
    return html`<div
      class="zone"
      part="zone"
      data-zone=${zone}
      ?data-hot=${this.hotZone === `${id}:${zone}`}
      @dragenter=${() => {
        this.hotZone = `${id}:${zone}`;
      }}
      @dragover=${(e: DragEvent) => {
        e.preventDefault();
        if (this.hotZone !== `${id}:${zone}`) this.hotZone = `${id}:${zone}`;
      }}
      @drop=${(e: DragEvent) => host.onZoneDrop(e, group, zone)}
    ></div>`;
  }

  private renderNode(node: DockNode): TemplateResult {
    return node.type === 'split'
      ? this.renderSplit(node)
      : this.renderGroup(node);
  }

  private renderSplit(node: DockNode): TemplateResult {
    const host = getDockManagerHost(this);
    const kids = node.children ?? [];
    const sizes = (node['sizes'] as number[] | undefined) ?? [];
    const orientation = str(node['orientation'], 'horizontal');
    const parts: unknown[] = [];
    kids.forEach((child, i) => {
      parts.push(
        html`<div
          class="cell"
          style=${styleMap({ flex: `${sizes[i] ?? 1} 1 0%` })}
        >
          ${this.renderNode(child)}
        </div>`,
      );
      if (i < kids.length - 1)
        parts.push(
          html`<div
            class="sash"
            part="divider"
            role="separator"
            tabindex="0"
            aria-label=${this.text('dockManagerDivider')}
            aria-orientation=${orientation === 'vertical' ? 'horizontal' : 'vertical'}
            aria-valuenow=${Math.round((sizes[i] ?? 0) * 100)}
            aria-valuemin="0"
            aria-valuemax="100"
            @keydown=${(e: KeyboardEvent) => host.onSashKey(e, node, i)}
            @pointerdown=${(e: PointerEvent) => host.onSashPointer(e, node, i)}
          ></div>`,
        );
    });
    return html`<div class="split" data-orientation=${orientation}>
      ${parts}
    </div>`;
  }
}
