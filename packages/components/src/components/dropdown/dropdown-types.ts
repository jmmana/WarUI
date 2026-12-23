export interface WarDropdownItem {
  id: string;
  label: string;
  value?: string;
  data?: unknown;
  type?: 'item' | 'checkbox' | 'switch' | 'radio' | 'separator' | 'label';
  radioGroup?: string;
  checked?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  href?: string;
  target?: string;
  icon?: string;
  shortcut?: string;
  description?: string;
  meta?: string;
  badge?: string;
  tooltip?: string;
  tone?: 'danger' | 'primary' | 'muted';
  keywords?: readonly string[];
  keepOpen?: boolean;
  /** Child items open as a submenu. */
  children?: readonly WarDropdownItem[];
  /** Section heading for items that share a group. */
  group?: string;
  pinned?: boolean;
  /** Danger styling, the same as `tone: 'danger'`. */
  destructive?: boolean;
  /** Marked as the current choice without being a checkbox or radio. */
  selected?: boolean;
  /** Asked before the item runs, by elements that guard actions. */
  confirmMessage?: string;
  hidden?: boolean;
  /** Secondary actions beside the item, such as rename or delete. They never replace the main action. */
  actions?: readonly WarDropdownItemAction[];
}
export interface WarDropdownItemAction {
  id: string;
  label: string;
  icon?: string;
  /** Asks again before running: the button turns into a confirmation. */
  confirmMessage?: string;
  tone?: 'danger';
}
export type WarDropdownLayout = 'list' | 'drilldown' | 'cascade' | 'tree';
export type WarDropdownIndicator = 'check' | 'bar' | 'dot';
export type WarDropdownSurface = 'raised' | 'flat' | 'glass';
export interface WarDropdownSelectDetail {
  id: string;
  value: string;
  item: WarDropdownItem;
  path: string[];
}
export interface WarDropdownState {
  open: boolean;
  placement: string;
  loading: boolean;
  error: string;
  step: number;
  pinned: boolean;
  active: string;
  values: string[];
  query: string;
  visible: number;
}
