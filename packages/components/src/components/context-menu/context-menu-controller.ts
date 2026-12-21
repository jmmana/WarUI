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

/** Resolve the item list shown after following a submenu path. */
function getListForPath(
  root: readonly ControllerItem[],
  path: readonly string[],
): readonly ControllerItem[] {
  let list = root;
  for (const id of path)
    list = list.find((item) => item.id === id)?.children ?? list;
  return list;
}

/** Return the indexes of the enabled items in a list. */
function getEnabledIndexes(list: readonly ControllerItem[]): number[] {
  return list
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((i) => i >= 0);
}

/** Compute the next active index for an arrow step, or undefined when none is enabled. */
function computeNextIndex(
  items: readonly ControllerItem[],
  activeIndex: number,
  step: 1 | -1,
  loop: boolean,
): number | undefined {
  const ok = getEnabledIndexes(items);
  if (!ok.length) return undefined;
  const at = ok.indexOf(activeIndex);
  let next = at < 0 ? (step === 1 ? 0 : ok.length - 1) : at + step;
  if (next >= ok.length) next = loop ? 0 : ok.length - 1;
  if (next < 0) next = loop ? ok.length - 1 : 0;
  return ok[next]!;
}

/** Build the ARIA props for the menu container. */
function createMenuProps(uid: string, state: ContextMenuControllerState) {
  return {
    id: uid,
    role: 'menu' as const,
    tabIndex: -1,
    'aria-orientation': 'vertical' as const,
    hidden: !state.open,
    'aria-activedescendant':
      state.activeIndex >= 0 ? `${uid}-${state.activeIndex}` : undefined,
  };
}

/** Build the ARIA props for one menu item. */
function createItemProps(
  uid: string,
  state: ContextMenuControllerState,
  index: number,
) {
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
}

interface KeyActions {
  state: ContextMenuControllerState;
  rootItems: readonly ControllerItem[];
  set: (next: Partial<ContextMenuControllerState>) => void;
  move: (step: 1 | -1) => void;
  select: () => boolean;
  close: () => void;
}

/** Apply a key press to the controller; returns true when it was handled. */
function applyKey(key: string, a: KeyActions): boolean {
  const { state } = a;
  switch (key) {
    case 'ArrowDown':
      a.move(1);
      return true;
    case 'ArrowUp':
      a.move(-1);
      return true;
    case 'Home':
      a.set({ activeIndex: getEnabledIndexes(state.items)[0] ?? -1 });
      return true;
    case 'End':
      a.set({ activeIndex: getEnabledIndexes(state.items).at(-1) ?? -1 });
      return true;
    case 'ArrowRight':
    case 'Enter':
    case ' ':
      return a.select();
    case 'ArrowLeft':
      if (state.path.length) {
        const path = state.path.slice(0, -1);
        const id = state.path.at(-1)!;
        const items = getListForPath(a.rootItems, path);
        a.set({ path, items, activeIndex: items.findIndex((i) => i.id === id) });
      } else a.close();
      return true;
    case 'Escape':
      a.close();
      return true;
    default:
      return false;
  }
}

interface MenuStore {
  getState: () => ContextMenuControllerState;
  set: (next: Partial<ContextMenuControllerState>) => void;
  subscribe: (run: (state: ContextMenuControllerState) => void) => () => void;
  destroy: () => void;
}

/** Create the observable state holder of a controller. */
function createStore(items: readonly ControllerItem[]): MenuStore {
  const subscribers = new Set<(state: ContextMenuControllerState) => void>();
  let destroyed = false;
  let state: ContextMenuControllerState = {
    open: false,
    x: 0,
    y: 0,
    activeIndex: -1,
    path: [],
    items,
  };
  return {
    getState: () => state,
    set(next) {
      if (destroyed) return;
      state = { ...state, ...next };
      for (const run of [...subscribers]) run(state);
    },
    subscribe(run) {
      subscribers.add(run);
      return () => void subscribers.delete(run);
    },
    /** Removes every subscriber; later calls do nothing. */
    destroy() {
      subscribers.clear();
      destroyed = true;
    },
  };
}

/** Open the menu at a point; false when the point is not finite. */
function openMenuAt(
  store: MenuStore,
  options: ContextMenuControllerOptions,
  x: number,
  y: number,
): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  store.set({
    open: true,
    x: Math.max(0, x),
    y: Math.max(0, y),
    path: [],
    items: options.items,
    activeIndex: getEnabledIndexes(options.items)[0] ?? -1,
  });
  return true;
}

/** Close the menu and reset the path to the root list. */
function closeMenu(store: MenuStore, options: ContextMenuControllerOptions): void {
  store.set({ open: false, path: [], activeIndex: -1, items: options.items });
}

/** Select an item: open its submenu, or run onSelect and optionally close. */
function handleItemSelect(
  store: MenuStore,
  options: ContextMenuControllerOptions,
  index: number,
): boolean {
  const state = store.getState();
  const item = state.items[index];
  if (!item || item.disabled) return false;
  if (item.children) {
    store.set({
      path: [...state.path, item.id],
      items: item.children,
      activeIndex: getEnabledIndexes(item.children)[0] ?? -1,
    });
    return true;
  }
  options.onSelect?.(item);
  if (options.closeOnSelect !== false) closeMenu(store, options);
  return true;
}

/** Move the active item one getEnabledIndexes step in a direction. */
function updateActiveIndex(
  store: MenuStore,
  options: ContextMenuControllerOptions,
  step: 1 | -1,
): void {
  const { items, activeIndex } = store.getState();
  const next = computeNextIndex(items, activeIndex, step, options.loop !== false);
  if (next !== undefined) store.set({ activeIndex: next });
}

/** Create the framework-agnostic context menu controller. */
export function createContextMenuController(
  options: ContextMenuControllerOptions,
) {
  const store = createStore(options.items);
  const uid = `war-ctx-${Math.random().toString(36).slice(2, 8)}`;
  const select = (index = store.getState().activeIndex) =>
    handleItemSelect(store, options, index);
  const close = () => closeMenu(store, options);
  return {
    getState: store.getState,
    subscribe: store.subscribe,
    openAt: (x: number, y: number) => openMenuAt(store, options, x, y),
    close,
    select,
    /** Applies a key; returns true when the controller handled it. */
    handleKey(key: string): boolean {
      const state = store.getState();
      if (!state.open) return false;
      return applyKey(key, {
        state,
        rootItems: options.items,
        set: store.set,
        move: (step) => updateActiveIndex(store, options, step),
        select: () => select(),
        close,
      });
    },
    getMenuProps: () => createMenuProps(uid, store.getState()),
    getItemProps: (index: number) => createItemProps(uid, store.getState(), index),
    destroy: store.destroy,
  };
}

export type ContextMenuController = ReturnType<
  typeof createContextMenuController
>;
