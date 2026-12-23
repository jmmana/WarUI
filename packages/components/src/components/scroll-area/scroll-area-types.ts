import type { WarScrollAreaAxis } from './scroll-area-core.js';

export type WarScrollAreaOrientation = 'vertical' | 'horizontal' | 'both';

export type WarScrollAreaOverflow = 'auto' | 'scroll' | 'hidden';

export type WarScrollAreaGutter = 'auto' | 'stable' | 'both';

export type WarScrollAreaScrollbar = 'custom' | 'native' | 'auto';

export type WarScrollAreaVisibility =
  'auto' | 'always' | 'hover' | 'scroll' | 'never';

export type WarScrollAreaVariant = 'overlay' | 'classic' | 'minimal' | 'hidden';

export type WarScrollAreaSize = 'sm' | 'md' | 'lg';

export type WarScrollAreaColor = 'neutral' | 'primary' | 'accent';

export type WarScrollAreaTheme = 'auto' | 'light' | 'dark';

export type WarScrollAreaTrackClick = 'page' | 'jump';

export type WarScrollAreaChain = 'auto' | 'none' | 'parent';

export type WarScrollAreaOverscroll = 'auto' | 'contain' | 'none';

export type WarScrollAreaPrintMode = 'expand' | 'clip' | 'hide';

export type WarScrollAreaEasing = 'linear' | 'ease-out' | 'ease-in-out';

export type WarScrollAreaAnchor = 'auto' | 'none' | 'bottom';

export type WarScrollAreaSnap = 'none' | 'proximity' | 'mandatory';

export type WarScrollAreaMomentum = 'native' | 'custom' | 'none';

export type WarScrollAreaShadows = 'auto' | 'shadow' | 'fade' | 'none';

export type WarScrollAreaEdgeFeedback = 'none' | 'glow' | 'stretch';

export type WarScrollAreaEdge = 'top' | 'bottom' | 'start' | 'end';

export type WarScrollAreaCommand =
  'up' | 'down' | 'start' | 'end' | 'page-up' | 'page-down' | 'top' | 'bottom';

export interface WarScrollAreaMarker {
  /** Pixel offset inside the content, or a 0-1 share of it. */
  at: number;
  label?: string;
  color?: string;
}

export interface WarScrollAreaScrollOptions {
  top?: number;
  /** Measured from the inline start in both directions. */
  left?: number;
  behavior?: ScrollBehavior;
}

export interface WarScrollAreaElementOptions {
  block?: 'start' | 'center' | 'end' | 'nearest';
  inline?: 'start' | 'center' | 'end' | 'nearest';
  offset?: number;
  behavior?: ScrollBehavior;
}

export interface WarScrollAreaMetrics {
  scrollWidth: number;
  scrollHeight: number;
  clientWidth: number;
  clientHeight: number;
}

export interface WarScrollAreaScrollState {
  top: number;
  left: number;
  maxTop: number;
  maxLeft: number;
  progressX: number;
  progressY: number;
  atTop: boolean;
  atBottom: boolean;
  atStart: boolean;
  atEnd: boolean;
  overflowX: boolean;
  overflowY: boolean;
}

export interface WarScrollAreaEdgeDetail {
  edge: WarScrollAreaEdge;
}

export type WarScrollAreaTooltipFormat = (
  progress: number,
  state: WarScrollAreaScrollState,
) => string;

export const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
};

export interface WarScrollAreaOverflowDetail {
  x: boolean;
  y: boolean;
}

export interface WarScrollAreaDragDetail {
  axis: WarScrollAreaAxis;
}

export interface WarScrollAreaStateDetail {
  state: 'idle' | 'hover' | 'scrolling' | 'dragging';
}

export interface WarScrollAreaPinDetail {
  pinned: boolean;
}

export interface WarScrollAreaSnapDetail {
  index: number;
}

export interface WarScrollAreaWindowDetail {
  top: number;
  height: number;
}

export interface WarScrollAreaOverscrollDetail {
  edge: WarScrollAreaEdge;
  active: boolean;
}

export interface WarScrollAreaKeyDetail {
  command: WarScrollAreaCommand;
}

export interface WarScrollAreaZoomDetail {
  zoom: number;
}
