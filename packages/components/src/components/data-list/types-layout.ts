import type { WarDataListFormatters } from './i18n.js';
import type { WarDataListItem, WarDataListTemplateResult, WarDataListAccessor, WarDataListItemTemplate } from './types-source.js';

export type WarDataListLayoutName = 'list' | 'grid' | 'masonry' | (string & {});

export type WarDataListDensity = 'compact' | 'comfortable' | 'spacious';

export type WarDataListDividers = 'none' | 'full' | 'inset' | 'custom';

export type WarDataListSizeMode = 'fixed' | 'variable';

export type WarDataListSkeletonShape = 'line' | 'avatar-line' | 'card';

export type WarDataListErrorPlacement = 'replace' | 'inline' | 'banner';

export type WarDataListMediaLoading = 'lazy' | 'eager';

export interface WarDataListTemplateContext {
  item: WarDataListItem;
  index: number;
  first: boolean;
  last: boolean;
  even: boolean;
  odd: boolean;
  layout?: WarDataListLayoutName;
  fmt?: WarDataListFormatters;
  locale?: string;
  dir?: 'ltr' | 'rtl';
}

export interface WarDataListHeaderContext {
  total: number;
  visibleCount: number;
  layout: WarDataListLayoutName;
}

export type WarDataListHeaderTemplate = (
  context: WarDataListHeaderContext,
) => WarDataListTemplateResult | string;

export interface WarDataListDividerContext {
  previous: WarDataListItem;
  next: WarDataListItem;
}

export type WarDataListDividerTemplate = (
  context: WarDataListDividerContext,
) => WarDataListTemplateResult | string;

export interface WarDataListEmptyContext {
  reason: string;
  query: unknown;
}

export type WarDataListEmptyTemplate = (
  context: WarDataListEmptyContext,
) => WarDataListTemplateResult | string;

export interface WarDataListSkeletonContext {
  index: number;
  layout: WarDataListLayoutName;
}

export type WarDataListSkeletonTemplate = (
  context: WarDataListSkeletonContext,
) => WarDataListTemplateResult | string;

export interface WarDataListItemSlots {
  avatar?: WarDataListAccessor;
  media?: WarDataListAccessor;
  title?: WarDataListAccessor;
  subtitle?: WarDataListAccessor;
  meta?: WarDataListAccessor;
  actions?: WarDataListAccessor;
}

export type WarDataListSizeValue =
  number | ((item: WarDataListItem, index: number) => number);

export interface WarDataListGridOptions {
  columns?: number;
  minTileWidth?: number;
  gap?: number;
  tileAspectRatio?: number;
}

export interface WarDataListMasonryOptions {
  columns?: number;
  minColumnWidth?: number;
  gap?: number;
  placement?: 'shortest' | 'sequential';
}

export interface WarDataListTemplateDefinition {
  render: WarDataListItemTemplate;
  sizeHint?: number;
  layouts?: WarDataListLayoutName[];
}

export interface WarDataListResponsiveLayout {
  breakpoints: { minWidth: number; layout: WarDataListLayoutName }[];
  basis?: 'host' | 'viewport';
}

export interface WarDataListLayoutToggle {
  options: WarDataListLayoutName[];
}

export type WarDataListLayoutReason =
  'responsive' | 'user' | 'api' | 'restore' | 'property';

export interface WarDataListLayoutChange {
  previous: WarDataListLayoutName;
  layout: WarDataListLayoutName;
  reason: WarDataListLayoutReason;
}

export interface WarDataListStateStorage {
  key: string;
  adapter?: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
  };
}

export interface WarDataListTransitions {
  duration?: number;
  easing?: string;
  maxAnimatedItems?: number;
}

export interface WarDataListLayoutStrategy {
  measure?(width: number, count: number): { columns: number; gap: number };
  place?(index: number, columns: number): { column: number; row: number };
  navigate?(
    index: number,
    key: string,
    columns: number,
    count: number,
  ): number | undefined;
  role?: 'list' | 'grid' | 'none';
}
