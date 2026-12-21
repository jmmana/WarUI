import type { Tab } from './tabs-types.js';
import { fields } from './tabs-constants.js';
import type { TabsHost } from './tabs-host.js';

/** Executes button for WarTabs. */
export function button(host: TabsHost, value: string): HTMLElement | undefined {
  return host.buttons().find((node) => node.dataset.value === value);
}

/** Executes buttons for WarTabs. */
export function buttons(host: TabsHost): HTMLElement[] {
  return Array.from(
    host.renderRoot?.querySelectorAll<HTMLElement>('.tab') ?? [],
  );
}

/** Computes vertical for WarTabs. */
export function vertical(host: TabsHost): boolean {
  return (
    host.orientation === 'vertical' ||
    host.position === 'start' ||
    host.position === 'end'
  );
}

/** Computes keys for WarTabs. */
export function keys(host: TabsHost): { key: string; action: string }[] {
  const vertical = host.vertical;
  return [
    { key: vertical ? 'ArrowDown' : 'ArrowRight', action: 'next' },
    { key: vertical ? 'ArrowUp' : 'ArrowLeft', action: 'previous' },
    { key: 'Home', action: 'first' },
    { key: 'End', action: 'last' },
    { key: 'Enter', action: 'select' },
    { key: 'Space', action: 'select' },
    { key: 'Escape', action: 'dismiss tooltip or menu' },
    ...(host.closable || host.workspace
      ? [{ key: 'Delete', action: 'close' }]
      : []),
    ...(host.renamable ? [{ key: 'F2', action: 'rename' }] : []),
    ...(host.reorderable || host.workspace
      ? [{ key: 'Alt+Shift+Arrow', action: 'move' }]
      : []),
    ...(host.contextMenu ? [{ key: 'Shift+F10', action: 'actions' }] : []),
    ...(host.shortcuts ? [{ key: 'Alt+1…9', action: 'select tab' }] : []),
    ...(host.undoable
      ? [{ key: 'Control+Z / Control+Y', action: 'undo / redo' }]
      : []),
  ];
}

/** Executes onShortcut for WarTabs. */
export function onShortcut(host: TabsHost, event: KeyboardEvent): void {
  const origin = event.composedPath()[0] as HTMLElement;
  if (origin.matches?.(`${fields}, [contenteditable]`)) return;
  const control = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  let handled = true;
  if (host.shortcuts && event.altKey && /^Digit[1-9]$/.test(event.code)) {
    const tab = host.enabled()[Number(event.code.slice(5)) - 1];
    if (tab) host.choose(tab.value, 'keyboard');
  } else if (event.altKey && host.shortcutKeys[event.code]) {
    host.choose(host.shortcutKeys[event.code]!, 'keyboard');
  } else if (host.shortcuts && event.altKey && event.code === 'PageDown')
    host.next();
  else if (host.shortcuts && event.altKey && event.code === 'PageUp')
    host.previous();
  else if (host.undoable && control && key === 'z') host.undo();
  else if (host.undoable && control && key === 'y') host.redo();
  else if (event.altKey && event.shiftKey && event.code === 'KeyT')
    host.restore();
  else handled = false;
  if (handled) event.preventDefault();
}

/** Handles the Escape, F2, Delete and Shift+F10 tab keys; returns true when the key was used. */
function handleTabAction(host: TabsHost, event: KeyboardEvent, value: string): boolean {
  if (event.key === 'Escape') {
    host.tip = '';
    host.menu = null;
    return true;
  }
  if (event.key === 'F2' && host.renamable) {
    event.preventDefault();
    host.editing = value;
    return true;
  }
  if (event.key === 'Delete' && (host.closable || host.workspace)) {
    event.preventDefault();
    void host.close(value);
    return true;
  }
  if (host.contextMenu && event.key === 'F10' && event.shiftKey) {
    event.preventDefault();
    host.openMenu(value);
    return true;
  }
  return false;
}

/** Resolves the keys that move to the next, previous, first and last tab, honouring RTL and the keymap. */
function resolveNavKeys(host: TabsHost): { next: string; previous: string; first: string; last: string } {
  const vertical = host.vertical;
  const rtl = !vertical && host.direction === 'rtl';
  return {
    next:
      host.keymap.next ??
      (vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'),
    previous:
      host.keymap.previous ??
      (vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'),
    first: host.keymap.first ?? 'Home',
    last: host.keymap.last ?? 'End',
  };
}

/** Moves focus to the tab the key points at, selecting it when activation is automatic. */
function focusTabByKey(
  host: TabsHost,
  event: KeyboardEvent,
  target: HTMLElement,
  keysMap: ReturnType<typeof resolveNavKeys>,
): void {
  const enabled = host.buttons().filter(
    (node) => !(node as HTMLButtonElement).disabled,
  );
  const index = enabled.indexOf(target);
  let to = index + (event.key === keysMap.next ? 1 : -1);
  if (host.wrap) to = (to + enabled.length) % enabled.length;
  const found =
    event.key === keysMap.first
      ? enabled[0]
      : event.key === keysMap.last
        ? enabled.at(-1)
        : enabled[to];
  if (!found) return;
  host.focused = found.dataset.value ?? '';
  found.focus();
  if (host.activation === 'automatic') host.choose(host.focused, 'keyboard');
}

/** Handles onKeyDown callback for WarTabs. */
export function handleKeyDown(host: TabsHost, event: KeyboardEvent): void {
  const target = event.target as HTMLElement;
  if (!target.classList.contains('tab')) return;
  const value = target.dataset.value ?? '';
  if (handleTabAction(host, event, value)) return;
  const keysMap = resolveNavKeys(host);
  if (!Object.values(keysMap).includes(event.key)) return;
  event.preventDefault();
  if (event.altKey && event.shiftKey && (host.reorderable || host.workspace)) {
    const at = host.indexIn(host.raw(), value);
    host.move(value, at + (event.key === keysMap.next ? 1 : -1));
    void host.updateComplete.then(() => host.focusTab(value));
    return;
  }
  focusTabByKey(host, event, target, keysMap);
}

/** Handles onFocusOut callback for WarTabs. */
export function onFocusOut(host: TabsHost, event: FocusEvent): void {
  const next = event.relatedTarget as Node | null;
  host.tip = '';
  if (!next || !host.renderRoot.querySelector('.list')?.contains(next))
    host.focused = '';
}

/** Executes onClick for WarTabs. */
export function onClick(host: TabsHost, event: MouseEvent, tab: Tab): void {
  if (tab.disabled) {
    event.preventDefault();
    host.notice = tab.reason ?? '';
    return;
  }
  if (tab.href) {
    const modified =
      event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey;
    if (modified) return;
    const detail = { value: tab.value, href: tab.href };
    if (!host.fire('navigate', detail, { cancelable: true }))
      event.preventDefault();
  }
  host.choose(tab.value, event.detail ? 'pointer' : 'keyboard');
}

/** Executes openMenu for WarTabs. */
export function openMenu(host: TabsHost, value: string): void {
  host.menu = { type: 'actions', value };
  void host.updateComplete.then(() =>
    host.renderRoot.querySelector<HTMLElement>('.popup button')?.focus(),
  );
}

/** Executes press for WarTabs. */
export function press(host: TabsHost, value: string, event: PointerEvent): void {
  clearTimeout(host.pressTimer);
  if (!host.longPress || event.pointerType === 'mouse') return;
  host.pressTimer = setTimeout(() => host.openMenu(value), host.longPress);
}

export { handleKeyDown as onKeyDown };
