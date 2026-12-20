import { nothing } from 'lit';
import type { ActionStatus } from './group-behaviour.js';

/** Detail of `war-localechange`. */
export interface WarButtonGroupLocaleChange {
  locale: string;
  direction: 'ltr' | 'rtl';
}

export type WarButtonGroupMenu = 'overflow' | 'menu';

/** Detail of `war-menu-toggle`. */
export interface WarButtonGroupMenuToggle {
  open: boolean;
  source: WarButtonGroupMenu;
}

/** Detail of `war-overflow-change`. */
export interface WarButtonGroupOverflowChange {
  count: number;
}

/** Detail of `war-responsive-change`. */
export interface WarButtonGroupResponsiveChange {
  mode: 'wrap' | 'stack';
  active: boolean;
}

/** Why the selection changed. */
export type WarButtonGroupChangeSource =
  | 'click'
  | 'clear'
  | 'select-all'
  | 'invert'
  | 'reset'
  | 'api';

/** Detail of `war-change-request` and `war-change`. */
export interface WarButtonGroupChange {
  /** The single selected value, or `null` when nothing is selected. */
  value: unknown;
  values: unknown[];
  previous: unknown[];
  source: WarButtonGroupChangeSource;
  /** Index (among all buttons) of the first selected button, or -1. */
  index: number;
  indices: number[];
}

/** Detail of `war-action`. */
export interface WarButtonGroupAction {
  value: unknown;
  index: number;
  button: HTMLElement;
}

/** Argument of `actionHandler`. */
export interface WarButtonGroupActionContext extends WarButtonGroupAction {
  /** Aborted on timeout or when the group is removed. */
  signal: AbortSignal;
}

/** Detail of `war-action-settled`. */
export interface WarButtonGroupActionSettled extends WarButtonGroupAction {
  status: ActionStatus;
  error?: unknown;
}

/** Detail of `war-limit`. */
export interface WarButtonGroupLimit {
  kind: 'min' | 'max';
  limit: number;
  value: unknown;
}

/** Detail of `war-button-group-announce`. */
export interface WarButtonGroupAnnounce {
  message: string;
  level: 'off' | 'minimal' | 'normal' | 'verbose';
}

/** Detail of `war-button-group-key`. */
export interface WarButtonGroupKey {
  key: string;
  action: string;
  button?: HTMLElement;
}

/** Detail of `war-button-group-change-summary`. */
export interface WarButtonGroupChangeSummary {
  summary: string;
}
