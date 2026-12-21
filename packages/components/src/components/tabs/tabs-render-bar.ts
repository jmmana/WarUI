import { html, nothing } from 'lit';
import type { Tab } from './tabs-types.js';
import type { TabsHost } from './tabs-host.js';

/** Renders the tab, preceded by its group header button when it starts a group. */
function renderTabEntry(
  host: TabsHost,
  tabs: Tab[],
  tab: Tab,
  index: number,
  total: number,
  current: string,
) {
            const group = host.groups.find((g) => g.id === tab.group);
            const starts = group && tabs[index - 1]?.group !== group.id;
            return html`${
              starts
                ? html`<button
                    type="button"
                    class="group"
                    data-group=${group.id}
                    aria-expanded=${!group.collapsed}
                    @click=${() => {
                      host.groups = host.groups.map((g) =>
                        g.id === group.id
                          ? { ...g, collapsed: !g.collapsed }
                          : g,
                      );
                    }}
                  >
                    ${group.label}
                  </button>`
                : nothing
            }${host.renderTab(tab, index, total, current)}`;
}

/** Renders the compact select form of the tab list. */
function renderSelectList(host: TabsHost, tabs: Tab[], current: string) {
  return html`<select
          aria-label=${host.label || host.text('tabsMore')}
          @change=${(event: Event) =>
            host.choose((event.target as HTMLSelectElement).value, 'pointer')}
        >
          ${tabs.map(
            (tab) =>
              html`<option
                value=${tab.value}
                ?selected=${tab.value === current}
                ?disabled=${tab.disabled}
              >
                ${tab.label}
              </option>`,
          )}
        </select>`;
}

/** Renders the tab list: a select in select layout, otherwise the tablist with its indicator. */
export function renderTabList(host: TabsHost, tabs: Tab[], current: string, total: number) {
  if (host.layout === 'select') return renderSelectList(host, tabs, current);
  return html`<div
          class="list"
          part="tablist"
          role="tablist"
          aria-label=${host.label || nothing}
          aria-describedby=${host.description ? 'description' : nothing}
          aria-orientation=${host.vertical ? 'vertical' : 'horizontal'}
          @keydown=${host.onKeyDown}
          @focusout=${host.onFocusOut}
          @wheel=${(event: WheelEvent) => {
            const node = event.currentTarget as HTMLElement;
            if (host.vertical || node.scrollWidth <= node.clientWidth) return;
            event.preventDefault();
            node.scrollLeft += event.deltaY || event.deltaX;
          }}
        >
          ${tabs.map((tab, index) => renderTabEntry(host, tabs, tab, index, total, current))}
                    ${
            host.indicator === 'slide'
              ? html`<span class="indicator" part="indicator"></span>`
              : nothing
          }
        </div>`;
}

/** Renders the overflow menu button, or the hidden-count note when overflow is not a menu. */
function renderOverflow(host: TabsHost, hidden: Tab[]) {
  return hidden.length && host.overflow === 'menu'
        ? html`<span class="anchor"
            ><button
              type="button"
              class="tool more"
              aria-haspopup="menu"
              aria-expanded=${host.menu?.type === 'more'}
              @click=${() =>
                (host.menu = host.menu ? null : { type: 'more', value: '' })}
            >
              ${host.text('tabsMore')}</button
            >${
              host.menu?.type === 'more' ? host.renderMenu(hidden) : nothing
            }</span
          >`
        : hidden.length
          ? html`<small
              >${host.text('tabsHidden', { count: hidden.length })}</small
            >`
          : nothing;
}

/** Renders the bar: scroll buttons, tab list, overflow, actions, add button and extra slot. */
export function renderBar(host: TabsHost, list: unknown, hidden: Tab[], current: string) {
  return html`<div class="bar" part="bar">
    ${
      host.scrollButtons
        ? host.tool(host.text('tabsScrollBack'), '‹', () =>
            host.scrollList(-1),
          )
        : nothing
    }${list}${
      host.scrollButtons
        ? host.tool(host.text('tabsScrollForward'), '›', () =>
            host.scrollList(1),
          )
        : nothing
    }
    ${renderOverflow(host, hidden)}
    ${
      host.contextMenu
        ? host.tool(host.text('tabsActions'), '⋮', () =>
            host.openMenu(current),
          )
        : nothing
    }
    ${
      host.addable || host.workspace
        ? host.tool(host.text('tabsAdd'), '+', () => host.addTab())
        : nothing
    }
    <slot name="extra"></slot>
  </div>`;
}

/** Renders the previous, next and step-position controls. */
export function renderStepper(host: TabsHost, position: number, total: number) {
  return host.controls || host.mode === 'steps'
      ? html`<div class="controls">
          <button type="button" @click=${() => host.previous()}>
            ${host.text('tabsPrevious')}
          </button>
          <span role="status"
            >${host.text('tabsStep', { position, total })}</span
          >
          <button type="button" @click=${() => host.next()}>
            ${host.text('tabsNext')}
          </button>
        </div>`
      : nothing;
}

/** Renders the description, notice, text alternative and debug state under the panels. */
export function renderFooter(host: TabsHost) {
  return html`${
    host.description
      ? html`<span class="sr" id="description">${host.description}</span>`
      : nothing
  }
  ${
    host.notice
      ? html`<p class="notice" role="alert">${host.notice}</p>`
      : nothing
  }
  ${
    host.textAlternative === 'off'
      ? nothing
      : html`<p
          class=${host.textAlternative === 'hidden' ? 'sr' : 'alternative'}
        >
          ${host.describe()}
        </p>`
  }
  ${
    host.debug
      ? html`<pre class="debug">${JSON.stringify(host.getState())}</pre>`
      : nothing
  }`;
}
