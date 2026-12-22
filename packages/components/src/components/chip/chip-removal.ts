import { REMOVE_ANIMATION_MS } from './chip-constants.js';
import { getChipClock } from './chip-runtime.js';
import { isChipDisabled } from './chip-state.js';
import { getChipAccessibleName, isChipMotionReduced } from './chip-a11y.js';
import { emitChipAnnouncement, formatChipVerbose } from './chip-announce.js';
import { emitChipInteraction } from './chip-interaction.js';
import { getWarChipHost, type WarChipHost } from './chip-host.js';
import { getChipFirstFocusable } from './chip-state.js';
import { WarChip } from './war-chip.js';

/** Close chip remove timer. */
export function closeChipRemoveTimer(host: WarChipHost): void {
  if (host.removeTimer !== undefined) {
    getChipClock(host).clearTimeout(host.removeTimer);
    host.removeTimer = undefined;
  }
}

/** Update chip peers. */
export function updateChipPeers(host: WarChipHost): void {
  const root = host.getRootNode() as Document | ShadowRoot | HTMLElement;
  const scope = host.name ? root : host.parentElement;
  const chips = scope?.querySelectorAll('war-chip') ?? [];
  for (const chip of chips) {
    if (
      chip !== host &&
      chip instanceof WarChip &&
      chip.variant === 'choice' &&
      chip.name === host.name
    ) {
      chip.selected = false;
    }
  }
}

/** Handle chip remove. */
export function handleChipRemove(host: WarChipHost, event: MouseEvent): void {
  event.stopPropagation();
  applyChipRemoval(host);
}

/** The chip that should take focus when this one is removed: next, else previous. */
export function getChipNeighbour(host: WarChipHost): WarChip | undefined {
  const siblings = [...(host.parentElement?.children ?? [])].filter(
    (node): node is WarChip =>
      node instanceof WarChip &&
      !node.hasAttribute('data-war-overflow') &&
      getChipFirstFocusable(getWarChipHost(node)) !== null,
  );
  const index = siblings.indexOf(host as unknown as WarChip);
  return siblings[index + 1] ?? siblings[index - 1];
}

/** Apply chip removal. */
export function applyChipRemoval(host: WarChipHost): void {
  if (isChipDisabled(host) || host.isReadonly) return;
  const doc = host.ownerDocument;
  const hadFocus = doc.activeElement === host;
  const neighbour = hadFocus ? getChipNeighbour(host) : undefined;
  const name = getChipAccessibleName(host);
  if (host.pendingRemoval || host.hasAttribute('data-removing')) return;
  const proceeded = host.emit(
    'remove',
    { value: host.resolvedValue, label: host.label, data: host.data },
    { cancelable: true },
  );
  if (!proceeded) return;
  emitChipInteraction(host, 'remove');
  emitChipAnnouncement(host, formatChipVerbose(host, `${name} removed`));
  if (host.removable && host.variant !== 'input') {
    if (host.undoWindow > 0) openChipUndoWindow(host);
    else applyChipLeave(host);
    return;
  }
  if (!hadFocus || !neighbour) return;
  // Never leave focus on a removed element: hand it to a neighbour once the
  // consumer has removed the chip (synchronously or on the next task).
  const restore = (): void => {
    const active = doc.activeElement;
    if (!host.isConnected && (!active || active === doc.body))
      neighbour.focus();
  };
  queueMicrotask(restore);
  setTimeout(restore, 0);
}

/** Has chip focus. */
export function hasChipFocus(host: WarChipHost): boolean {
  return (
    host.shadowRoot?.activeElement != null ||
    host.ownerDocument.activeElement === host
  );
}

/** Open chip undo window. */
export function openChipUndoWindow(host: WarChipHost): void {
  const hadFocus = hasChipFocus(host);
  host.pendingRemoval = true;
  if (hadFocus) void host.updateComplete.then(() => host.focus());
  closeChipRemoveTimer(host);
  host.removeTimer = getChipClock(host).setTimeout(
    () => applyChipLeave(host),
    host.undoWindow,
  );
}

/** Moves focus to the next focusable chip (else previous) and animates away. */
export function applyChipLeave(host: WarChipHost): void {
  closeChipRemoveTimer(host);
  if (hasChipFocus(host)) getChipNeighbour(host)?.focus();
  host.setAttribute('data-removing', '');
  host.removeTimer = getChipClock(host).setTimeout(
    () => {
      host.removeTimer = undefined;
      host.emit('removed', {
        value: host.resolvedValue,
        label: host.label,
      });
      host.remove();
    },
    isChipMotionReduced(host) ? 0 : REMOVE_ANIMATION_MS,
  );
}

/** Apply chip undo. */
export function applyChipUndo(host: WarChipHost): void {
  if (!host.pendingRemoval) return;
  closeChipRemoveTimer(host);
  host.pendingRemoval = false;
  host.emit('undo', { value: host.resolvedValue, label: host.label });
  void host.updateComplete.then(() => host.focus());
}
