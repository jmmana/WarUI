import type { TemplateResult } from 'lit';
import { carouselMediaCss } from './carousel-styles.js';
import type { WarCarouselItem } from './carousel-model.js';

export type WarCarouselOrientation = 'horizontal' | 'vertical';

export type WarCarouselPagination =
  | 'bullets'
  | 'pill'
  | 'bars'
  | 'lines'
  | 'numbers'
  | 'fraction'
  | 'progress'
  | 'story'
  | 'tabs'
  | 'none';

export type WarCarouselArrowPlacement =
  'overlay' | 'outside' | 'bottom' | 'pill';

export type WarCarouselArrowVariant = 'circle' | 'square' | 'plain' | 'scrim';

export type WarCarouselIndicator = 'none' | 'bar' | 'ring';

export type WarCarouselInactive = 'none' | 'dim' | 'blur' | 'scale';

export type WarCarouselCaptions = 'none' | 'overlay' | 'below' | 'drawer';

export interface WarCarouselState {
  index: number;
  count: number;
  page: number;
  pages: number;
  playing: boolean;
  moving: boolean;
  progress: number;
  canPrev: boolean;
  canNext: boolean;
}

export interface WarCarouselIssue {
  type: 'missing-alt' | 'missing-label' | 'fast-autoplay' | 'empty';
  index?: number;
  message: string;
}

export type WarCarouselRenderer = (
  item: WarCarouselItem,
  index: number,
) => TemplateResult | string | Node;

export const INTERACTIVE = 'input,select,textarea,[contenteditable],video,audio';
export const lightSheets = new WeakMap<Node, CSSStyleSheet>();

export const lightCss = carouselMediaCss(
  '[data-war-carousel] > [data-war-slide]',
  (attribute) => `[data-war-carousel][${attribute}] > [data-war-slide]`,
);
