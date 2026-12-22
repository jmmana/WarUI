import type { WarElement } from '../../base/war-element.js';
import type { WarDropdownItem } from './dropdown-types.js';
import type { WarDropdown } from './war-dropdown.js';

/** Every private member the chain classes of the dropdown share. */
export interface WarDropdownHostInternals {
  loaded_: readonly WarDropdownItem[] | undefined;
  query: string;
  path: string[];
  active: string;
  source: readonly WarDropdownItem[];
  note: string;
  openSubmenu: (id: string, focusChild: boolean) => void;
  commit: (value: string, values: string[]) => Promise<boolean>;
  lastAction: string;
  recentIds: string[];
  save: () => void;
  scrolled: number;
  subTimer: number | undefined;
  parentsOf: (id: string, items?: readonly WarDropdownItem[], trail?: string[]) => string[];
  isChecked: (item: WarDropdownItem) => boolean;
  typeTimer: number | undefined;
  typed: string;
  highlighted: (item: WarDropdownItem) => unknown;
  mac: boolean;
  activate_: (id: string, focus?: boolean) => void;
  list: (items: readonly WarDropdownItem[], role: string, offset?: number, total?: number) => unknown;
  renderActions: (item: WarDropdownItem) => unknown;
  confirming: string;
  content_: (item: WarDropdownItem) => unknown;
  reachable: (item: WarDropdownItem) => boolean;
  entry: (item: WarDropdownItem, index: number, total: number) => unknown;
  label_: () => string;
  collapsed: string[];
  readonly handleListKeydown: (event: KeyboardEvent) => void;
  closeLevel: () => void;
  visibleItems: () => readonly WarDropdownItem[];
  activateItem: (item: WarDropdownItem | string) => Promise<void>;
  updateScrollToItem: (id: string) => void;
  direction: string;
  readonly internals: ElementInternals;
}

/** What the row renderers of the dropdown share while building one entry. */
export interface DropdownEntryContext {
  index: number;
  total: number;
  role: string;
  isOpen: boolean;
  isActive: boolean;
  click: (event: Event) => void;
  enter: () => void;
}

/** The element with its private members visible to the base classes. */
export type WarDropdownHost = Pick<WarDropdown, keyof WarDropdown> & WarDropdownHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getDropdownHost(element: WarElement): WarDropdownHost {
  return element as unknown as WarDropdownHost;
}
