import type {
  DockPane,
  DockNode,
} from '@warlockcode/warui-core/dock/document-area';
import { nothing, html, type TemplateResult } from 'lit';
import { getDockManagerHost } from './dock-manager-host.js';
import { WarDockManagerBaseInteraction } from './dock-manager-base-interaction.js';

/** Template rendering of tabs, groups and nodes of the dock manager. */
export abstract class WarDockManagerBaseTabRender extends WarDockManagerBaseInteraction {
  // ------------------------------------------------------------ rendering

  private renderIcon(pane: DockPane): unknown {
    const icon = pane['icon'];
    if (!this.tabIcons || typeof icon !== 'string' || !icon) return nothing;
    const isImage = /^(https?:|data:image\/|\/|\.\/)/.test(icon);
    return isImage
      ? html`<img
          class="icon"
          part="icon"
          src=${icon}
          alt=""
          aria-hidden="true"
        />`
      : html`<span class="icon" part="icon" aria-hidden="true">${icon}</span>`;
  }
  private renderTab(
    group: DockNode,
    pane: DockPane,
    index: number,
  ): TemplateResult {
    const host = getDockManagerHost(this);
    const active = group.activePaneId === pane.id;
    const closable = this.closeButtons && pane['closable'] !== false;
    const marked = host.dropMark?.paneId === pane.id ? host.dropMark.side : '';
    const custom = this.tabTemplate?.(pane, {
      groupId: group.id ?? '',
      active,
      index,
    });
    const name = String(pane.title ?? pane.id);
    return html`<div
      class="tab"
      part="tab"
      role="presentation"
      ?data-active=${active}
      ?data-dragging=${host.drag?.paneId === pane.id}
      data-drop=${marked || nothing}
      draggable=${this.reorderable ? 'true' : 'false'}
      @dragstart=${(e: DragEvent) => host.onDragStart(e, group, pane)}
      @dragend=${() => host.onDragEnd()}
      @dragover=${(e: DragEvent) => host.onTabDragOver(e, group, pane)}
      @drop=${(e: DragEvent) => host.onTabDrop(e, group, pane)}
      @auxclick=${(e: MouseEvent) => host.onTabAux(e, pane)}
      @mousedown=${(e: MouseEvent) => {
        if (e.button === 1 && this.middleClickClose) e.preventDefault();
      }}
    >
      <button
        type="button"
        class="tab-main"
        role="tab"
        data-tab=${pane.id}
        id=${`tab-${pane.id}`}
        aria-selected=${active ? 'true' : 'false'}
        aria-controls=${`panel-${pane.id}`}
        tabindex=${active ? '0' : '-1'}
        @click=${() => this.activatePane(pane.id)}
        @keydown=${(e: KeyboardEvent) => host.onTabKey(e, group, pane)}
      >
        ${custom !== undefined && custom !== null ? custom : this.renderTabLabel(pane, name)}
      </button>
      ${this.renderTabClose(pane, name, closable)}
    </div>`;
  }

  private renderTabLabel(pane: DockPane, name: string): TemplateResult {
    const badge = pane['badge'] as { value: number | string } | undefined;
    return html`${this.renderIcon(pane)}<span class="title" part="title"
        >${this.isolate(name)}</span
      >${
        badge
          ? html`<span class="badge" part="badge">${badge.value}</span>`
          : nothing
      }${
        pane['dirty'] === true
          ? html`<span class="dirty" role="img" aria-label="•"></span>`
          : nothing
      }`;
  }

  private renderTabClose(
    pane: DockPane,
    name: string,
    closable: boolean,
  ): unknown {
    if (!closable) return nothing;
    return html`<button
      type="button"
      class="tab-close"
      part="close"
      tabindex="-1"
      aria-label=${this.text('dockManagerClose', { name })}
      @click=${() => this.closePane(pane.id)}
    >
      ×
    </button>`;
  }
}
