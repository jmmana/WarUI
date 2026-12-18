import type { WarFabAction } from '../fab/war-fab.js';

export type WarSpeedDialColorIntent =
  'default' | 'primary' | 'accent' | 'danger';
/** One action; `color` accents its button. */
export interface WarSpeedDialAction extends WarFabAction {
  color?: WarSpeedDialColorIntent;
}
export type WarSpeedDialDirectionName = 'up' | 'down' | 'left' | 'right';
export type WarSpeedDialCorner =
  'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
export type WarSpeedDialShape = 'circle' | 'rounded' | 'square';
export type WarSpeedDialAlign = 'start' | 'center' | 'end';
export interface WarSpeedDialResponsiveRule {
  minWidth?: number;
  maxWidth?: number;
  direction: WarSpeedDialDirectionName;
}
export interface WarSpeedDialSelectDetail {
  id: string;
  label: string;
  action: WarSpeedDialAction;
}
export interface WarSpeedDialToggleDetail {
  open: boolean;
}
export interface WarSpeedDialHistoryEntry {
  type: 'open' | 'close' | 'select';
  id: string;
}
export interface WarSpeedDialBox {
  top: number;
  left: number;
  bottom: number;
  right: number;
  width: number;
  height: number;
}
