export type HeaderMenuKind = 'menu' | 'dialog';

export interface HeaderMenuState {
  open(
    columnId: string,
    kind: HeaderMenuKind,
    itemCount?: number,
  ): { focus: 'first-item' | 'dialog' };
  /** Attributes for the header button of a column. */
  buttonAttributes(columnId: string): {
    'aria-haspopup': 'menu' | 'dialog';
    'aria-expanded': 'true' | 'false';
  };
  /** Attributes for the popup container. */
  popupAttributes():
    { role: 'menu' | 'dialog'; 'aria-modal'?: 'true' } | undefined;
  /** Key handling inside the popup. `focus` is the next item index, or the column whose header gets focus back. */
  keydown(
    key: string,
    shift?: boolean,
  ): {
    handled: boolean;
    focusItem?: number;
    closed?: { returnFocusTo: string };
  };
  /** Tab inside a dialog wraps between the first and last focusable. */
  trapTab(current: number, count: number, shift: boolean): number;
  close(): { returnFocusTo: string } | undefined;
  isOpen(): boolean;
}

export function createHeaderMenuState(): HeaderMenuState {
  let current:
    | { columnId: string; kind: HeaderMenuKind; items: number; index: number }
    | undefined;
  const close = () => {
    if (!current) return undefined;
    const back = { returnFocusTo: current.columnId };
    current = undefined;
    return back;
  };
  return {
    open(columnId, kind, itemCount = 0) {
      current = { columnId, kind, items: itemCount, index: 0 };
      return { focus: kind === 'menu' ? 'first-item' : 'dialog' };
    },
    buttonAttributes: (columnId) => ({
      'aria-haspopup': current?.kind ?? 'menu',
      'aria-expanded': current?.columnId === columnId ? 'true' : 'false',
    }),
    popupAttributes: () =>
      current
        ? {
            role: current.kind,
            ...(current.kind === 'dialog'
              ? { 'aria-modal': 'true' as const }
              : {}),
          }
        : undefined,
    keydown(key, shift = false) {
      if (!current) return { handled: false };
      if (key === 'Escape') return { handled: true, closed: close()! };
      if (current.kind === 'menu' && current.items > 0) {
        const n = current.items;
        if (key === 'ArrowDown') current.index = (current.index + 1) % n;
        else if (key === 'ArrowUp') current.index = (current.index - 1 + n) % n;
        else if (key === 'Home') current.index = 0;
        else if (key === 'End') current.index = n - 1;
        else if (key === 'Tab') return { handled: true, closed: close()! };
        else return { handled: false };
        return { handled: true, focusItem: current.index };
      }
      if (key === 'Tab' && current.kind === 'dialog')
        return { handled: true, focusItem: shift ? -1 : 1 };
      return { handled: false };
    },
    trapTab: (index, count, shift) =>
      count === 0
        ? 0
        : shift
          ? (index - 1 + count) % count
          : (index + 1) % count,
    close,
    isOpen: () => current !== undefined,
  };
}
