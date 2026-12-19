import type { WarDropdownItem } from '../dropdown/war-dropdown.js';
import type { WarSplitButton } from './war-split-button.js';

export interface WarSplitButtonControllerOptions {
  items: readonly WarDropdownItem[];
  label?: string;
  onSelect?: (item: WarDropdownItem) => void;
  onPrimary?: () => void;
}
export interface WarSplitButtonControllerState {
  open: boolean;
  active: number;
}

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/**
 * The state, keyboard and ARIA of a split button without any markup, for
 * custom renderers.
 */
/** Applies a state patch and notifies subscribers when any field changes. */
function createHeadlessSetter(state: WarSplitButtonControllerState, listeners: Set<(s: WarSplitButtonControllerState) => void>) {
  return (patch: Partial<WarSplitButtonControllerState>) => {
      if (
        Object.entries(patch).every(
          ([key, value]) =>
            state[key as keyof WarSplitButtonControllerState] === value,
        )
      )
        return;
      Object.assign(state, patch);
      for (const listener of listeners) listener({ ...state });
  };
}

/** Builds primary, trigger, and item ARIA/event prop getters for the headless controller. */
function createHeadlessPropGetters(options: WarSplitButtonControllerOptions, state: WarSplitButtonControllerState, toggle: () => void, select: (index?: number) => void) {
  return {
    getPrimaryProps: () => ({
      type: 'button' as const,
      onClick: () => options.onPrimary?.(),
    }),
    getTriggerProps: () => ({
      type: 'button' as const,
      'aria-haspopup': 'menu' as const,
      'aria-expanded': state.open,
      'aria-label': `More options: ${options.label ?? 'menu'}`,
      onClick: () => toggle(),
    }),
    getItemProps: (index: number) => ({
      role: 'menuitem' as const,
      tabIndex: state.active === index ? 0 : -1,
      onClick: () => select(index),
    }),
  };
}

export function createSplitButtonController(
  options: WarSplitButtonControllerOptions,
) {
  const state: WarSplitButtonControllerState = { open: false, active: 0 };
  const listeners = new Set<(s: WarSplitButtonControllerState) => void>();
  const enabled = () => options.items.filter((item) => !item.disabled);
  const set = createHeadlessSetter(state, listeners);
  const controller = {
    getState: () => ({ ...state }),
    subscribe(listener: (s: WarSplitButtonControllerState) => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    open: () => set({ open: true, active: 0 }),
    close: () => set({ open: false }),
    toggle: () => (state.open ? controller.close() : controller.open()),
    select(index = state.active) {
      const item = enabled()[index];
      if (!item) return;
      controller.close();
      options.onSelect?.(item);
    },
    ...createHeadlessPropGetters(options, state, () => controller.toggle(), (index) => controller.select(index)),
    /** Returns `true` when the key was used. */
    onKeyDown(key: string): boolean {
      const count = enabled().length;
      if (!state.open) {
        if (key !== 'ArrowDown') return false;
        controller.open();
        return true;
      }
      if (key === 'Escape') controller.close();
      else if (key === 'ArrowDown') set({ active: (state.active + 1) % count });
      else if (key === 'ArrowUp')
        set({ active: (state.active + count - 1) % count });
      else if (key === 'Home') set({ active: 0 });
      else if (key === 'End') set({ active: count - 1 });
      else if (key === 'Enter' || key === ' ') controller.select();
      else return false;
      return true;
    },
  };
  return controller;
}

/** Test driver for a `war-split-button`. */
export function createSplitButtonDriver(element: WarSplitButton) {
  const part = (name: string) =>
    element.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`);
  const entries = () => [
    ...(element.shadowRoot?.querySelectorAll<HTMLElement>('[part~="item"]') ??
      []),
  ];
  return {
    async clickPrimary() {
      part('primary-button')?.click();
      await element.updateComplete;
    },
    async openMenu() {
      await element.show();
      await element.updateComplete;
    },
    async closeMenu() {
      await element.hide();
    },
    itemIds: () => entries().map((node) => node.dataset['id'] ?? ''),
    async selectItem(id: string) {
      await this.openMenu();
      entries()
        .find((node) => node.dataset['id'] === id)
        ?.click();
      await element.updateComplete;
    },
  };
}

/** Server markup: the entries are `war-menu-item` children. */
export function renderWarSplitButtonSsr(
  label: string,
  items: readonly Pick<WarDropdownItem, 'id' | 'label'>[],
): string {
  const entries = items
    .map(
      (item) =>
        `<war-menu-item item-id="${escape(item.id)}">${escape(item.label)}</war-menu-item>`,
    )
    .join('');
  return `<war-split-button label="${escape(label)}">${entries}</war-split-button>`;
}
