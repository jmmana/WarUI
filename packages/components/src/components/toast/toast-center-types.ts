import type { WarToastHistoryEntry } from './toast-history.js';

export type WarToastCenterPlacement = 'inline' | 'popover' | 'drawer';

export type WarToastCenterGroupBy = 'none' | 'day' | 'type';

export interface Row {
  kind: 'group' | 'entry';
  key: string;
  label?: string;
  entry?: WarToastHistoryEntry;
}
