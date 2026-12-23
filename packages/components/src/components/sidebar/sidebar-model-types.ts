export interface WarSidebarItem {
  id: string;
  label: string;
  href?: string;
  /** Section heading the item belongs to. */
  group?: string;
  /** Short text or emoji glyph; the `icon-{id}` slot replaces it. */
  icon?: string;
  image?: string;
  /** Rounds the image. */
  avatar?: boolean;
  /** Trailing text or count, for example "soon" or 12. */
  badge?: string | number;
  /** Status dot. */
  dot?: 'info' | 'success' | 'warning' | 'danger';
  /** Categorical colour slot, 1 to 6, from the theme palette. */
  color?: number;
  disabled?: boolean;
  hidden?: boolean;
  /** `divider` draws a line; `spacer` pushes the following items to the bottom. */
  type?: 'divider' | 'spacer';
  children?: readonly WarSidebarItem[];
  /** Children arrive from `loadChildren` on first expand. */
  lazy?: boolean;
  description?: string;
  tooltip?: string;
  loading?: boolean;
  /** 0 to 100. */
  progress?: number;
  error?: string;
  actions?: readonly WarSidebarAction[];
  /** Permission needed to use the item. */
  requires?: string;
  tags?: readonly string[];
  /** Label per language, for example `{ es: 'Inicio' }`. */
  labels?: Readonly<Record<string, string>>;
  /** Number shown after the label, formatted for the locale. */
  value?: number;
  currency?: string;
  unit?: string;
  date?: string | number | Date;
}

export interface WarSidebarAction {
  id: string;
  label: string;
  icon?: string;
  /** Key combination hint, for example "mod+n". */
  shortcut?: string;
}

export interface WarSidebarRoute {
  path: string;
  label?: string;
  icon?: string;
  group?: string;
  requires?: string;
  hidden?: boolean;
  children?: readonly WarSidebarRoute[];
}

/** Saved user choices; every field is optional so old data stays readable. */
export interface WarSidebarState {
  collapsed?: boolean;
  pinned?: boolean;
  width?: number;
  expanded?: string[];
  closedGroups?: string[];
  favorites?: string[];
  recent?: string[];
  usage?: Record<string, number>;
  order?: string[];
  hidden?: string[];
  renamed?: Record<string, string>;
  read?: string[];
  promoDismissed?: boolean;
  tourSeen?: boolean;
  version?: number;
}
