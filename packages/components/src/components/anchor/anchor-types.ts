import { type WarAnchorItem } from './anchor-model.js';

export type WarAnchorBehavior = 'smooth' | 'instant';

export type WarAnchorEasing = 'linear' | 'ease-out' | 'ease-in-out';

export type WarAnchorHistoryMode = 'replace' | 'push';

export type WarAnchorRouterMode = 'hash' | 'none';

export type WarAnchorDuplicatePolicy = 'first' | 'last';

export type WarAnchorOrientation = 'vertical' | 'horizontal';

export type WarAnchorVariant = 'default' | 'pills' | 'underline' | 'plain';

export type WarAnchorSize = 'sm' | 'md' | 'lg';

export type WarAnchorDensity = 'compact' | 'comfortable' | 'spacious';

export type WarAnchorIndicator = 'bar' | 'dot' | 'none';

export type WarAnchorTheme = 'auto' | 'light' | 'dark' | 'high-contrast';

export type WarAnchorMotion = 'auto' | 'reduce' | 'full';

export type WarAnchorPlural = Partial<Record<Intl.LDMLPluralRule, string>>;

export type WarAnchorAdapter = (raw: unknown, index: number) => WarAnchorItem;

export interface WarAnchorChangeDetail {
  value: string;
  values: string[];
}

export interface WarAnchorNavigateDetail {
  id: string;
  href: string;
}

export interface WarAnchorState {
  active: string;
  values: string[];
  count: number;
  progress: number;
  read: string[];
  collapsed: boolean;
}
