import { asSplitter } from './splitter-host.js';
import type * as Dnd from './features/dnd.js';
import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { Info } from './splitter-types.js';
import type { SplitterHost } from './splitter-host.js';
import type { WarSplitter } from './war-splitter.js';

/** Executes basis for WarSplitter. */
export function basis(host: SplitterHost, size: number): string {
  const axis =
    host.currentOrientation === 'vertical'
      ? host.extent.height
      : host.extent.width;
  if (axis) return `${size}px`;
  const total = host.total;
  return total ? `${Math.round((size / total) * 10000) / 100}%` : '0px';
}

/** Renders tab strip for stacked panes or the single pane title heading. */
function renderPaneTitleArea(host: SplitterHost, item: Info) {
  return html`
            ${
              host.stackOf(item.key).length > 1
                ? html`<span role="tablist" part="tabs"
                    >${host.stackOf(item.key).map(
                      (key) =>
                        html`<button
                          type="button"
                          role="tab"
                          aria-selected=${key === item.key ? 'true' : 'false'}
                          @click=${() => host.activateTab(key)}
                        >
                          ${host.paneName(key)}
                        </button>`,
                    )}</span
                  >`
                : html`<strong
                    >${host.isolate(item.data.title ?? '')}</strong
                  >`
            }
  `;
}

/** Renders maximize/restore and close buttons on a closable pane header. */
function renderPaneClosableButtons(host: SplitterHost, item: Info, name: string) {
  return html`
            ${
              item.data.closable
                ? html`<button
                      type="button"
                      aria-label=${host.text(
                        host.maximized === item.key
                          ? 'splitterRestore'
                          : 'splitterMaximize',
                        { name },
                      )}
                      @click=${() =>
                        host.maximized === item.key
                          ? host.unmaximize()
                          : host.maximize(item.key)}
                    >
                      ${host.maximized === item.key ? '❐' : '□'}</button
                    ><button
                      type="button"
                      aria-label=${host.text('splitterClose', { name })}
                      @click=${() => host.close(item.key)}
                    >
                      ×
                    </button>`
                : nothing
            }
  `;
}

/** Renders float, reorder, maximize/restore, and close buttons in a pane header. */
function renderPaneHeaderActions(host: SplitterHost, item: Info, name: string) {
  return html`
            ${
              host.floatable
                ? html`<button
                    type="button"
                    aria-label=${host.text('splitterFloat', { name })}
                    @click=${() => host.float(item.key)}
                  >
                    ⇱
                  </button>`
                : nothing
            }
            ${
              host.rearrange
                ? html`<button
                      type="button"
                      aria-label=${host.text('splitterMoveBack', { name })}
                      @click=${() => host.stepPane(item.key, -1)}
                    >
                      ‹</button
                    ><button
                      type="button"
                      aria-label=${host.text('splitterMoveOn', { name })}
                      @click=${() => host.stepPane(item.key, 1)}
                    >
                      ›
                    </button>`
                : nothing
            }
            ${renderPaneClosableButtons(host, item, name)}
  `;
}

/** Renders the draggable pane header bar containing tabs/title and action buttons. */
function renderPaneHeader(host: SplitterHost, item: Info, name: string) {
  return html`<div
    class="head"
    part="header"
    draggable=${host.rearrange || host.dockable ? 'true' : 'false'}
    @dragstart=${() => (host.dragged = host.order.indexOf(item.key))}
  >
    ${renderPaneTitleArea(host, item)}
    ${renderPaneHeaderActions(host, item, name)}
  </div>`;
}

/** Executes pane for WarSplitter. */
export function pane(host: SplitterHost, item: Info, index: number, drawer = false): TemplateResult {
  const size = host.pixels[index] ?? 0;
  const collapsed = host.collapsed.has(item.key) || host.auto.has(item.key);
  const name = host.paneName(item.key);
  const header =
    item.data.title !== undefined &&
    (host.rearrange ||
      host.dockable ||
      host.floatable ||
      item.data.closable ||
      item.data.title !== '');
  const colour = host.palette
    ? host.swatches(host.items.length)[item.key]
    : undefined;
  const dnd = host.feature<typeof Dnd>('dnd')?.handlers(asSplitter(host), item.key);
  return html`<div
    class="pane"
    part="pane"
    role="group"
    aria-label=${name}
    data-key=${item.key}
    ?data-collapsed=${collapsed && !drawer}
    ?data-drawer=${drawer}
    ?data-open=${drawer && host.drawerOpen}
    style=${styleMap({
      flexBasis: drawer ? 'auto' : host.basis(size),
      '--_pane-colour': colour ?? '',
    })}
    @keydown=${(event: KeyboardEvent) => {
      if (drawer && event.key === 'Escape') host.toggleDrawer(false);
    }}
    data-zone=${host.zone?.key === item.key ? host.zone.zone : nothing}
    @dragover=${dnd?.dragover}
    @dragleave=${dnd?.dragleave}
    @drop=${dnd?.drop}
  >
    ${header ? renderPaneHeader(host, item, name) : nothing}
    <div class="body" part="body" tabindex="-1">
      ${
        item.element
          ? html`<slot name="pane-${item.key}"></slot>`
          : host.isolate(item.data.text ?? '')
      }
    </div>
  </div>`;
}
