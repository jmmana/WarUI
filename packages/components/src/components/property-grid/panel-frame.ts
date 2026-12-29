/**
 * What goes around the description panel when it can be resized or collapsed,
 * and the keys that reach it.
 */
import { html, type TemplateResult } from 'lit';
import { getHelpShortcuts } from './help-shortcuts.js';
import { isShortcut } from './history-keys.js';
import { renderPanelSplitter } from './panel-resize.js';
import { isPanelCollapsed, setPanelCollapsed } from './panel-state.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** Where the focus was before it went to the panel. */
const origins = new WeakMap<WarPropertyGrid, HTMLElement>();

const getRegion = (host: WarPropertyGrid) =>
  host.shadowRoot!.querySelector<HTMLElement>('[part="description"]');

/** Collapses or expands a collapsible panel. */
export function applyPanelToggle(context: GridContext): boolean {
  const { host } = context;
  if (!host.descriptionPanel?.collapsible || !getRegion(host)) return false;
  setPanelCollapsed(context, !isPanelCollapsed(host));
  return true;
}

/** Expands the panel and moves the focus into it, to read or follow links. */
export async function applyPanelFocus(context: GridContext): Promise<boolean> {
  const { host } = context;
  if (!getRegion(host)) return false;
  const active = host.shadowRoot!.activeElement as HTMLElement | null;
  if (active && !getRegion(host)!.contains(active)) origins.set(host, active);
  setPanelCollapsed(context, false);
  await host.updateComplete;
  // The panel can be gone by now.
  const region = getRegion(host);
  if (!region) return false;
  region.tabIndex = -1;
  region.focus();
  return host.shadowRoot!.activeElement === region;
}

/** Back to the cell the focus came from. */
function handleReturn(host: WarPropertyGrid): boolean {
  const origin = origins.get(host);
  const target = origin?.isConnected
    ? origin
    : host.shadowRoot!.querySelector<HTMLElement>('[data-row][tabindex="0"]');
  target?.focus();
  return !!target;
}

/** A shortcut of the help, or Escape in the panel. */
export function handleHelpKey(
  context: GridContext,
  event: KeyboardEvent,
): void {
  const { host } = context;
  if (event.defaultPrevented || event.isComposing) return;
  const region = getRegion(host);
  const isInside = !!region?.contains(event.composedPath()[0] as Node);
  if (event.key === 'Escape' && isInside) {
    if (host.keyboard?.returnFocusOnEscape === false) return;
    if (handleReturn(host)) event.preventDefault();
    return;
  }
  const action = getHelpShortcuts(host).find(([, keys]) =>
    isShortcut(event, keys),
  )?.[0];
  if (!action || !region) return;
  event.preventDefault();
  event.stopPropagation();
  if (action === 'focus') void applyPanelFocus(context);
  else if (action === 'collapse') applyPanelToggle(context);
  else region.querySelector<HTMLElement>('[part="learn-more"] a')?.click();
}

/** The splitter and the bar around the panel. */
export function renderPanelFrame(
  context: GridContext,
  title: string,
  panel: TemplateResult,
): TemplateResult {
  const { host, text } = context;
  const options = host.descriptionPanel!;
  const isCollapsed = isPanelCollapsed(host);
  return html`<div
    class="help-frame"
    @keydown=${(event: KeyboardEvent) => handleHelpKey(context, event)}
  >
    ${options.resizable && !isCollapsed ? renderPanelSplitter(context) : ''}
    <div class="help-body">
      ${
        options.collapsible
          ? html`<button
              type="button"
              part="description-toggle"
              aria-expanded=${!isCollapsed}
              aria-controls="help-panel"
              @click=${() => setPanelCollapsed(context, !isCollapsed)}
            >
              <span aria-hidden="true">${isCollapsed ? '▸' : '▾'}</span>
              ${text('propertyGridDescriptionPanel')}
              ${
                isCollapsed && options.showTitleWhenCollapsed && title
                  ? html`<span class="help-title">: ${title}</span>`
                  : ''
              }
            </button>`
          : ''
      }
      ${panel}
    </div>
  </div>`;
}
