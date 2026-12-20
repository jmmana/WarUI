import type { WarCollapse } from './war-collapse.js';

export type WarCollapseGroupMode = 'single' | 'multiple';
export type WarCollapseGroupVariant =
  'bordered' | 'separated' | 'flush' | 'card';
export interface WarCollapseGroupItem {
  key: string;
  label: string;
  content: string;
  disabled?: boolean;
  defaultOpen?: boolean;
}
export interface WarCollapseGroupChangeDetail {
  value: readonly string[];
  previous: readonly string[];
  source: 'property' | 'panel' | 'bulk' | 'search' | 'steps' | 'items';
}
export interface WarCollapseGroupOrderDetail {
  order: readonly string[];
  key: string;
}
export type WarCollapseGroupMatcher = (text: string, query: string) => boolean;

export interface Panel {
  key: string;
  element: WarCollapse;
}

export const same = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((key, index) => key === b[index]);

export const fold = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
