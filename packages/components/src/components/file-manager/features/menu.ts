/** The context menu of items and of the empty space: a `war-context-menu`. */
import { html, nothing } from 'lit';
import '../../context-menu/war-context-menu.js';
import type { WarContextMenu } from '../../context-menu/war-context-menu.js';
import { getMenuCommands, runCommand } from '../file-manager-commands.js';
import type { FileManagerState } from '../file-manager-state.js';

/** The ids the menu of each manager acts on. */
const targets = new WeakMap<FileManagerState, readonly string[]>();

const stop = (event: Event) => event.stopPropagation();

function handleSelect(
  host: FileManagerState,
  event: CustomEvent<{ id: string }>,
): void {
  event.stopPropagation();
  const items = host.getItems(targets.get(host) ?? []);
  // After the menu has closed and given the focus back.
  setTimeout(() => runCommand(host, event.detail.id, items));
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

export function render(host: FileManagerState) {
  // Nothing before it is asked for: a popover cannot be drawn on the server.
  if (!targets.has(host)) return nothing;
  return html`<war-context-menu
    part="menu"
    @war-select=${(event: CustomEvent<{ id: string }>) =>
      handleSelect(host, event)}
    @war-before-select=${stop}
    @war-before-open=${stop}
    @war-open=${stop}
    @war-after-open=${stop}
    @war-before-close=${stop}
    @war-after-close=${(event: Event) => handleClose(host, event)}
    @war-close=${stop}
    @war-highlight=${stop}
    @war-announce=${stop}
    @war-navigate=${stop}
    @war-change=${stop}
    @war-before-change=${stop}
    @war-item-action=${stop}
    @war-error=${stop}
    @war-open-change=${stop}
    @war-action-error=${stop}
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
