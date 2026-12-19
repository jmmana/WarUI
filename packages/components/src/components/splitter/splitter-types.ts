import type { WarSplitterPane } from './splitter-model.js';

export type WarSplitterOrientation = 'horizontal' | 'vertical' | 'auto';

export type WarSplitterCause =
  | 'api'
  | 'pointer'
  | 'keyboard'
  | 'button'
  | 'dblclick'
  | 'container'
  | 'undo'
  | 'link';

export interface WarSplitterLayout {
  sizes: string[];
  collapsed: number[];
  hidden: number[];
  order: number[];
}

export interface WarSplitterState {
  orientation: 'horizontal' | 'vertical';
  pixels: number[];
  percent: number[];
  collapsed: number[];
  hidden: number[];
  order: number[];
  maximized: number;
  dragging: boolean;
}

export interface WarSplitterBreakpoint {
  orientation?: 'horizontal' | 'vertical';
  hide?: number[];
}

export interface WarSplitterPreset {
  name: string;
  sizes: string[];
  collapsed?: number[];
}

export interface Info {
  /** Position in the source order. */
  key: number;
  element: HTMLElement | null;
  data: WarSplitterPane;
}
