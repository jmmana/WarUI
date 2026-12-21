import type { WarMenuBarItem } from './menu-bar-types.js';
import { pseudo } from '../popover/popover-format.js';
import { html, nothing } from 'lit';
import { ref } from 'lit/directives/ref.js';
import {
  handleMenuAfterClose,
  handleMenuOpenChange,
  handleMenuPointerEnter,
  handleMenuPointerLeave,
  resolveMenuOptions,
} from './menu-bar-menu-events.js';
import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseKeys } from './menu-bar-base-keys.js';

/** Values every top-level item template shares. */
interface ItemView {
  tab: string;
  disabled: boolean | undefined;
  current: 'page' | typeof nothing;
  onFocus: () => string;
}

/** Item templates and the main template of the menu bar. */
export abstract class MenuBarBaseRender extends MenuBarBaseKeys {
  private caption(item: WarMenuBarItem): unknown {
    const host = getMenuBarHost(this);
    if (host.itemTemplate) return host.itemTemplate(item);
    const label = host.pseudoLocale ? pseudo(item.label) : item.label;
    const key = item.accessKey?.toLowerCase();
    const at =
      host.showAccessKeys && key ? label.toLowerCase().indexOf(key) : -1;
    return html`${
        item.icon ? html`<span aria-hidden="true">${item.icon}</span>` : nothing
      }
      <bdi
        >${
          at < 0
            ? label
            : html`${label.slice(0, at)}<u>${label[at]}</u>${label.slice(
                at + 1,
              )}`
        }</bdi
      >
      ${
        item.description
          ? html`<span part="description">${item.description}</span>`
          : nothing
      }
      ${item.badge ? html`<span part="badge">${item.badge}</span>` : nothing}`;
  }


  private entry(
    item: WarMenuBarItem,
    first: string,
    children: readonly WarMenuBarItem[] | undefined = item.children,
    overrides: Record<string, unknown> = {},
  ): unknown {
    const host = getMenuBarHost(this);
    if (item.type === 'separator') return html`<span role="separator"></span>`;
    if (item.type === 'label')
      return html`<span part="description" role="presentation"
        >${item.label}</span
      >`;
    const view: ItemView = {
      tab: (host.focused || first) === item.id ? '0' : '-1',
      disabled: item.disabled || host.disabled,
      current: host.isCurrent(item) ? 'page' : nothing,
      onFocus: () => (host.focused = item.id),
    };
    if (!children) return this.renderLinkItem(item, view);
    if (host.lazyMenus && !host.armed.includes(item.id))
      return this.renderLazyItem(item, view);
    return this.renderMenuItem(item, children, overrides, view);
  }

  /** Renders a top-level item without a menu: a link or a button. */
  private renderLinkItem(item: WarMenuBarItem, view: ItemView): unknown {
    const host = getMenuBarHost(this);
    const { tab, disabled, current, onFocus } = view;
    const click = (event: Event) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      if (item.href && !host.fire('navigate', { href: item.href }, true))
        event.preventDefault();
      this.execute(item.id);
    };
    return item.href
      ? html`<a
          part="item"
          role="menuitem"
          data-top=${item.id}
          data-label=${item.label}
          tabindex=${tab}
          href=${item.href}
          target=${item.target ?? nothing}
          aria-current=${current}
          aria-disabled=${disabled ? 'true' : nothing}
          title=${item.tooltip ?? nothing}
          @focus=${onFocus}
          @click=${click}
          >${this.caption(item)}</a
        >`
      : html`<button
          type="button"
          part="item"
          role="menuitem"
          data-top=${item.id}
          data-label=${item.label}
          tabindex=${tab}
          aria-disabled=${disabled ? 'true' : nothing}
          title=${(disabled ? item.disabledReason : item.tooltip) ?? nothing}
          @focus=${onFocus}
          @click=${click}
        >
          ${this.caption(item)}
        </button>`;
  }

  /** Renders a top-level item whose menu is armed on first use. */
  private renderLazyItem(item: WarMenuBarItem, view: ItemView): unknown {
    const host = getMenuBarHost(this);
    const { tab, disabled, current, onFocus } = view;
    const arm = (open: boolean) => () =>
      void this.arm(item.id, open).then(() => {
        if (open)
          host.triggers()
            .find((t) => t.dataset.top === item.id)
            ?.focus();
      });
    return html`<button
      type="button"
      part="item"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded="false"
      data-top=${item.id}
      data-label=${item.label}
      data-lazy
      tabindex=${tab}
      ?disabled=${disabled}
      aria-current=${current}
      title=${item.tooltip ?? nothing}
      @focus=${onFocus}
      @pointerenter=${() => void this.arm(item.id)}
      @click=${arm(true)}
      @keydown=${(event: KeyboardEvent) => {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
          event.preventDefault();
          event.stopPropagation();
          arm(true)();
        }
      }}
    >
      ${this.caption(item)}
    </button>`;
  }

  /** Renders a top-level item with its `war-context-menu`. */
  private renderMenuItem(
    item: WarMenuBarItem,
    children: readonly WarMenuBarItem[],
    overrides: Record<string, unknown>,
    view: ItemView,
  ): unknown {
    const host = getMenuBarHost(this);
    const { tab, disabled, current, onFocus } = view;
    const options = resolveMenuOptions(host, item, overrides);
    return html`<war-context-menu
      ${ref((element) => element && Object.assign(element, options))}
      data-menu=${item.id}
      .items=${children}
      .label=${item.label}
      .lang=${host.localize.locale}
      .dir=${this.direction}
      @war-before-open=${(event: Event) => {
        if (!host.fire('before-menu-open', { id: item.id }, true))
          event.preventDefault();
      }}
      @war-open-change=${(event: CustomEvent<{ open: boolean }>) =>
        handleMenuOpenChange(host, item, event)}
      @war-after-close=${(event: CustomEvent<{ reason: string }>) =>
        handleMenuAfterClose(host, event)}
      @war-select=${(event: CustomEvent<{ item: WarMenuBarItem }>) =>
        host.completed(event.detail.item)}
      @pointerenter=${(event: PointerEvent) =>
        handleMenuPointerEnter(host, item, event)}
      @pointerleave=${() => handleMenuPointerLeave(host, item)}
    >
      <button
        slot="trigger"
        type="button"
        part="item"
        role="menuitem"
        data-top=${item.id}
        data-label=${item.label}
        tabindex=${tab}
        ?disabled=${disabled}
        aria-current=${current}
        title=${item.tooltip ?? nothing}
        @focus=${onFocus}
      >
        ${this.caption(item)}
      </button>
    </war-context-menu>`;
  }

  /** Renders the menu bar with its shown and overflow items. @exception default-path */
  override render(): unknown {
    const host = getMenuBarHost(this);
    const { shown, rest } = host.split();
    const all = host.permitted();
    let content: unknown;
    if (host.error) content = html`<span role="alert">${host.error}</span>`;
    else if (host.loading) content = html`<span role="status">…</span>`;
    else if (!all.length)
      content = html`<span part="description">
        <slot name="empty">${host.text('menuBarEmpty')}</slot>
      </span>`;
    else if (host.narrow)
      content = this.entry(
        { id: '__menu', label: host.text('menuBarMenu'), icon: '☰' },
        '__menu',
        all,
        { layout: host.collapseLayout },
      );
    else {
      const first = shown[0]?.id ?? '__more';
      content = html`${shown.map((item) => this.entry(item, first))}
      ${
        rest.length
          ? this.entry(
              { id: '__more', label: host.text('menuBarMore') },
              first,
              rest,
            )
          : nothing
      }`;
    }
    return html`<div part="bar" data-testid=${host.testId || nothing}>
      <slot name="start"></slot>
      <div
        part="menus"
        role="menubar"
        aria-label=${host.label || host.text('menuBarLabel')}
        aria-orientation=${host.orientation}
        @keydown=${host.onKey}
      >
        ${content}
      </div>
      <slot name="end"></slot>
    </div>`;
  }
}
