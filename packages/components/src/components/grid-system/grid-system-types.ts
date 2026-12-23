export interface WarGridSystemCell {
  id: string | number;
  text?: string;
  /** Columns to span, optionally per breakpoint: `12 md:6 lg:4`. */
  span?: string | number;
  rowSpan?: string | number;
  start?: number;
  end?: number;
  offset?: string | number;
  area?: string;
  order?: string | number;
  hideBelow?: string;
  showAbove?: string;
  alignSelf?: string;
  aspectRatio?: number;
  tooltip?: string;
  sticky?: boolean;
  spacer?: boolean;
  divider?: boolean;
}

export interface WarGridSystemLayout {
  order: string[];
  cells: { key: string; span: number; rowSpan: number }[];
}

export const CONTAINERS: Record<string, string> = {
  sm: '540px',
  md: '720px',
  lg: '960px',
  xl: '1140px',
};

export type Masonry = typeof import('./features/masonry.js');

/** What the lazily loaded animation feature exports. */
export type Animate = typeof import('./features/animate.js');
