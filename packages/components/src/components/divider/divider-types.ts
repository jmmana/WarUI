import { ANNOUNCE_LEVELS, TEXT_ALTERNATIVES, MOTIONS, ORIENTATIONS, LINE_STYLES, INSETS, SPACINGS } from './divider-constants.js';

export type WarDividerAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];

export type WarDividerTextAlternative = (typeof TEXT_ALTERNATIVES)[number];

export type WarDividerMotion = (typeof MOTIONS)[number];

/** One documented key of the divider; published for help screens. */
export interface WarDividerKeyBinding {
  /** Key name as in `KeyboardEvent.key`, with Space written as `Space`. */
  key: string;
  /** Stable action id reported in `war-divider-key`. */
  action: 'toggle' | 'action' | 'dismiss-tooltip' | 'move-focus';
  /** Control that owns the key. */
  control: 'toggle' | 'action' | 'tooltip' | 'any';
  /** Help text for the key. */
  description: string;
}

/** Pointer-only behaviour and the keyboard or button path that replaces it. */
export interface WarDividerKeyboardAlternative {
  pointer: string;
  alternative: string;
  control: 'toggle' | 'action' | 'tooltip';
}

export interface WarDividerItem {
  label?: string;
  tone?: string;
  /** Hidden items are not rendered and not counted in `aria-setsize`. */
  hidden?: boolean;
}

/** Item as exposed to assistive technology. */
export interface WarDividerItemState {
  name: string;
  position: number;
  size: number;
  tone: string | undefined;
}

export type WarDividerLabelPosition = 'start' | 'center' | 'end';

export type WarDividerLabelOrientation = 'upright' | 'rotated';

export type WarDividerOffset = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type WarDividerOrientation = (typeof ORIENTATIONS)[number];

export type WarDividerLineStyle = (typeof LINE_STYLES)[number];

export type WarDividerGradient = 'none' | 'fade' | 'fade-start' | 'fade-end';

export type WarDividerInset = (typeof INSETS)[number];

export type WarDividerSpacing = (typeof SPACINGS)[number];

export type WarDividerCap = 'butt' | 'round';

export type WarDividerPattern = 'none' | 'wavy' | 'zigzag' | 'unread';

export type WarDividerAlign = 'start' | 'center' | 'end';

export type WarDividerSelfAlign = 'start' | 'center' | 'end' | 'stretch';

export type WarDividerVariant = 'line' | 'text';

export type Resize = typeof import('./features/resize.js');
