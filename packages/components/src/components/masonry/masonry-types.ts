import type { MasonryHost } from './masonry-host.js';
import type { WarMasonry } from './war-masonry.js';

export interface WarMasonryItemData {
  id: string | number;
  title?: string;
  body?: string;
  /** Fixed height in pixels; otherwise the content decides. */
  height?: number;
  group?: string;
  span?: number;
  /** Explicit first track, zero based. */
  column?: number;
  order?: number;
  aspectRatio?: number;
  /** Shown but not confirmed yet. */
  pending?: boolean;
  [field: string]: unknown;
}

export interface WarMasonryGeometry {
  key: string;
  x: number;
  y: number;
  width: number;
  height: number;
  column: number;
  span: number;
}

export interface WarMasonrySnapshot {
  order: string[];
  filter: string;
  sortBy: string;
}

export type Animatable = HTMLElement & {
  animate?: (
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions,
  ) => Animation;
};

/** Another masonry instance this one mirrors scroll/layout with. */
export type WarMasonryPeer = WarMasonry;

export type MasonryRunView = {
  container: HTMLElement;
  horizontal: boolean;
  rtl: boolean;
  width: number;
  gaps: ReturnType<MasonryHost['effectiveGap']>;
  sequence: ReturnType<MasonryHost['sequence']>;
  total: number;
  full: ReturnType<MasonryHost['everyItem']>;
};
export type MasonryRunGrid = { spans: number[]; tracks: number; trackSize: number };
export type MasonryRunPacked = NonNullable<ReturnType<MasonryHost['packNow']>>;
export type MasonryRunMove = {
  element: HTMLElement;
  from?: { x: number; y: number };
  to: { x: number; y: number };
};

