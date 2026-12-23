import type { WarTooltipPositionDetail } from './tooltip-integration.js';
import type { WarTooltip } from './war-tooltip.js';

export type WarTooltipCause =
  | 'property'
  | 'api'
  | 'hover'
  | 'focus'
  | 'click'
  | 'touch'
  | 'longpress'
  | 'escape'
  | 'outside'
  | 'scroll'
  | 'activation'
  | 'truncation'
  | 'target'
  | 'collision';

export interface WarTooltipVisibilityDetail {
  open: boolean;
  cause: WarTooltipCause;
  target: HTMLElement | null;
}

export interface WarTooltipStats {
  opens: number;
  byCause: Partial<Record<WarTooltipCause, number>>;
}

export interface WarTooltipInteractionDetail {
  cause: WarTooltipCause;
  opens: number;
}

export interface WarTooltipState {
  open: boolean;
  requestedOpen: boolean;
  content: string;
  target: HTMLElement | null;
  position: WarTooltipPositionDetail | null;
  dataState: 'ready' | 'loading' | 'empty' | 'invalid' | 'partial';
  paused: boolean;
  compact: boolean;
  materialised: boolean;
  summary: {
    total: number;
    shown: number;
    hidden: number;
    invalid: number;
    method: 'none' | 'head' | 'stride' | 'extremes';
  } | null;
  error: {
    source: 'renderer' | 'template' | 'formatter' | 'loader' | 'handler';
    message: string;
    count: number;
    tripped: boolean;
  } | null;
}

export type WarTooltipType = WarTooltip['type'];

export type WarTooltipFormat = WarTooltip['format'];

export interface WarTooltipRule {
  key: string;
  value: string | number | boolean;
  content: string;
}

export interface TouchPress {
  id: number;
  x: number;
  y: number;
  opened: boolean;
}
