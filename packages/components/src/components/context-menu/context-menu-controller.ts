/** Framework-agnostic menu state: coordinates, open state, active item, submenus, keys and ARIA props. */
export interface ControllerItem {
  id: string;
  label: string;
  disabled?: boolean;
  children?: readonly ControllerItem[];
}

export interface ContextMenuControllerState {
  open: boolean;
  x: number;
  y: number;
  /** Index of the active item in the visible list, or -1. */
  activeIndex: number;
  /** Ids of the submenus that are open, outermost first. */
  path: readonly string[];
  /** The item list currently navigated (root or the innermost submenu). */
  items: readonly ControllerItem[];
}

export interface ContextMenuControllerOptions {
  items: readonly ControllerItem[];
  onSelect?: (item: ControllerItem) => void;
  /** Wrap from the last item to the first. Default true. */
  loop?: boolean;
  /** Close after a selection. Default true. */
  closeOnSelect?: boolean;
}

export function createContextMenuController(
  options: ContextMenuControllerOptions,
) {
  const subscribers = new Set<(state: ContextMenuControllerState) => void>();
  let destroyed = false;
  let state: ContextMenuControllerState = {
    open: false,
    x: 0,
    y: 0,
    activeIndex: -1,
    path: [],
    items: options.items,
  };
  const uid = `war-ctx-${Math.random().toString(36).slice(2, 8)}`;

  const listFor = (path: readonly string[]): readonly ControllerItem[] => {
    let list = options.items;
    for (const id of path)
      list = list.find((item) => item.id === id)?.children ?? list;
    return list;
  };
  const enabled = (list: readonly ControllerItem[]) =>
    list
      .map((item, index) => (item.disabled ? -1 : index))
      .filter((i) => i >= 0);
  const set = (next: Partial<ContextMenuControllerState>) => {
    if (destroyed) return;
    state = { ...state, ...next };
    for (const run of [...subscribers]) run(state);
  };
  const move = (step: 1 | -1) => {
    const ok = enabled(state.items);
    if (!ok.length) return;
    const at = ok.indexOf(state.activeIndex);
    let next = at < 0 ? (step === 1 ? 0 : ok.length - 1) : at + step;
    if (next >= ok.length) next = options.loop === false ? ok.length - 1 : 0;
    if (next < 0) next = options.loop === false ? 0 : ok.length - 1;
    set({ activeIndex: ok[next]! });
  };

  const api = {
    getState: () => state,
    subscribe(run: (state: ContextMenuControllerState) => void) {
      subscribers.add(run);
      return () => void subscribers.delete(run);
    },
    openAt(x: number, y: number) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
      set({
        open: true,
        x: Math.max(0, x),
        y: Math.max(0, y),
        path: [],
        items: options.items,
        activeIndex: enabled(options.items)[0] ?? -1,
      });
      return true;
    },
    close() {
      set({ open: false, path: [], activeIndex: -1, items: options.items });
    },
    select(index = state.activeIndex) {
      const item = state.items[index];
      if (!item || item.disabled) return false;
      if (item.children) {
        const path = [...state.path, item.id];
        set({
          path,
          items: item.children,
          activeIndex: enabled(item.children)[0] ?? -1,
        });
        return true;
      }
      options.onSelect?.(item);
      if (options.closeOnSelect !== false) api.close();
      return true;
    },
    /** Applies a key; returns true when the controller handled it. */
    handleKey(key: string): boolean {
      if (!state.open) return false;
      switch (key) {
        case 'ArrowDown':
          move(1);
          return true;
        case 'ArrowUp':
          move(-1);
          return true;
        case 'Home':
          set({ activeIndex: enabled(state.items)[0] ?? -1 });
          return true;
        case 'End':
          set({ activeIndex: enabled(state.items).at(-1) ?? -1 });
          return true;
        case 'ArrowRight':
        case 'Enter':
        case ' ':
          return api.select();
        case 'ArrowLeft':
          if (state.path.length) {
            const path = state.path.slice(0, -1);
            const id = state.path.at(-1)!;
            const items = listFor(path);
            set({
              path,
              items,
              activeIndex: items.findIndex((i) => i.id === id),
            });
          } else api.close();
          return true;
        case 'Escape':
          api.close();
          return true;
        default:
          return false;
      }
    },
    getMenuProps() {
      return {
        id: uid,
        role: 'menu' as const,
        tabIndex: -1,
        'aria-orientation': 'vertical' as const,
        hidden: !state.open,
        'aria-activedescendant':
          state.activeIndex >= 0 ? `${uid}-${state.activeIndex}` : undefined,
      };
    },
    getItemProps(index: number) {
      const item = state.items[index];
      return {
        id: `${uid}-${index}`,
        role: 'menuitem' as const,
        tabIndex: index === state.activeIndex ? 0 : -1,
        'aria-disabled': item?.disabled ? ('true' as const) : undefined,
        'aria-haspopup': item?.children ? ('menu' as const) : undefined,
        'aria-expanded': item?.children
          ? String(state.path.includes(item.id))
          : undefined,
        'aria-posinset': index + 1,
        'aria-setsize': state.items.length,
        'data-active': index === state.activeIndex ? '' : undefined,
      };
    },
    /** Removes every subscriber; later calls do nothing. */
    destroy() {
      subscribers.clear();
      destroyed = true;
    },
  };
  return api;
}

export type ContextMenuController = ReturnType<
  typeof createContextMenuController
>;
