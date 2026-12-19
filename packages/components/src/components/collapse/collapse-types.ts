import { collapseThemes, collapseDensities, collapsePalettes } from './collapse-constants.js';

export type WarCollapseTheme = (typeof collapseThemes)[number];

export type WarCollapseDensity = (typeof collapseDensities)[number];

export type WarCollapsePalette = (typeof collapsePalettes)[number];

export type WarCollapseAnimation =
  'height' | 'fade' | 'slide' | 'scale' | 'none';

export type WarCollapseSource =
  | 'trigger'
  | 'method'
  | 'property'
  | 'hover'
  | 'focus'
  | 'hash'
  | 'outside'
  | 'keyboard'
  | 'reset';

export type WarCollapseAnnounceLevel = 'off' | 'brief' | 'verbose';

export type WarCollapseTextAlternative = 'none' | 'visible' | 'assistive';

export type WarCollapseMotion = 'auto' | 'reduce' | 'full';

export type WarCollapseSize = 'sm' | 'md' | 'lg';

/** One documented key, published for help screens. */
export interface WarCollapseKey {
  key: string;
  action: 'toggle' | 'close' | 'dismiss-tooltip';
  description: string;
}

/** Name, state and position of the disclosure, as exposed to assistive technology. */
export interface WarCollapseItemState {
  name: string;
  expanded: boolean;
  disabled: boolean;
  position: number | null;
  size: number | null;
}

/** A pointer-only action with its non-pointer equivalent. */
export interface WarCollapseAlternative {
  pointer: string;
  key: string;
  description: string;
}

export interface WarCollapseToggleDetail {
  open: boolean;
  previous: boolean;
  source: WarCollapseSource;
}

export interface ChangeSnapshot {
  name: string;
  open: boolean;
  disabled: boolean;
  loading: boolean;
  words: number;
}

export type Persist = typeof import('./features/persist.js');
