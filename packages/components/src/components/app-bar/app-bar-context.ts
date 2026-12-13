import type { WarAppBar, WarAppBarCrumb } from './war-app-bar.js';

export interface WarAppBarPageMeta {
  pageTitle?: string;
  breadcrumbs?: readonly WarAppBarCrumb[];
  saveStatus?: WarAppBar['saveStatus'];
}

/** One complete route context; omitted fields clear the previous route's values. */
export function applyAppBarPageMeta(
  bar: WarAppBar,
  meta: WarAppBarPageMeta,
): void {
  bar.pageTitle = meta.pageTitle ?? '';
  bar.breadcrumbs = meta.breadcrumbs ?? [];
  bar.saveStatus = meta.saveStatus ?? '';
}
