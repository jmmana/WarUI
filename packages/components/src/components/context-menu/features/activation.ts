/** Activation with confirmation and undo, lazy submenus and the contrast warning. */
import type { WarContextMenuItem } from '../context-menu-types.js';
import type { ContextMenuHost } from '../context-menu-host.js';

type Activate = (item: WarContextMenuItem) => Promise<void>;

/** Runs an item action; a failure is reported as `war-action-error`. */
async function handleAction(
  host: ContextMenuHost,
  item: WarContextMenuItem,
  action: ((context: unknown) => unknown) | undefined,
  context: unknown,
): Promise<boolean> {
  try {
    await action?.(context);
    return true;
  } catch (error) {
    host.fire('action-error', { id: item.id, error: String(error) });
    return false;
  }
}

/** Reverts the last undoable action. */
async function handleUndo(host: ContextMenuHost): Promise<void> {
  const { item, context } = host.undoStack!;
  host.undoStack = undefined;
  await handleAction(host, item, item.undo, context);
  void host.hide('select');
}

/** Asks for a second activation of a destructive item; true while waiting. */
function handleConfirm(host: ContextMenuHost, item: WarContextMenuItem): boolean {
  if (!host.confirmDestructive || item.tone !== 'danger') return false;
  if (host.pending === item.id) return false;
  host.pending = item.id;
  host.warn(host.confirmLabel || `${item.label}? ↵`);
  return true;
}

/** Activates one item; `choose` is the selection behaviour of the dropdown. */
export async function handleActivation(
  host: ContextMenuHost,
  item: WarContextMenuItem | string,
  choose: Activate,
): Promise<void> {
  const id = typeof item === 'string' ? item : item.id;
  if (id === '__undo' && host.undoStack) return handleUndo(host);
  const found =
    typeof item === 'string'
      ? (host.visibleItems() as WarContextMenuItem[]).find((i) => i.id === id)
      : item;
  if (!found) return;
  if (!found.disabled && !found.children && !found.load) {
    if (!host.fire('before-select', { id }, true)) return;
    if (handleConfirm(host, found)) return;
  }
  host.pending = '';
  if (found.load) return host.openSubmenu(found.id, true);
  await choose(found);
  if (found.disabled || found.children || !found.action) return;
  host.lastCommand = found.id;
  if (
    (await handleAction(host, found, found.action, host.contextData)) &&
    found.undo
  )
    host.undoStack = { item: found, context: host.contextData };
}

/** The item with this id, at any depth. */
function getItem(
  items: readonly WarContextMenuItem[],
  id: string,
): WarContextMenuItem | undefined {
  for (const item of items) {
    if (item.id === id) return item;
    const child = item.children && getItem(item.children, id);
    if (child) return child;
  }
  return undefined;
}

/** Opens a submenu, fetching the children of a lazy parent once. */
export function handleSubmenu(
  host: ContextMenuHost,
  id: string,
  focusChild: boolean,
  open: (id: string, focusChild: boolean) => void,
): void {
  const item = getItem(host.source as readonly WarContextMenuItem[], id);
  if (!item?.load || item.children?.length) return open(id, focusChild);
  if (host.loadingChildren.has(id)) return;
  host.loadingChildren.add(id);
  item.children = [{ id: `${id}-loading`, label: '…', disabled: true }];
  void item
    .load()
    .catch((error: unknown) => {
      host.fire('action-error', { id, error: String(error) });
      return [];
    })
    .then((children) => {
      item.children = children;
      host.loadingChildren.delete(id);
      host.requestUpdate();
      if (focusChild) open(id, true);
    });
  open(id, focusChild);
}

/** Warns once when the rendered panel contrast is below WCAG AA. */
export function handleContrastWarning(host: ContextMenuHost): void {
  void host.contrastReport().then((rows) => {
    const failing = rows.filter((row) => !row.pass);
    if (!failing.length || host.contrastWarned) return;
    host.contrastWarned = true;
    console.warn(
      `war-context-menu: contrast below WCAG AA: ${failing
        .map((row) => `${row.name} ${row.ratio}:1 (needs ${row.required}:1)`)
        .join('; ')}`,
    );
  });
}

/** Delays each row entrance by `stagger` milliseconds. */
export function setStagger(host: ContextMenuHost): void {
  host.renderRoot.querySelectorAll('li').forEach((row, index) => {
    row.style.animationDelay = `${index * host.stagger}ms`;
  });
}

/** Opens at viewport coordinates with optional data for the actions. */
export async function handleOpenAt(
  host: ContextMenuHost,
  x: number,
  y: number,
  data: unknown,
): Promise<boolean> {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    console.warn(`war-context-menu: invalid coordinates ${x}, ${y}`);
    return false;
  }
  if (data !== undefined) {
    host.contextData = data;
    if (host.contextItems) host.items = host.contextItems(data);
  }
  host.anchorPoint = { x, y };
  const open = await host.show('api');
  await host.reposition();
  return open;
}
