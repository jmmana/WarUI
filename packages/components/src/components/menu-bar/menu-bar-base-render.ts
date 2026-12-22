import type * as Menus from './features/menus.js';
import { html, nothing } from 'lit';
import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseMenus } from './menu-bar-base-menus.js';

/** The main template of the menu bar; the items render in the menus feature. */
export abstract class MenuBarBaseRender extends MenuBarBaseMenus {
  /** Renders the menu bar with its shown and overflow items. @exception default-path */
  override render(): unknown {
    const host = getMenuBarHost(this);
    const all = host.permitted();
    let content: unknown;
    if (host.error) content = html`<span role="alert">${host.error}</span>`;
    else if (host.loading) content = html`<span role="status">…</span>`;
    else if (!all.length)
      content = html`<span part="description">
        <slot name="empty">${host.text('menuBarEmpty')}</slot>
      </span>`;
    else content = this.renderFeature('menus', all);
    return html`<div part="bar" data-testid=${host.testId || nothing}>
      <slot name="start"></slot>
      <div
        part="menus"
        role="menubar"
        aria-label=${host.label || host.text('menuBarLabel')}
        aria-orientation=${host.orientation}
        @keydown=${(event: KeyboardEvent) =>
          this.feature<typeof Menus>('menus')?.onKey(host, event)}
      >
        ${content}
      </div>
      <slot name="end"></slot>
    </div>`;
  }
}
