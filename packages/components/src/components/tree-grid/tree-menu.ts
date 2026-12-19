/**
 * Context menu of war-tree-grid (A13-F11). Built-in items are referenced by
 * string id, custom items are resolved per node and cell, and the menu opens
 * from right-click, Shift+F10, the ContextMenu key or a touch long-press.
 */
import { type PropertyDeclarations, type TemplateResult, nothing, html } from 'lit';
import type { ContextMenuItem } from './tree-menu-types.js';
import { TreeMenuKeys } from './tree-menu-keys.js';

export class TreeMenu extends TreeMenuKeys {
  static properties: PropertyDeclarations = {
    contextMenu: { attribute: 'context-menu' },
    getContextMenuItems: { attribute: false },
    onContextMenuOpen: { attribute: false },
    suppressBrowserContextMenu: {
      attribute: 'suppress-browser-context-menu',
      type: Boolean,
    },
    getColumnMenuItems: { attribute: false },
    onColumnMenuOpen: { attribute: false },
  };

  sync(): void {
    if (this.open && !this.stillExists()) this.close(false);
  }

  afterUpdate(): void {
    const o = this.open;
    if (o && !this.stillExists()) {
      this.close(false);
      return;
    }
    const el = this.element();
    if (!o || !el) return;
    if (this.needsPlace) {
      this.needsPlace = false;
      const vw = window.innerWidth || 1024;
      const vh = window.innerHeight || 768;
      const r = el.getBoundingClientRect();
      let x = o.x;
      let y = o.y;
      if (r.width && x + r.width > vw) x = Math.max(0, x - r.width);
      if (r.height && y + r.height > vh) y = Math.max(0, y - r.height);
      el.style.setProperty('inset-inline-start', `${x}px`);
      el.style.setProperty('inset-block-start', `${y}px`);
    }
    if (this.needsFocus) {
      this.needsFocus = false;
      this.activeEl()?.focus();
    }
  }

  renderButton(
    columnId: string,
    label: string,
  ): TemplateResult | typeof nothing {
    if (!this.columnMenuEnabled || this.columnSuppressed(columnId))
      return nothing;
    const open = this.open?.column && this.open.columnId === columnId;
    return html`<button
      type="button"
      class="menu-btn col-menu-btn"
      data-col-menu=${columnId}
      aria-haspopup="menu"
      aria-expanded=${String(!!open)}
      aria-label=${this.msg('columnMenu.label', '{label} column options').replace('{label}', label)}
      @click=${(e: Event) => {
        e.stopPropagation();
        if (open) this.close();
        else
          void this.showColumn(
            columnId,
            undefined,
            e.currentTarget as HTMLElement,
          );
      }}
    >
      ⋮
    </button>`;
  }

  // -------------------------------------------------------------- render

  private renderList(
    items: readonly ContextMenuItem[],
    path: number[],
  ): TemplateResult {
    const o = this.open!;
    const depth = path.length;
    return html`${items.map((it, i) => {
      if (it.separator)
        return html`<div role="separator" class="ctx-sep"></div>`;
      const here = [...path, i];
      const inPath =
        here.every((v, d) => o.active[d] === v) &&
        o.active.length >= here.length;
      const isActive = inPath && o.active.length === here.length;
      return html`<div
          role="menuitem"
          class="ctx-item"
          data-id=${it.id}
          tabindex=${isActive ? '0' : '-1'}
          aria-disabled=${it.disabled ? 'true' : nothing}
          aria-keyshortcuts=${(it as { aria?: string }).aria ?? nothing}
          aria-haspopup=${it.subMenu?.length ? 'menu' : nothing}
          aria-expanded=${it.subMenu?.length ? String(inPath && o.active.length > here.length) : nothing}
          @click=${(e: Event) => {
            e.stopPropagation();
            void this.activate(it);
          }}
          @pointerenter=${() => {
            if (!it.disabled) o.active = here;
          }}
        >
          ${it.icon ? html`<span class="ctx-icon" aria-hidden="true">${it.icon}</span>` : nothing}
          <span class="ctx-label">${it.label ?? it.id}</span>
          ${it.shortcut ? html`<span class="ctx-shortcut">${it.shortcut}</span>` : nothing}
        </div>
        ${
          it.subMenu?.length && inPath && o.active.length > here.length
            ? html`<div
                role="menu"
                class="ctx-sub"
                aria-label=${it.label ?? it.id}
              >
                ${this.renderList(it.subMenu as ContextMenuItem[], here)}
              </div>`
            : nothing
        }`;
    })}${depth ? nothing : nothing}`;
  }

  render(): TemplateResult | typeof nothing {
    const o = this.open;
    if (!o) return nothing;
    return html`<div
      class="ctx-menu"
      role="menu"
      aria-label=${this.msg('menu.label', 'Context menu')}
      aria-busy=${o.loading ? 'true' : nothing}
      @keydown=${this.onMenuKey}
      @focusout=${() => {
        setTimeout(() => {
          if (!this.open || !this.grid.isConnected) return;
          const now = (this.grid.renderRoot as ShadowRoot)
            .activeElement as HTMLElement | null;
          if (now && !this.element()?.contains(now) && now.tagName !== 'BODY')
            this.close(false);
        }, 0);
      }}
    >
      ${
        o.loading
          ? html`<div
              role="menuitem"
              aria-disabled="true"
              class="ctx-item ctx-loading"
              tabindex="0"
            >
              ${this.config?.loadingText ?? 'Loading…'}
            </div>`
          : o.error
            ? html`<div
                role="menuitem"
                aria-disabled="true"
                class="ctx-item ctx-error"
                tabindex="0"
              >
                ${o.error}
              </div>`
            : this.renderList(o.items, [])
      }
    </div>`;
  }
}

export type { ContextMenuItem, ContextMenuContext, ContextMenuConfig, ColumnMenuContext, ColumnMenuConfig, TreeMenuProps } from './tree-menu-types.js';

export { TREE_MENU_BUILTINS, TREE_COLUMN_MENU_BUILTINS } from './tree-menu-types.js';
