/** Confirmation, undo and actions, lazy submenus and the contrast warning. */
import { css } from 'lit';
import type { WarContextMenuItem } from '../context-menu-types.js';
import type { ContextMenuHost } from '../context-menu-host.js';

type Activate = (item: WarContextMenuItem) => Promise<void>;

/** The row entrance of `stagger`, adopted with this code. */
export const styles = css`
    :host([stagger]) li {
      animation: war-context-in 150ms both;
    }
    @keyframes war-context-in {
      from {
        opacity: 0;
        transform: translateY(0.25rem);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host([stagger]) li {
        animation: none;
      }
    }
`;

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

/**
 * Activates an item that undoes, confirms or runs an action; the core has
 * already fired `war-before-select`. `choose` is the selection behaviour of
 * the dropdown.
 */
export async function handleActivation(
  host: ContextMenuHost,
  item: WarContextMenuItem,
  choose: Activate,
): Promise<void> {
  if (item.id === '__undo' && host.undoStack) return handleUndo(host);
  if (handleConfirm(host, item)) return;
  host.pending = '';
  await choose(item);
  if (!item.action) return;
  host.lastCommand = item.id;
  if (
    (await handleAction(host, item, item.action, host.contextData)) &&
    item.undo
  )
    host.undoStack = { item, context: host.contextData };
}

/** Opens a lazy submenu, fetching its children once. */
export function handleSubmenu(
  host: ContextMenuHost,
  item: WarContextMenuItem,
  focusChild: boolean,
  open: (id: string, focusChild: boolean) => void,
): void {
  const { id } = item;
  if (host.loadingChildren.has(id)) return;
  host.loadingChildren.add(id);
  item.children = [{ id: `${id}-loading`, label: '…', disabled: true }];
  void item
    .load!()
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

/** Warns once, in development, when the panel contrast is below WCAG AA. */
function handleContrastWarning(host: ContextMenuHost): void {
  const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } })
    .process?.env;
  if (env?.NODE_ENV === 'production' || host.contrastWarned) return;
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

/** After a render: the stagger of the rows and the contrast of an open panel. */
export function handleRendered(host: ContextMenuHost): void {
  if (host.stagger) setStagger(host);
  if (host.open) handleContrastWarning(host);
}

/** Delays each row entrance by `stagger` milliseconds. */
function setStagger(host: ContextMenuHost): void {
  host.renderRoot.querySelectorAll('li').forEach((row, index) => {
    row.style.animationDelay = `${index * host.stagger}ms`;
  });
}
