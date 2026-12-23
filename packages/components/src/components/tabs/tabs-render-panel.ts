import { html, nothing } from 'lit';
import type { Tab } from './tabs-types.js';
import type { TabsHost } from './tabs-host.js';

/** The localised empty text and its action, for hosts that set `empty-state`. */
function renderEmptyState(host: TabsHost, tab: Tab) {
  return html`<p>${host.text('tabsEmpty')}</p>
    <button
      type="button"
      @click=${() => host.fire('empty-action', { value: tab.value })}
    >
      ${host.text('tabsEmptyAction')}
    </button>`;
}

/** Chooses the panel content: detached notice, loading, error, empty state, the slot, or nothing. */
function renderPanelBody(
  host: TabsHost,
  tab: Tab,
  selected: boolean,
  empty: boolean,
  render: boolean,
): unknown {
  let body: unknown;
  if (host.detached.includes(tab.value))
    body = html`<p>${host.text('tabsDetached')}</p>
      <button type="button" @click=${() => host.attach(tab.value)}>
        ${host.text('tabsAttach')}
      </button>`;
  else if (tab.loading)
    body = html`<p role="status">${host.text('tabsLoading')}</p>`;
  else if (tab.error)
    body = html`<div role="alert">
      <p>${tab.error || host.text('tabsLoadError')}</p>
      <button type="button" @click=${() => host.retry(tab.value)}>
        ${host.text('tabsRetry')}
      </button>
    </div>`;
  else if (empty && selected)
    body = host.emptyTemplate
      ? host.emptyTemplate(tab)
      : html`<slot name="empty"
          >${host.emptyState ? renderEmptyState(host, tab) : nothing}</slot
        >`;
  else if (render)
    body = html`<slot name=${tab.value}>${tab.content ?? ''}</slot>`;
  else body = nothing;
  return body;
}

/** Executes renderPanel for WarTabs. */
export function renderPanel(host: TabsHost, tab: Tab, index: number, current: string) {
  const selected = tab.value === current;
  const render =
    selected ||
    (host.seen.has(tab.value) ? true : !host.lazy && host.keepAlive);
  const panel = host.panel(tab.value);
  const empty =
    !tab.content &&
    (!panel || (!panel.children.length && !panel.textContent?.trim()));
  const body = renderPanelBody(host, tab, selected, empty, render);
  return html`<div
      class="header"
      ?hidden=${!selected || !host.querySelector?.(`:scope > [slot="header-${CSS.escape(tab.value)}"]`)}
    >
      <slot name="header-${tab.value}"></slot>
    </div>
    <div
      role="tabpanel"
      part="panel"
      id="panel-${index}"
      data-panel=${tab.value}
      class=${host.panelHeight ? 'scroll' : ''}
      aria-labelledby="tab-${index}"
      tabindex="0"
      ?hidden=${!selected}
    >
      ${body}
    </div>`;
}

/** Executes renderAccordion for WarTabs. */
export function renderAccordion(host: TabsHost, tabs: Tab[], current: string) {
  return tabs.map(
    (tab, index) =>
      html`<h3>
          <button
            type="button"
            class="section-title tab"
            id="tab-${index}"
            data-value=${tab.value}
            aria-expanded=${tab.value === current}
            aria-controls="panel-${index}"
            ?disabled=${tab.disabled}
            @click=${(event: MouseEvent) => host.onClick(event, tab)}
          >
            ${host.renderContent(tab, tab.value === current)}
          </button>
        </h3>
        ${host.renderPanel(tab, index, current)}`,
  );
}

/** Executes tool for WarTabs. */
export function tool(host: TabsHost, label: string, symbol: string, run: () => void) {
  return html`<button
    type="button"
    class="tool"
    aria-label=${label}
    @click=${run}
  >
    ${symbol}
  </button>`;
}
