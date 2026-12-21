import type { WarFabActionItem } from './fab-dial.js';
import type { FabHost } from './fab-host.js';
import type { WarFabActionDetail, WarFabClickDetail } from './fab-types.js';
import { loadActions } from './fab-actions-loading.js';
import { emitInteraction } from './fab-events.js';
import { applyOpenRequest } from './fab-open-state.js';
import { focusAfterUpdate, focusBaseElement } from './fab-focus.js';
import { getActionButton, getListButtons, getTopButtons } from './fab-action-lookup.js';

/** Executes click for WarFab. */
export function handleProgrammaticClick(host: FabHost): void {
  host.renderRoot.querySelector<HTMLElement>('[part=base]')?.click();
}

/** Handles handleClick callback for WarFab. */
export function handleClick(host: FabHost, event: MouseEvent): void {
  if (host.isSwallowClick) {
    host.isSwallowClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  if (host.blocked) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  const detail: WarFabClickDetail = { href: host.href };
  if (!host.emit('click', detail, { cancelable: true })) {
    event.preventDefault();
    return;
  }
  if (host.loadActions && !host.loaded && !host.longPress) {
    event.preventDefault();
    loadActions(host);
    return;
  }
  if (!host.hasActions || host.longPress) {
    emitInteraction(host, 'activate', 'primary');
    if (host.opens || host.confirm) event.preventDefault();
    host.work.applyItemActivation(
      { id: 'primary', label: host.accessibleName, source: 'primary' },
      host.confirm,
    );
    return;
  }
  event.preventDefault();
  const keyboard = host.isKeyIntent;
  host.isKeyIntent = false;
  if (host.isHintOpen) {
    host.isHintOpen = false;
    if (host.isOpen) return;
  }
  const next = !host.isOpen;
  if (
    applyOpenRequest(host, next, keyboard ? 'keyboard' : 'click') &&
    next &&
    keyboard
  )
    focusAfterUpdate(host, () => getTopButtons(host)[0]);
}

/** Executes expand for WarFab. */
export function openActionList(host: FabHost, level: number, id: string, focus: boolean): void {
  const closing = host.path[level] === id;
  host.path = closing
    ? host.path.slice(0, level)
    : [...host.path.slice(0, level), id];
  if (!closing && focus)
    focusAfterUpdate(host, () =>
        getListButtons(host, getActionButton(host, id)?.parentElement?.querySelector('.list') ??
            null)[0]);
}

/** Executes activate for WarFab. */
export function applyActivation(host: FabHost, item: WarFabActionItem, level: number, keyboard: boolean,): void {
  if (item.disabled) return;
  if (item.children.length) {
    openActionList(host, level, item.id, keyboard);
    return;
  }
  const detail: WarFabActionDetail = {
    id: item.id,
    label: item.label,
    action: item.source,
  };
  if (!host.emit('action', detail, { cancelable: true })) return;
  emitInteraction(host, 'action', item.id);
  host.work.applyItemActivation(
    { id: item.id, label: item.label, source: 'action' },
    (item.source as { confirm?: unknown }).confirm,
  );
  if (item.closeOnSelect ?? host.closeOnSelect) {
    if (applyOpenRequest(host, false, 'select')) focusBaseElement(host);
  }
}

/** Handles handleActionClick callback for WarFab. */
export function handleActionClick(host: FabHost, item: WarFabActionItem, level: number, event: MouseEvent,): void {
  const keyboard = host.isKeyIntent;
  host.isKeyIntent = false;
  if (item.disabled) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  host.applyItemActivation(item, level, keyboard);
}
