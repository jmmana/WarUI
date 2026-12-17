import { paletteTokens } from '@warlockcode/warui-themes';
import { html, nothing } from 'lit';
import { onServer } from '../../base/server-dialog.js';
import type { TabsHost } from './tabs-host.js';
import type { WarTabs } from './war-tabs.js';

/** Executes render for WarTabs. */
export function render(host: TabsHost) {
  const current = host.current();
  const { tabs, hidden } = host.visible(current);
  if (host.loading)
    return html`<p role="status">${host.text('tabsLoading')}</p>`;
  if (!tabs.length)
    return html`<p role="status">${host.text('tabsNoTabs')}</p>
      ${
        host.addable
          ? host.tool(host.text('tabsAdd'), '+', () => host.addTab())
          : nothing
      }`;
  const total = tabs.length + hidden.length;
  const position = host.tabs().findIndex((tab) => tab.value === current) + 1;
  const colors = host.groups.length
    ? Object.values(paletteTokens(host.palette, 8))
    : [];
  const list =
    host.layout === 'select'
      ? html`<select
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
        </select>`
      : html`<div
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
          ${tabs.map((tab, index) => {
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
          })}
          ${
            host.indicator === 'slide'
              ? html`<span class="indicator" part="indicator"></span>`
              : nothing
          }
        </div>`;
  const bar = html`<div class="bar" part="bar">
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
    ${
      hidden.length && host.overflow === 'menu'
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
          : nothing
    }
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
  const stepper =
    host.controls || host.mode === 'steps'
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
  if (!onServer())
    queueMicrotask(() => {
      host.paint(colors);
      host.placeMenu();
    });
  return html`${
    host.layout === 'accordion'
      ? html`<div class="panels">${host.renderAccordion(tabs, current)}</div>`
      : html`${bar}
          <div class="panels">
            ${tabs.map((tab, index) => host.renderPanel(tab, index, current))}
            ${stepper}
          </div>`
  }
  ${host.menu?.type === 'actions' ? host.renderMenu(hidden) : nothing}
  ${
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
