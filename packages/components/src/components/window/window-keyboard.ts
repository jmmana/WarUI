import { windows } from './window-manager.js';
import type { WarWindowCommand } from './window-types.js';
import { ARROWS, FOCUSABLE } from './window-constants.js';
import type { WindowHost } from './window-host.js';
import type { WarWindow } from './war-window.js';

/** Computes keymap for WarWindow. */
export function keymap(host: WindowHost): { keys: string; action: string }[] {
  const list = [{ keys: 'Alt+Enter', action: host.text('windowMaximize') }];
  if (host.keyboardMove)
    list.push(
      { keys: 'Ctrl+m', action: host.text('windowMove') },
      { keys: 'Ctrl+e', action: host.text('windowResize') },
    );
  if (host.modal || host.closeOnEscape)
    list.push({ keys: 'Escape', action: host.text('windowClose') });
  for (const [keys, command] of Object.entries(host.shortcuts))
    list.push({ keys, action: command });
  return list;
}

/** Executes startKeyboard for WarWindow. */
export function startKeyboard(host: WindowHost, mode: 'move' | 'resize'): void {
  host.mode = mode;
  host.modeStart = host.getBounds();
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.renderRoot.querySelector<HTMLElement>('header')?.focus(),
  );
}

/** Handles onKeydown callback for WarWindow. */
export function onKeydown(host: WindowHost, event: KeyboardEvent): void {
  if (event.defaultPrevented) return;
  const arrow = ARROWS[event.key];
  if (host.mode) {
    if (arrow) {
      event.preventDefault();
      const amount = host.step * (event.shiftKey ? 5 : 1);
      const box = host.getBounds();
      const dx = host.rtl ? -arrow[0] : arrow[0];
      const dy = arrow[1];
      host.setBounds(
        host.mode === 'move'
          ? { x: box.x + dx * amount, y: box.y + dy * amount }
          : {
              width: box.width + dx * amount,
              height: box.height + dy * amount,
            },
        'user',
      );
    } else if (event.key === 'Enter' || event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Escape' && host.modeStart)
        host.setBounds(host.modeStart, 'user');
      host.mode = null;
      host.requestUpdate();
    }
    return;
  }
  if (
    host.keyboardMove &&
    (event.ctrlKey || event.metaKey) &&
    !event.altKey
  ) {
    const mode =
      event.key === 'm' ? 'move' : event.key === 'e' ? 'resize' : 0;
    if (mode) {
      event.preventDefault();
      host.startKeyboard(mode);
      return;
    }
  }
  const typing = (event.composedPath()[0] as Element).matches?.(
    'input,textarea,select,[contenteditable]',
  );
  const combo = `${event.ctrlKey ? 'Ctrl+' : ''}${event.altKey ? 'Alt+' : ''}${event.key}`;
  const command = typing ? undefined : host.shortcuts[combo];
  const redo = host.history && (event.ctrlKey || event.metaKey) && !typing;
  if (command) {
    event.preventDefault();
    host.run(command);
  } else if (redo && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    if (event.shiftKey) host.redo();
    else host.undo();
  } else if (event.altKey && event.key === 'Enter') {
    event.preventDefault();
    if (host.windowState === 'normal') host.maximize('user');
    else host.restore('user');
  } else if (event.key === 'Escape' && (host.modal || host.closeOnEscape)) {
    event.preventDefault();
    event.stopPropagation();
    void host.close('user');
  } else if (event.key === 'Tab' && host.modal) {
    host.trap(event);
  }
}

/** Executes run for WarWindow. */
export function run(host: WindowHost, command: WarWindowCommand): void {
  host.record(`shortcut-${command}`);
  if (command === 'close') void host.close('user');
  else if (command === 'minimize') host.minimize('user');
  else if (command === 'maximize') {
    if (host.windowState === 'maximized') host.restore('user');
    else host.maximize('user');
  } else if (command === 'move') host.startKeyboard('move');
  else if (command === 'next') windows.order().at(-1)?.focus();
}

/** Executes trap for WarWindow. */
export function trap(host: WindowHost, event: KeyboardEvent): void {
  const items = [
    ...host.renderRoot.querySelectorAll<HTMLElement>('header button'),
    ...host.querySelectorAll<HTMLElement>(FOCUSABLE),
  ];
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  const current = event.composedPath()[0];
  if (event.shiftKey && current === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && current === last) {
    event.preventDefault();
    first.focus();
  }
}
