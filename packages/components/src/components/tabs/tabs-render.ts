import { paletteTokens } from '@warlockcode/warui-themes';
import { html, nothing } from 'lit';
import { onServer } from '../../base/server-dialog.js';
import { renderBar, renderFooter, renderStepper, renderTabList } from './tabs-render-bar.js';
import type { TabsHost } from './tabs-host.js';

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
  const list = renderTabList(host, tabs, current, total);
  const bar = renderBar(host, list, hidden, current);
  const stepper = renderStepper(host, position, total);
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
  ${renderFooter(host)}`;
}
