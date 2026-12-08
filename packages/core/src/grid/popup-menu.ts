/** A small accessible menu anchored to a button. Used by column and row menus. */

export interface PopupMenuItem {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
  /** Shows a check mark and uses `menuitemcheckbox`. */
  readonly checked?: boolean;
  readonly run?: () => void;
  readonly items?: readonly PopupMenuItem[];
}

export interface PopupMenu {
  readonly element: HTMLElement;
  close(restoreFocus?: boolean): void;
}

export function openPopupMenu(
  anchor: HTMLElement,
  items: readonly PopupMenuItem[],
  options: {
    readonly label?: string;
    readonly position?: { readonly x: number; readonly y: number };
    readonly onClose?: () => void;
  } = {},
): PopupMenu {
  const doc = anchor.ownerDocument;
  const win = doc.defaultView ?? window;
  const menu = doc.createElement('div');
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', options.label ?? 'Menu');
  Object.assign(menu.style, {
    position: 'fixed',
    fontFamily: 'var(--war-font-family, system-ui, sans-serif)',
    fontSize: '13px',
    zIndex: '1000',
    minWidth: '180px',
    maxHeight: '60vh',
    overflow: 'auto',
    padding: '4px',
    borderRadius: '8px',
    border: '1px solid var(--war-color-border, CanvasText)',
    background: 'var(--war-color-surface, Canvas)',
    color: 'var(--war-color-on-surface, CanvasText)',
  });
  let closed = false;
  const buttons: HTMLButtonElement[] = [];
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
  const add = (item: PopupMenuItem, depth: number) => {
    const button = doc.createElement('button');
    button.type = 'button';
    button.tabIndex = -1;
    button.dataset.item = item.id;
    const checkable = item.checked !== undefined;
    button.setAttribute('role', checkable ? 'menuitemcheckbox' : 'menuitem');
    if (checkable) button.setAttribute('aria-checked', String(item.checked));
    if (item.disabled || (!item.run && item.items))
      button.setAttribute('aria-disabled', 'true');
    button.textContent = (item.checked ? '✓ ' : '') + item.label;
    Object.assign(button.style, {
      display: 'block',
      width: '100%',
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
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      if (item.disabled || !item.run) return;
      close();
      item.run();
    });
    buttons.push(button);
    menu.append(button);
    for (const child of item.items ?? []) add(child, depth + 1);
  };
  for (const item of items) add(item, 0);
  menu.addEventListener('keydown', (event) => {
    event.stopPropagation();
    const index = buttons.indexOf(doc.activeElement as HTMLButtonElement);
    const to = (next: number) => {
      event.preventDefault();
      buttons[(next + buttons.length) % buttons.length]?.focus();
    };
    if (event.key === 'ArrowDown') to(index + 1);
    else if (event.key === 'ArrowUp') to(index - 1);
    else if (event.key === 'Home') to(0);
    else if (event.key === 'End') to(-1);
    else if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      close();
    }
  });
  doc.body.append(menu);
  const box = anchor.getBoundingClientRect();
  const own = menu.getBoundingClientRect();
  const x = options.position?.x ?? box.left;
  const y = options.position?.y ?? box.bottom + 2;
  menu.style.left = `${Math.max(4, Math.min(x, win.innerWidth - own.width - 4))}px`;
  menu.style.top = `${Math.max(4, Math.min(y, win.innerHeight - own.height - 4))}px`;
  doc.addEventListener('pointerdown', outside, true);
  buttons[0]?.focus();
  return { element: menu, close };
}
