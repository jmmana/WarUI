import type { WarContextMenu } from '../context-menu/war-context-menu.js';
import type { MenuBarHost } from './menu-bar-host.js';

/** Opens the top-level menu with this id and closes the others. */
export async function openMenu(
  host: MenuBarHost,
  id: string,
): Promise<boolean> {
  if (host.lazyMenus && !host.armed.includes(id))
    host.armed = [...host.armed, id];
  await host.updateComplete;
  const menu = host.menuOf(id);
  if (!menu || host.disabled) return false;
  for (const other of host.renderRoot.querySelectorAll<WarContextMenu>(
    'war-context-menu',
  ))
    if (other !== menu && other.open) void other.hide('group');
  return menu.show();
}

/** Creates a top-level menu now, and opens it when asked. */
export async function openArmedMenu(
  host: MenuBarHost,
  id: string,
  open: boolean,
): Promise<void> {
  if (!host.armed.includes(id)) {
    host.armed = [...host.armed, id];
    await host.updateComplete;
  }
  if (open) await host.openMenu(id);
}
