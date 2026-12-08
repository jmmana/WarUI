export interface WarTabsItem {
  /** Stable key. Numbers and objects (see `valueField`) are accepted. */
  value: string | number | Record<string, unknown>;
  label: string;
  /** Plain text panel content, used when no child is slotted. */
  content?: string;
  disabled?: boolean;
  hidden?: boolean;
  /** Why the tab is disabled or locked. */
  reason?: string;
  badge?: number | string;
  dot?: boolean;
  icon?: string;
  avatar?: string;
  iconOnly?: boolean;
  tooltip?: string;
  description?: string;
  modified?: boolean;
  /** Renders the tab as a link. */
  href?: string;
  closable?: boolean;
  pinned?: boolean;
  /** Cannot be moved by reordering. */
  fixed?: boolean;
  group?: string;
  width?: string;
  loading?: boolean;
  error?: string;
  errorCount?: number;
  completed?: boolean;
  keepAlive?: boolean;
  /** Permission the host must grant in `permissions`. */
  permission?: string;
  /** Keys of shared panel state this panel follows. */
  link?: string[];
  date?: string | number | Date;
  amount?: number;
  /** Sanctioned `Intl` unit of `amount`, such as `kilometer`. */
  unit?: string;
  currency?: string;
}

export type WarTabsCause =
  'pointer' | 'keyboard' | 'api' | 'url' | 'storage' | 'removed' | 'history';

export interface WarTabsChangeDetail {
  value: string;
  previousValue: string;
  index: number;
  cause: WarTabsCause;
  /** True when code, not the user, asked for the change. */
  programmatic: boolean;
}

export interface WarTabsGroup {
  id: string;
  label: string;
  /** Palette slot from 1 to 8. */
  color?: number;
  collapsed?: boolean;
}

export interface WarTabsAdapter {
  toModel(source: unknown): WarTabsItem[];
  fromModel?(items: WarTabsItem[]): unknown;
}

export interface WarTabsState {
  value: string;
  tabs: { value: string; label: string; disabled: boolean; hidden: boolean }[];
  layout: 'tabs' | 'accordion' | 'select';
  closed: string[];
  history: string[];
}

export interface WarTabsEventMap {
  'war-change': CustomEvent<WarTabsChangeDetail>;
  'war-value-change': CustomEvent<string>;
  'war-beforechange': CustomEvent<WarTabsChangeDetail>;
  'war-close': CustomEvent<{ value: string }>;
  'war-add': CustomEvent<{ item: WarTabsItem }>;
  'war-reorder': CustomEvent<{ value: string; from: number; to: number }>;
  'war-rename': CustomEvent<{ value: string; label: string }>;
  'war-error': CustomEvent<{ source: string; message: string }>;
}

/** Stable text key of a tab value. */
export function tabKey(value: WarTabsItem['value'], valueField = 'id'): string {
  if (typeof value !== 'object') return String(value);
  const field = value?.[valueField];
  return typeof field === 'string' || typeof field === 'number'
    ? String(field)
    : JSON.stringify(value);
}

/** Brand values accepted by `brand`; see `createTheme` in the themes package. */
export interface WarTabsBrand {
  color: string;
  radius?: string;
  font?: string;
  scheme?: 'light' | 'dark';
}
