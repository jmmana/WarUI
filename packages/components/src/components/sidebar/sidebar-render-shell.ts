import { html, nothing } from 'lit';
import type { SidebarHost } from './sidebar-host.js';
import type { WarSidebar } from './war-sidebar.js';

/** Executes render for WarSidebar. */
export function render(host: SidebarHost) {
  const sections = host.sections();
  host.visibleRows = host.rows(sections);
  const floating = host.floating;
  const rail = host.rail;
  const bottom = host.ui.narrow && host.mobileMode === 'bottom';
  const toggle = host.text(
    host.collapsed ? 'sidebarExpand' : 'sidebarCollapse',
  );
  const width =
    host.width && !rail ? `--war-sidebar-width:${host.width}px;` : '';
  return html`
    ${
      floating && host.open
        ? html`<div
            class="backdrop"
            part="backdrop"
            aria-hidden="true"
            @click=${() => host.close()}
          ></div>`
        : nothing
    }
    ${
      (host.closed && !floating) ||
      (host.overlay && host.closable && !host.open)
        ? html`<button
            class="tool reopen"
            type="button"
            aria-label=${host.text('sidebarOpen')}
            @click=${() => host.toggle()}
          >
            <span aria-hidden="true">☰</span>
          </button>`
        : nothing
    }
    <nav
      part="panel"
      aria-label=${host.label || host.text('sidebarLabel')}
      aria-busy=${host.loading ? 'true' : nothing}
      style=${`${width}--_duration:${host.duration}ms`}
      ?data-collapsed=${rail}
      ?data-peek=${host.ui.peek && !floating}
      ?data-overlay=${floating}
      ?data-open=${host.open}
      ?data-closed=${host.closed && !floating}
      ?data-tips-off=${host.ui.tipsOff}
      @keydown=${(event: KeyboardEvent) => host.handleKey(event)}
      @pointerenter=${() => host.hover(true)}
      @pointerleave=${() => {
        host.put('tipsOff', false);
        host.hover(false);
      }}
      @focusin=${() => host.hover(true)}
      @focusout=${() => host.hover(false)}
    >
      <slot name="header"></slot>
      ${
        host.workspaces || host.searchable || host.tagFilter
          ? host.renderTools()
          : nothing
      }
      ${
        host.quickActions ||
        host.notifications ||
        host.helpHref ||
        host.customizable ||
        host.pinnable ||
        host.closable
          ? host.renderBar()
          : nothing
      }
      ${host.renderNotifications()}${host.renderHint()}
      <div class="list" @scroll=${(event: Event) => host.onScroll(event)}>
        ${host.renderBody(sections)}
      </div>
      ${
        host.promoDismissible && host.saved.promoDismissed
          ? nothing
          : html`<div class="extra">
              <slot name="promo"></slot>${
                host.promoDismissible &&
                host.querySelector(':scope > [slot="promo"]')
                  ? host.button(host.text('sidebarDismiss'), '✕', () =>
                      host.save({ promoDismissed: true }),
                    )
                  : nothing
              }
            </div>`
      }
      <slot name="footer"></slot>
      ${
        host.collapsible && !floating
          ? html`<button
              class="item toggle"
              part="toggle"
              type="button"
              aria-label=${toggle}
              aria-expanded=${host.collapsed ? 'false' : 'true'}
              aria-keyshortcuts=${
                host.shortcut.replace(/mod/i, 'Control') || nothing
              }
              title=${host.shortcut ? `${toggle} (${host.shortcut})` : toggle}
              @click=${() => host.toggle()}
            >
              <span aria-hidden="true"
                >${
                  host.collapsed !==
                  ((host.side === 'end') !==
                    (host.localize.direction === 'rtl'))
                    ? '»'
                    : '«'
                }</span
              >
            </button>`
          : nothing
      }
      ${
        host.resizable && !floating
          ? html`<div
              class="handle"
              role="separator"
              tabindex="0"
              aria-orientation="vertical"
              aria-label=${host.text('sidebarResize')}
              aria-valuenow=${host.width || 256}
              aria-valuemin=${host.minWidth}
              aria-valuemax=${host.maxWidth}
              @pointerdown=${(event: PointerEvent) => host.startResize(event)}
              @dblclick=${() => {
                host.width = 0;
                host.save({ width: 0 });
              }}
              @keydown=${(event: KeyboardEvent) => host.resizeKey(event)}
            ></div>`
          : nothing
      }
    </nav>
    ${
      bottom
        ? html`<div class="bottom">
            ${host.tree
              .filter((item) => !item.type)
              .slice(0, 4)
              .map((item) =>
                host.renderLink({
                  item,
                  depth: 1,
                  section: 'bottom',
                  position: 0,
                  size: 0,
                }),
              )}
            <button
              class="item"
              type="button"
              aria-expanded=${String(host.open)}
              @click=${() => host.toggle()}
            >
              <span aria-hidden="true">☰</span>${host.text('sidebarMore')}
            </button>
          </div>`
        : nothing
    }
    <div class="sr" aria-live=${host.announce} role="status">
      ${host.ui.announcement}
    </div>
    ${
      host.textAlternative
        ? html`<p class="sr alternative">${host.describe()}</p>`
        : nothing
    }
  `;
}
