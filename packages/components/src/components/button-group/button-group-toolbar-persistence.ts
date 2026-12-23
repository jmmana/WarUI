export const PATTERNS = [
  'none',
  'format',
  'segmented',
  'pager',
  'range',
] as const;



export type WarButtonGroupPattern = (typeof PATTERNS)[number];



export const PERSIST_STORAGES = ['local', 'session', 'none'] as const;


export type WarButtonGroupPersistStorage = (typeof PERSIST_STORAGES)[number];



export type WarButtonGroupToolbarState = 'expanded' | 'compact' | 'collapsed';



export type WarButtonGroupInteractionKind =
  | 'action'
  | 'select'
  | 'toggle'
  | 'menu'
  | 'shortcut'
  | 'typeahead'
  | 'roving'
  | 'page'
  | 'range'
  | 'split'
  | 'clear'
  | 'reset';



export interface WarButtonGroupOption {
  value: unknown;
  label?: string;
  disabled?: boolean;
  softDisabled?: boolean;
  pressed?: boolean;
  mixed?: boolean;
  tooltip?: string;
  badge?: string;
  badgeLabel?: string;
  shortcut?: string;
  href?: string;
  target?: string;
  priority?: number;
  section?: boolean;
  ariaCurrent?: string;
  data?: unknown;
  [key: string]: unknown;
}



export interface WarButtonGroupOptionFields {
  value?: string;
  label?: string;
  disabled?: string;
  softDisabled?: string;
  pressed?: string;
  mixed?: string;
  tooltip?: string;
  badge?: string;
  badgeLabel?: string;
  shortcut?: string;
  href?: string;
  target?: string;
  priority?: string;
  section?: string;
  ariaCurrent?: string;
  data?: string;
}



export interface WarButtonGroupSplitItem {
  value: unknown;
  label: string;
  disabled?: boolean;
  shortcut?: string;
  data?: unknown;
}



export interface WarButtonGroupDateRange {
  preset: string | null;
  start: string | null;
  end: string | null;
  valid: boolean;
  label?: string;
  data?: unknown;
}



export interface WarButtonGroupToolbarRule {
  id?: string;
  priority: number;
  minWidth?: number;
  maxWidth?: number;
  collapse?: 'overflow' | 'compact' | 'hide';
}



export interface WarButtonGroupPageChange {
  page: number;
  previousPage: number;
  totalPages: number;
}



export interface WarButtonGroupRangeChange {
  preset: string | null;
  start: string | null;
  end: string | null;
  valid: boolean;
  data: unknown;
}



export interface WarButtonGroupSplitSelect {
  value: unknown;
  label: string;
  remembered: boolean;
}



export interface WarButtonGroupRovingChange {
  index: number;
  value: unknown;
  total: number;
}



export interface WarButtonGroupShortcutEvent {
  key: string;
  combo: string;
  value: unknown;
  index: number;
  kind: 'shortcut' | 'typeahead';
}



export interface WarButtonGroupPersistEvent {
  action: 'load' | 'save' | 'clear';
  key: string;
  ok: boolean;
}
