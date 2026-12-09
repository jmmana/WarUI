/**
 * A small accessible menu anchored to an element (WAI-ARIA menu pattern). Used
 * by column, cell and toolbar menus of the grid.
 */

export interface PopupMenuItem {
  readonly id: string;
  /** Text of the item. May be empty when `command` names a grid command. */
  readonly label: string;
  readonly disabled?: boolean;
  /** Shows a check mark and uses `menuitemcheckbox`. */
  readonly checked?: boolean;
  readonly run?: () => void;
  readonly items?: readonly PopupMenuItem[];
  /** A line instead of an item; arrows skip it. */
  readonly separator?: boolean;
  /** Key combination shown beside the label, such as `Ctrl+D`. */
  readonly shortcut?: string;
  /** Id of a grid command: the item takes its label, shortcut and state. */
  readonly command?: string;
}

export interface PopupMenu {
  readonly element: HTMLElement;
  close(restoreFocus?: boolean): void;
}

export interface PopupMenuOptions {
  readonly label?: string;
  /** Id of the element that names the menu, instead of `label`. */
  readonly labelledBy?: string;
  readonly position?: { readonly x: number; readonly y: number };
  readonly onClose?: () => void;
  /** Typing letters moves to the item that starts with them. Defaults to true. */
  readonly typeahead?: boolean;
  /** Arrows wrap from the last item to the first. Defaults to true. */
  readonly loop?: boolean;
  /** `sheet` docks the menu to the bottom edge with larger targets. */
  readonly presentation?: 'popover' | 'sheet';
  /** Label of the button that leaves a submenu of a sheet. */
  readonly backLabel?: string;
  readonly onFocusChange?: (item: PopupMenuItem) => void;
}

export function openPopupMenu(
  anchor: HTMLElement,
  items: readonly PopupMenuItem[],
  options: PopupMenuOptions = {},
): PopupMenu {
  const doc = anchor.ownerDocument;
  const win = doc.defaultView ?? window;
  const sheet = options.presentation === 'sheet';
  const menu = doc.createElement('div');
  menu.setAttribute('role', 'menu');
  if (options.labelledBy)
    menu.setAttribute('aria-labelledby', options.labelledBy);
  else menu.setAttribute('aria-label', options.label ?? 'Menu');
  menu.dataset['presentation'] = sheet ? 'sheet' : 'popover';
  const direction = win.getComputedStyle(anchor).direction;
  menu.dir = direction;
  Object.assign(menu.style, {
    position: 'fixed',
    fontFamily: 'var(--war-font-family, system-ui, sans-serif)',
    fontSize: sheet ? '15px' : '13px',
    zIndex: '1000',
    minWidth: '180px',
    maxHeight: '60vh',
    overflow: 'auto',
    padding: '4px',
    boxSizing: 'border-box',
    borderRadius: sheet ? '12px 12px 0 0' : '8px',
    border: '1px solid var(--war-color-border, CanvasText)',
    background: 'var(--war-color-surface, Canvas)',
    color: 'var(--war-color-on-surface, CanvasText)',
  });
  let closed = false;
  let buttons: HTMLButtonElement[] = [];
  let typed = '';
  let typedAt = 0;
  const close = (restoreFocus = true) => {
    if (closed) return;
    closed = true;
    doc.removeEventListener('pointerdown', outside, true);
    menu.remove();
    if (restoreFocus && anchor.isConnected) anchor.focus();
    options.onClose?.();
  };
  const outside = (event: Event) => {
    if (!menu.contains(event.target as Node)) close(false);
  };
  // Roving tabindex: the focused item is the only one in the tab order.
  const focusItem = (button: HTMLButtonElement | undefined) => {
    if (!button) return;
    for (const other of buttons) other.tabIndex = other === button ? 0 : -1;
    button.focus();
  };
  const add = (item: PopupMenuItem, depth: number, pick?: () => void) => {
    if (item.separator) {
      const line = doc.createElement('div');
      line.setAttribute('role', 'separator');
      Object.assign(line.style, {
        blockSize: '1px',
        margin: '4px 6px',
        background: 'var(--war-color-border, GrayText)',
      });
      menu.append(line);
      return;
    }
    const button = doc.createElement('button');
    button.type = 'button';
    button.tabIndex = -1;
    button.dataset['item'] = item.id;
    const checkable = item.checked !== undefined;
    const drill = sheet && !!item.items?.length;
    button.setAttribute('role', checkable ? 'menuitemcheckbox' : 'menuitem');
    if (checkable) button.setAttribute('aria-checked', String(item.checked));
    const inert = item.disabled || (!item.run && !!item.items && !drill);
    if (inert) button.setAttribute('aria-disabled', 'true');
    if (drill) button.setAttribute('aria-haspopup', 'menu');
    const text = doc.createElement('span');
    text.textContent = (item.checked ? '✓ ' : '') + item.label;
    button.append(text);
    if (item.shortcut) {
      const keys = doc.createElement('kbd');
      keys.textContent = item.shortcut;
      Object.assign(keys.style, { font: 'inherit', opacity: '0.7' });
      button.append(keys);
    }
    Object.assign(button.style, {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '16px',
      width: '100%',
      minBlockSize: sheet ? '44px' : '',
      textAlign: 'start',
      border: '0',
      background: 'transparent',
      color: 'inherit',
      font: 'inherit',
      padding: '6px 10px',
      paddingInlineStart: `${10 + depth * 14}px`,
      cursor: item.disabled ? 'default' : 'pointer',
      opacity: item.disabled ? '0.55' : '1',
    });
    button.addEventListener('focus', () => options.onFocusChange?.(item));
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      if (item.disabled) return;
      if (pick) return pick();
      if (drill) return enter(item.items);
      if (!item.run) return;
      close();
      item.run();
    });
    buttons.push(button);
    menu.append(button);
    // A sheet shows a submenu on its own, with a way back.
    if (!sheet) for (const child of item.items ?? []) add(child, depth + 1);
  };
  const trail: (readonly PopupMenuItem[])[] = [];
  let current = items;
  const show = (list: readonly PopupMenuItem[]) => {
    current = list;
    buttons = [];
    menu.replaceChildren();
    if (trail.length)
      add({ id: 'back', label: `‹ ${options.backLabel ?? 'Back'}` }, 0, leave);
    for (const item of list) add(item, 0);
    focusItem(buttons[0]);
  };
  const enter = (list: readonly PopupMenuItem[]) => {
    trail.push(current);
    show(list);
  };
  const leave = () => {
    const before = trail.pop();
    if (before) show(before);
  };
  menu.addEventListener('keydown', (event) => {
    event.stopPropagation();
    const index = buttons.indexOf(doc.activeElement as HTMLButtonElement);
    const loop = options.loop !== false;
    const to = (next: number) => {
      event.preventDefault();
      const last = buttons.length - 1;
      focusItem(
        buttons[
          loop
            ? (next + buttons.length) % buttons.length
            : Math.max(0, Math.min(next, last))
        ],
      );
    };
    if (event.key === 'ArrowDown') to(index + 1);
    else if (event.key === 'ArrowUp') to(index - 1);
    else if (event.key === 'Home') to(0);
    else if (event.key === 'End') to(buttons.length - 1);
    else if (event.key === 'Escape') {
      event.preventDefault();
      // One level at a time.
      if (trail.length) leave();
      else close();
    } else if (event.key === 'Tab') {
      // Focus returns to the trigger and the browser moves on from there.
      close();
    } else if (
      options.typeahead !== false &&
      event.key.length === 1 &&
      event.key !== ' ' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      const now = Date.now();
      typed = now - typedAt > 500 ? event.key : typed + event.key;
      typedAt = now;
      const wanted = typed.toLocaleLowerCase();
      const labelOf = (button: HTMLButtonElement) =>
        (button.firstElementChild?.textContent ?? '')
          .replace(/^✓ /u, '')
          .toLocaleLowerCase();
      // A repeated letter walks through the items that start with it.
      const from = typed.length === 1 ? index + 1 : Math.max(index, 0);
      const order = [...buttons.slice(from), ...buttons.slice(0, from)];
      const match = order.find((button) => labelOf(button).startsWith(wanted));
      if (match) {
        event.preventDefault();
        focusItem(match);
      }
    }
  });
  doc.body.append(menu);
  show(items);
  if (sheet) {
    Object.assign(menu.style, {
      insetInline: '0',
      insetBlockEnd: '0',
      maxHeight: '70vh',
    });
  } else {
    const box = anchor.getBoundingClientRect();
    const own = menu.getBoundingClientRect();
    const start =
      direction === 'rtl' && !options.position
        ? box.right - own.width
        : box.left;
    const x = options.position?.x ?? start;
    const y = options.position?.y ?? box.bottom + 2;
    menu.style.left = `${Math.max(4, Math.min(x, win.innerWidth - own.width - 4))}px`;
    menu.style.top = `${Math.max(4, Math.min(y, win.innerHeight - own.height - 4))}px`;
  }
  doc.addEventListener('pointerdown', outside, true);
  return { element: menu, close };
}
