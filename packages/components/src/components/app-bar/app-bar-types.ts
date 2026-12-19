export interface WarAppBarEntry {
  id: string;
  label: string;
  href?: string;
  icon?: string;
  description?: string;
}

export interface WarAppBarAction extends WarAppBarEntry {
  badge?: number;
  dot?: boolean;
  /** Higher values stay visible longer on narrow bars. */
  priority?: number;
}

export interface WarAppBarCrumb {
  label: string;
  href?: string;
}

export interface WarAppBarUser {
  name: string;
  email?: string;
  avatar?: string;
}

export interface WarAppBarState {
  scrolled: boolean;
  hidden: boolean;
  isNarrow: boolean;
  drawerOpen: boolean;
  searchOpen: boolean;
  active: string;
  selection: number;
}
