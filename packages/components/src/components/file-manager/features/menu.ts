/** The context menu of items and of the empty space: a `war-context-menu`. */
import { html, nothing } from 'lit';
import '../../context-menu/war-context-menu.js';
import type { WarContextMenu } from '../../context-menu/war-context-menu.js';
import { handleInnerEvent } from '../file-manager-events.js';
import { getMenuCommands, handleCommand } from '../file-manager-commands.js';
import type { FileManagerState } from '../file-manager-state.js';

/** The ids the menu of each manager acts on. */
const targets = new WeakMap<FileManagerState, readonly string[]>();

function handleSelect(
  host: FileManagerState,
  event: CustomEvent<{ id: string }>,
): void {
  event.stopPropagation();
  const items = host.getItems(targets.get(host) ?? []);
  // After the menu has closed and given the focus back.
  setTimeout(() => handleCommand(host, event.detail.id, items));
}

/** A menu opened with the pointer leaves no focus behind: give it to the item. */
function handleClose(host: FileManagerState, event: Event): void {
  event.stopPropagation();
  setTimeout(() => {
    const active = host.ownerDocument.activeElement;
    if (active && active !== host.ownerDocument.body) return;
    host.wantsFocus = true;
    host.requestUpdate();
  });
}

/** The menu, once it has been asked for. */
export function render(host: FileManagerState) {
  // Nothing before it is asked for: a popover cannot be drawn on the server.
  if (!targets.has(host)) return nothing;
  return html`<war-context-menu
    part="menu"
    @war-select=${(event: CustomEvent<{ id: string }>) =>
      handleSelect(host, event)}
    @war-before-select=${handleInnerEvent}
    @war-before-open=${handleInnerEvent}
    @war-open=${handleInnerEvent}
    @war-after-open=${handleInnerEvent}
    @war-before-close=${handleInnerEvent}
    @war-after-close=${(event: Event) => handleClose(host, event)}
    @war-close=${handleInnerEvent}
    @war-highlight=${handleInnerEvent}
    @war-announce=${handleInnerEvent}
    @war-navigate=${handleInnerEvent}
    @war-change=${handleInnerEvent}
    @war-before-change=${handleInnerEvent}
    @war-item-action=${handleInnerEvent}
    @war-error=${handleInnerEvent}
    @war-open-change=${handleInnerEvent}
    @war-action-error=${handleInnerEvent}
  ></war-context-menu>`;
}

/** Opens the menu at a point of the window, for some items or for none. */
export async function openMenu(
  host: FileManagerState,
  x: number,
  y: number,
  ids: readonly string[],
): Promise<void> {
  targets.set(host, ids);
  host.requestUpdate();
  await host.updateComplete;
  const menu =
    host.renderRoot.querySelector<WarContextMenu>('war-context-menu');
  if (!menu) return;
  menu.items = getMenuCommands(host, host.getItems(ids));
  await menu.updateComplete;
  await menu.openAt(x, y);
}
