import type { TemplateResult } from 'lit';

export type WarBreadcrumbTemplateResult = TemplateResult;

/** What a navigation is about to do. */
export interface WarBreadcrumbNavigation {
  item: WarBreadcrumbItem;
  index: number;
  href: string | undefined;
}

/** One step in a breadcrumb path, from its root to its current page. */
export interface WarBreadcrumbItem {
  label: string;
  href?: string;
  target?: string;
  rel?: string;
  current?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  icon?: string | Node;
  iconPosition?: 'before' | 'after';
  iconOnly?: boolean;
  shortLabel?: string;
  priority?: number;
  permission?: string;
  siblings?: WarBreadcrumbItem[];
  children?: WarBreadcrumbItem[];
  pinned?: boolean;
  id?: string;
  title?: string;
  tooltip?: string;
  truncate?: boolean;
  badge?: string | number;
  badgeColor?: 'neutral' | 'info' | 'success' | 'warning' | 'danger';
  hideZeroBadge?: boolean;
}
