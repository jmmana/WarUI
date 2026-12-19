import { windows } from './window-manager.js';
import type { WarWindowState, WarWindowCause, WarWindowLifecycleDetail, WarWindowStateDetail, WarWindowChangeRequestDetail, WarWindowVisibilityDetail, WarWindowTransferDetail } from './window-types.js';
import { FOCUSABLE } from './window-constants.js';
import type { WindowHost } from './window-host.js';
import type { WarWindow } from './war-window.js';

/** Executes minimize for WarWindow. */
export function minimize(host: WindowHost, cause: WarWindowCause = 'programmatic'): void {
  host.changeState('minimized', cause);
}

/** Executes maximize for WarWindow. */
export function maximize(host: WindowHost, cause: WarWindowCause = 'programmatic'): void {
  host.changeState('maximized', cause);
}

/** Executes restore for WarWindow. */
export function restore(host: WindowHost, cause: WarWindowCause = 'programmatic'): void {
  host.changeState('normal', cause);
}

/** Executes fullscreen for WarWindow. */
export function fullscreen(host: WindowHost, cause: WarWindowCause = 'programmatic'): void {
  host.changeState('fullscreen', cause);
  if (host.windowState === 'fullscreen')
    void host.requestFullscreen?.().catch(() => {});
}

/** Executes changeState for WarWindow. */
export function changeState(host: WindowHost, next: WarWindowState, cause: WarWindowCause): void {
  if (next === host.windowState) return;
  if (host.controlled && cause === 'user') {
    host.emit<WarWindowChangeRequestDetail>('change-request', {
      windowState: next,
      cause,
    });
    return;
  }
  host.windowState = next;
  host.syncState(cause);
}

/** Executes syncState for WarWindow. */
export function syncState(host: WindowHost, cause: WarWindowCause): void {
  const previous = host.appliedState;
  const current = host.windowState;
  host.setAttribute('data-window-state', current);
  if (previous === current) return;
  if (previous === 'normal' && host.bounds)
    host.restored = { ...host.bounds };
  if (current === 'normal' && host.restored) host.bounds = host.restored;
  if (previous === 'fullscreen' && host.ownerDocument.fullscreenElement)
    void host.ownerDocument.exitFullscreen?.().catch(() => {});
  host.appliedState = current;
  host.applyBounds();
  if (host.shown) {
    if (current === 'minimized') windows.front(host as unknown as WarWindow);
    else if (previous === 'minimized') windows.front(host as unknown as WarWindow);
    windows.changed();
  }
  host.syncVisibility();
  host.requestUpdate();
  host.announce(host.describe().split('. ')[0]!);
  host.emit<WarWindowStateDetail>('window-state-change', {
    previous,
    current,
    cause,
  });
}

/** Executes syncVisibility for WarWindow. */
export function syncVisibility(host: WindowHost): void {
  const visible =
    host.shown &&
    host.windowState !== 'minimized' &&
    !host.hasAttribute('data-tab-hidden') &&
    host.ownerDocument.visibilityState !== 'hidden';
  if (visible === host.visible) return;
  host.visible = visible;
  host.emit<WarWindowVisibilityDetail>('visibility-change', { visible });
}

/** Executes focus for WarWindow. */
export function focus(host: WindowHost, options?: FocusOptions): void {
  windows.front(host as unknown as WarWindow);
  const target =
    host.querySelector<HTMLElement>(`[autofocus]`) ??
    host.querySelector<HTMLElement>(FOCUSABLE) ??
    host.renderRoot.querySelector<HTMLElement>('.frame');
  target?.focus(options);
}

/** Executes bringToFront for WarWindow. */
export function bringToFront(host: WindowHost): void {
  windows.front(host as unknown as WarWindow);
}

/** Executes sendToBack for WarWindow. */
export function sendToBack(host: WindowHost): void {
  windows.back(host as unknown as WarWindow);
}

/** Executes bringForward for WarWindow. */
export function bringForward(host: WindowHost): void {
  windows.step(host as unknown as WarWindow, 1);
}

/** Executes sendBackward for WarWindow. */
export function sendBackward(host: WindowHost): void {
  windows.step(host as unknown as WarWindow, -1);
}

/** Computes active for WarWindow. */
export function active(host: WindowHost): boolean {
  return host.isActive;
}

/** Executes setActive for WarWindow. */
export function setActive(host: WindowHost, active: boolean): void {
  if (active === host.isActive) return;
  host.isActive = active;
  host.toggleAttribute('data-active', active);
  host.emit<WarWindowLifecycleDetail>(active ? 'activate' : 'deactivate', {
    cause: 'user',
  });
}

/** Executes setLayerIndex for WarWindow. */
export function setLayerIndex(host: WindowHost, index: number): void {
  host.style.zIndex = String(index);
}

/** Handles onActivate callback for WarWindow. */
export function onActivate(host: WindowHost): void {
  if (host.shown && !host.isActive) windows.front(host as unknown as WarWindow);
}

/** Executes syncModal for WarWindow. */
export function syncModal(host: WindowHost): void {
  if (!host.modal) return;
  const owner = host.parentId ? windows.get(host.parentId) : undefined;
  if (owner) {
    owner.inert = true;
    host.inerted.push(owner);
    return;
  }
  const chain: Element[] = [];
  for (
    let node = host.parentElement;
    node && node !== host.ownerDocument.body;
    node = node.parentElement
  )
    chain.push(node);
  // A contained modal blocks its container only.
  const nodes: Element[] =
    host.boundary === 'parent' ? [host] : [host, ...chain];
  for (const node of nodes) {
    for (const other of node.parentElement?.children ?? []) {
      if (other === node || other.hasAttribute('inert')) continue;
      other.setAttribute('inert', '');
      host.inerted.push(other);
    }
  }
}

/** Executes release for WarWindow. */
export function release(host: WindowHost): void {
  for (const element of host.inerted.splice(0))
    element.removeAttribute('inert');
}

/** Executes syncParent for WarWindow. */
export function syncParent(host: WindowHost): void {
  const owner = host.parentId ? windows.get(host.parentId) : undefined;
  if (owner?.open) owner.focus();
}

/** Executes transfer for WarWindow. */
export function transfer(host: WindowHost, to: Element): boolean {
  const from = host.parentElement;
  if (from === to) return false;
  const allowed = host.emit<WarWindowTransferDetail>(
    'transfer',
    { from, to },
    { cancelable: true },
  );
  if (!allowed) return false;
  host.transferring = true;
  to.append(host);
  host.transferring = false;
  host.syncModal();
  host.refit();
  return true;
}

/** Executes groupMembers for WarWindow. */
export function groupMembers(host: WindowHost): WarWindow[] {
  if (!host.group) return [host as unknown as WarWindow];
  return windows
    .getWindows(true)
    .filter((window) => window.group === host.group);
}

/** Executes select for WarWindow. */
export function select(host: WindowHost): void {
  const members = host.groupMembers();
  const shown = members.find(
    (member) => !member.hasAttribute('data-tab-hidden'),
  );
  if (shown && shown !== (host as unknown as WarWindow)) host.setBounds(shown.getBounds());
  for (const member of members) {
    member.toggleAttribute('data-tab-hidden', member !== (host as unknown as WarWindow));
    (member as unknown as WindowHost).syncVisibility();
    member.requestUpdate();
  }
  windows.front(host as unknown as WarWindow);
}

/** Executes detach for WarWindow. */
export function detach(host: WindowHost): void {
  const rest = host.groupMembers().filter((member) => member !== (host as unknown as WarWindow));
  const bounds = host.getBounds();
  host.group = '';
  host.removeAttribute('data-tab-hidden');
  host.setBounds({ x: bounds.x + 32, y: bounds.y + 32 });
  rest[0]?.select();
  host.focus();
}

/** Executes syncGroup for WarWindow. */
export function syncGroup(host: WindowHost): void {
  if (!host.group) return;
  if (host.shown) {
    host.select();
    return;
  }
  host.removeAttribute('data-tab-hidden');
  const rest = windows
    .getWindows(true)
    .filter((window) => window.group === host.group && window !== (host as unknown as WarWindow));
  rest[0]?.select();
}
