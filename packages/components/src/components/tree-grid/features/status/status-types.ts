import type { TemplateResult } from 'lit';
import type { WarTreeGrid } from '../../war-tree-grid.js';

export interface StatusPanelContext {
  api: WarTreeGrid['api'];
  values: Readonly<Record<string, string>>;
}

export interface StatusPanel {
  id: string;
  label?: string;
  align?: 'start' | 'center' | 'end';
  render?: (context: StatusPanelContext) => string | TemplateResult;
  /** Subscribe to events; the returned function runs on destroy. */
  onInit?: (api: WarTreeGrid['api'], update: () => void) => (() => void) | void;
}

export interface StatusBarConfig {
  panels?: readonly (StatusPanel | string)[];
  aggregateColumn?: string;
  debounceMs?: number;
  ariaLabel?: string;
}

export interface TreeStatusProps {
  statusBar?: boolean | StatusBarConfig;
}

export const TREE_STATUS_BUILTINS = [
  'total',
  'visible',
  'filtered',
  'selected',
  'sum',
  'avg',
  'loading',
] as const;

export interface Snapshot {
  total: number;
  visible: number;
  filtered: number;
  selected: number;
  sum: number | undefined;
  avg: number | undefined;
  loading: boolean;
}
