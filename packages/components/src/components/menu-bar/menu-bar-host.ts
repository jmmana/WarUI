import type { WarContextMenu } from '../context-menu/war-context-menu.js';
import type { WarMenuBarItem } from './menu-bar-types.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarMenuBar } from './war-menu-bar.js';

/** Every private member the chain classes of the menu-bar share. */
export interface MenuBarHostInternals {
  lastPointer: "touch" | "pointer";
  fire: (name: string, detail: unknown, cancelable?: boolean) => boolean;
  swipe: { x: number; y: number; edge: boolean; id: number; } | undefined;
  menuOf: (id: string) => WarContextMenu | null;
  opened: string;
  armed: readonly string[];
  mac: boolean;
  readonly counts: Record<string, number>;
  persist: () => void;
  walk: (items?: readonly WarMenuBarItem[], trail?: string[]) => { item: WarMenuBarItem; trail: string[]; }[];
  defaults: Record<string, boolean> | undefined;
  recording: ((shortcut: string) => void) | undefined;
  split: () => { shown: WarMenuBarItem[]; rest: WarMenuBarItem[]; };
  focused: string;
  narrow: boolean;
  isCurrent: (item: WarMenuBarItem) => boolean;
  renders: number;
  permitted: (items?: readonly WarMenuBarItem[]) => WarMenuBarItem[];
  hiddenCount: number;
  low: boolean;
  readonly widths: Map<string, number>;
  step: (by: number, absolute?: number | undefined) => void;
  triggers: () => HTMLElement[];
  previousFocus: HTMLElement | undefined;
  readonly localize: LocalizeController;
  completed: (item: WarMenuBarItem) => void;
  noteInput: (event: PointerEvent) => void;
  hoverTimer: number | undefined;
  text: (key: string) => string;
  readonly onKey: (event: KeyboardEvent) => void;
  measure: () => void;
  offscreen: boolean;
  lastScroll: number;
  swipeStart: (event: PointerEvent) => void;
  swipeEnd: (event: PointerEvent) => void;
  readonly onGlobalKey: (event: KeyboardEvent) => void;
  restore: () => void;
}

/** The element with its private members visible to the base classes. */
export type MenuBarHost = Pick<WarMenuBar, keyof WarMenuBar> & MenuBarHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getMenuBarHost(element: WarElement): MenuBarHost {
  return element as unknown as MenuBarHost;
}
