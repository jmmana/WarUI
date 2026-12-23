import { getText } from './fab-i18n.js';
import type { WarFabMessages } from './fab-messages.js';
import type { PhysicalDirection } from './fab-dial.js';
import { ARROWS, OPPOSITE } from './fab-constants.js';
import type { FabHost } from './fab-host.js';
import type { WarFabKey } from './fab-types.js';
import { applyOpenRequest } from './fab-open-state.js';
import { focusAfterUpdate, focusBaseElement, focusTypeaheadMatch } from './fab-focus.js';
import { getActionButton, getListButtons, getShownLists, getTopButtons } from './fab-action-lookup.js';
import { openActionList } from './fab-click.js';

/** Handles handleKeydown callback for WarFab. */
export function handleKeydown(host: FabHost, event: KeyboardEvent): void {
  if (event.key === 'Escape' && host.isTooltipOpen) host.closeTooltip();
}

/** Handles handleHostKeydown callback for WarFab. */
export function handleHostKeydown(host: FabHost, event: KeyboardEvent): void {
  const active = host.shadowRoot?.activeElement as HTMLElement | null;
  const base = host.baseElement;
  const onBase = active !== null && active === base;
  const current = active?.hasAttribute('data-action') ? active : null;
  if (!host.hasActions || (!onBase && !current) || host.disabled) return;
  const key = event.key;
  if (
    host.longPress &&
    onBase &&
    (key === 'ContextMenu' || (key === 'F10' && event.shiftKey))
  ) {
    openFromContextKey(event, host);
    return;
  }
  if (key === 'Enter' || key === ' ') {
    host.isKeyIntent = true;
    host.isHintOpen = false;
    return;
  }
  const arrow = Object.values(ARROWS).includes(key);
  if (key === 'Escape' && host.isOpen) {
    closeFromEscapeKey(event, current, host);
    return;
  }
  if (!host.isOpen) {
    openFromArrowKey(onBase, arrow, host, event);
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (key.length === 1 && key !== ' ' && handleShortcut(host, key, event)) return;
  const { step, level, axis, reading } = resolveNavigationContext(current, host, key);
  if (onBase) {
    const buttons = getTopButtons(host);
    if (step === 0) return;
    event.preventDefault();
    (step > 0 ? buttons[0] : buttons.at(-1))?.focus();
    return;
  }
  if (!current) return;
  const siblings = getListButtons(host, current.closest('.list'));
  const index = siblings.indexOf(current);
  if (step !== 0 || key === 'Home' || key === 'End') {
    focusListSibling(event, key, siblings, index, step, level, host);
    return;
  }
  handleListNesting(axis, host, key, current, reading, event, level, index, siblings);
}

/** Resolves the list level, axis and focus step of a navigation key. */
function resolveNavigationContext(current: HTMLElement | null, host: FabHost, key: string) {
  const level = current ? Number(current.dataset.level) : -1;
  const radial = host.layout === 'radial';
  const axis = radial && level > 0 ? 'up' : host.physicalDirection;
  const reading = radial && level <= 0;
  const step = computeNavigationStep(reading, key, axis);
  return { step, level, axis, reading };
}

/** Opens the action list from the context-menu key combination. */
function openFromContextKey(event: KeyboardEvent, host: FabHost) {
  event.preventDefault();
  if (applyOpenRequest(host, true, 'keyboard'))
    focusAfterUpdate(host, () => getTopButtons(host)[0]);
}

/** Closes the innermost open action list or the whole fab when Escape is pressed. */
function closeFromEscapeKey(event: KeyboardEvent, current: HTMLElement | null, host: FabHost) {
  event.preventDefault();
  event.stopPropagation();
  const level = current ? Number(current.dataset.level) : 0;
  if (level > 0) {
    const parent = host.path[level - 1] ?? '';
    host.path = host.path.slice(0, level - 1);
    focusAfterUpdate(host, () => getActionButton(host, parent));
  } else if (applyOpenRequest(host, false, 'escape')) focusBaseElement(host);
}

/** Opens the action list when an arrow key is pressed on the closed base button. */
function openFromArrowKey(onBase: boolean, arrow: boolean, host: FabHost, event: KeyboardEvent) {
  if (onBase && arrow && !host.blocked) {
    event.preventDefault();
    if (applyOpenRequest(host, true, 'keyboard'))
      focusAfterUpdate(host, () => getTopButtons(host)[0]);
  }
}

/** Computes the focus step of a navigation key for the current list direction. */
function computeNavigationStep(reading: boolean, key: string, axis: PhysicalDirection) {
  return reading
    ? key === 'ArrowRight' || key === 'ArrowDown'
      ? 1
      : key === 'ArrowLeft' || key === 'ArrowUp'
        ? -1
        : 0
    : key === ARROWS[axis]
      ? 1
      : key === ARROWS[OPPOSITE[axis]]
        ? -1
        : 0;
}

/** Moves focus to the sibling action button that the navigation key selects. */
function focusListSibling(event: KeyboardEvent, key: string, siblings: HTMLElement[], index: number, step: number, level: number, host: FabHost) {
  event.preventDefault();
  if (key === 'Home') siblings[0]?.focus();
  else if (key === 'End') siblings.at(-1)?.focus();
  else if (index + step < 0 && level === 0) focusBaseElement(host);

  else
    siblings[(index + step + siblings.length) % siblings.length]?.focus();
}

/** Opens or closes a nested action list from the arrow key that matches the list direction. */
function handleListNesting(axis: PhysicalDirection, host: FabHost, key: string, current: HTMLElement, reading: boolean, event: KeyboardEvent, level: number, index: number, siblings: HTMLElement[]) {
  const vertical = axis === 'up' || axis === 'down';
  const rtl = host.direction === 'rtl';
  const enter = vertical ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowUp';
  const leave = vertical ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowDown';
  if (key === enter && current.hasAttribute('aria-haspopup') && !reading) {
    event.preventDefault();
    const item = getShownLists(host)[level]?.items[index];
    if (item && !item.disabled && host.path[level] !== item.id)
      openActionList(host, level, item.id, true);
  } else if (key === leave && level > 0 && !reading) {
    event.preventDefault();
    const parent = host.path[level - 1] ?? '';
    host.path = host.path.slice(0, level - 1);
    focusAfterUpdate(host, () => getActionButton(host, parent));
  } else if (host.menu && key.length === 1 && key !== ' ') {
    focusTypeaheadMatch(host, key, siblings, index);
  }
}

/** Executes runShortcut for WarFab. */
export function handleShortcut(host: FabHost, key: string, event: KeyboardEvent): boolean {
  const wanted = key.toLowerCase();
  for (const { items, level } of getShownLists(host)) {
    const item = items.find((entry) => entry.shortcut === wanted);
    if (!item) continue;
    event.preventDefault();
    host.applyItemActivation(item, level, false);
    return true;
  }
  return false;
}

/** Computes keymap for WarFab. */
export function getKeymap(host: FabHost): WarFabKey[] {
  const read = (key: keyof WarFabMessages) => getText(host, key);
  const keys: WarFabKey[] = [{ keys: read('keyEnterSpace'), action: read('actActivate') }];
  if (host.hasActions) {
    keys.push(
      { keys: read('keyArrows'), action: read('actBrowse') },
      { keys: read('keyHomeEnd'), action: read('actEnds') },
      { keys: read('keyEscape'), action: read('actClose') },
    );
    if (host.menu)
      keys.push({ keys: read('keyLetters'), action: read('actJump') });
    if (host.longPress)
      keys.push({
        keys: read('keyMenu'),
        action: read('actHold'),
      });
  }
  if (host.movable) keys.push({ keys: read('keyAltArrows'), action: read('actMove') });
  if (host.work.ariaShortcut)
    keys.push({
      keys: host.work.ariaShortcut,
      action: read('actAnywhere'),
    });
  if (host.tooltipText)
    keys.push({ keys: read('keyEscape'), action: read('actDismiss') });
  return keys;
}

/** Computes keyboardAlternatives for WarFab. */
export function getKeyboardAlternatives(host: FabHost): { gesture: string; alternative: string }[] {
  const read = (key: keyof WarFabMessages) => getText(host, key);
  const list = [{ gesture: read('gestureClick'), alternative: read('altEnterSpace') }];
  if (host.tooltipText)
    list.push({ gesture: read('gestureHover'), alternative: read('altFocus') });
  if (host.hasActions && host.triggers.has('hover'))
    list.push({ gesture: read('gestureHoverOpen'), alternative: read('keyArrows') });
  if (host.hasActions && host.longPress)
    list.push({
      gesture: read('gestureHold'),
      alternative: read('altHold'),
    });
  if (host.movable)
    list.push({ gesture: read('gestureDrag'), alternative: read('altDrag') });
  return list;
}
