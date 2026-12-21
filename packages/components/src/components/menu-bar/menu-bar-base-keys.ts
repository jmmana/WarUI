import { matchesShortcut } from '../dropdown/dropdown-model.js';
import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseMenus } from './menu-bar-base-menus.js';

/** Keyboard handling of the menu bar. */
export abstract class MenuBarBaseKeys extends MenuBarBaseMenus {
  /** Handles keyboard navigation of the menu bar. @exception default-path */
  private readonly onKey = (event: KeyboardEvent): void => {
    const host = getMenuBarHost(this);
    if (event.defaultPrevented) return;
    const vertical = host.orientation === 'vertical';
    const rtl = this.direction === 'rtl';
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const into = vertical ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
    const onTop = (event.composedPath()[0] as Element).matches?.('[data-top]');
    if (event.key === next) host.step(1);
    else if (event.key === previous) host.step(-1);
    else if (onTop && event.key === 'Home') host.step(0, 0);
    else if (onTop && event.key === 'End')
      host.step(0, host.triggers().length - 1);
    else if (onTop && event.key === into && host.menuOf(host.focused))
      void this.openMenu(host.focused);
    else if (onTop && event.key.length === 1 && event.key !== ' ') {
      const letter = event.key.toLowerCase();
      const triggers = host.triggers();
      const from = triggers.findIndex((t) => t.dataset.top === host.focused);
      const order = [
        ...triggers.slice(from + 1),
        ...triggers.slice(0, from + 1),
      ];
      const found = order.find((t) =>
        t.dataset.label!.toLowerCase().startsWith(letter),
      );
      if (!found) return;
      host.focused = found.dataset.top!;
      found.focus();
    } else return;
    event.preventDefault();
  };


  private readonly onGlobalKey = (event: KeyboardEvent): void => {
    const host = getMenuBarHost(this);
    if (host.recording) {
      if (['Control', 'Shift', 'Alt', 'Meta'].includes(event.key)) return;
      event.preventDefault();
      const record = host.recording;
      host.recording = undefined;
      record(
        [
          (host.mac ? event.metaKey : event.ctrlKey) && 'mod',
          event.altKey && 'alt',
          event.shiftKey && 'shift',
          event.key.toLowerCase(),
        ]
          .filter(Boolean)
          .join('+'),
      );
      return;
    }
    if (host.disabled || event.defaultPrevented) return;
    if (host.activationKey && event.key === host.activationKey) {
      event.preventDefault();
      host.previousFocus = this.ownerDocument.activeElement as HTMLElement;
      this.focus();
      return;
    }
    if (event.altKey && !event.ctrlKey && !event.metaKey) {
      const letter = event.code.replace(/^Key/, '').toLowerCase();
      const found = host.walk().find(
        ({ item, trail }) =>
          !trail.length && item.accessKey?.toLowerCase() === letter,
      )?.item;
      if (found) {
        event.preventDefault();
        host.focused = found.id;
        if (found.children) void this.openMenu(found.id);
        else this.execute(found.id);
        return;
      }
    }
    if (!host.registerShortcuts) return;
    const match = host.walk().find(
      ({ item }) =>
        item.shortcut && matchesShortcut(event, item.shortcut, host.mac),
    )?.item;
    if (match && this.execute(match.id)) event.preventDefault();
  };
}
