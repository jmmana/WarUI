/** Snapshot of the mega menu state returned by getState. */
export interface WarMegaMenuState {
  open: string;
  tab: string;
  pinned: string[];
  collapsed: boolean;
  mobileOpen: boolean;
  drill: string;
  visible: string[];
  overflow: string[];
  version: number;
}
