import { type WarBackToTopReason } from './appearance.js';
import { type WarBackToTopScrollStatus } from './scroll-motion.js';
import { TRANSITIONS, FOOTER_BEHAVIORS, VIEWPORT_MODES, SCROLL_BEHAVIORS, DIRECTIONS, HASH_MODES, HASH_HISTORIES, RESTORE_MODES, DYNAMIC_HEIGHTS, MOTIONS, ANNOUNCE_LEVELS } from './back-to-top-constants.js';

export type WarBackToTopTransition = (typeof TRANSITIONS)[number];

export type WarBackToTopFooterBehavior = (typeof FOOTER_BEHAVIORS)[number];

export type WarBackToTopViewportMode = (typeof VIEWPORT_MODES)[number];

export type WarBackToTopScrollBehavior = (typeof SCROLL_BEHAVIORS)[number];

export type WarBackToTopDirection = (typeof DIRECTIONS)[number];

export type WarBackToTopHashMode = (typeof HASH_MODES)[number];

export type WarBackToTopHashHistory = (typeof HASH_HISTORIES)[number];

export type WarBackToTopRestoreMode = (typeof RESTORE_MODES)[number];

export type WarBackToTopDynamicHeight = (typeof DYNAMIC_HEIGHTS)[number];

export type WarBackToTopMotion = (typeof MOTIONS)[number];

export type WarBackToTopAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];

export interface WarBackToTopVisibilityDetail {
  visible: boolean;
  reason: WarBackToTopReason;
  /** Scroll offset of the tracked container in pixels. */
  position: number;
}

export interface WarBackToTopScrollDetail {
  behavior: WarBackToTopScrollBehavior;
  /** Tracked scroll container, `null` for the window. */
  container: Element | null;
  trigger: 'user' | 'api';
  direction: WarBackToTopDirection;
  /** Destination scroll offset in pixels, measured now. */
  top: number;
  /** Element scrolled to, `null` for the start or end of the container. */
  target: Element | null;
  /** Animation length in milliseconds; 0 when the browser or an instant jump does the scrolling. */
  durationMs: number;
}

export interface WarBackToTopScrollResult {
  status: WarBackToTopScrollStatus;
  /** Scroll offset of the tracked container when the motion ended. */
  top: number;
  trigger: 'user' | 'api';
}

export interface WarBackToTopInteractionDetail {
  action: 'scroll' | 'badge' | 'section-next' | 'section-previous';
  source: 'click' | 'shortcut';
  direction: WarBackToTopDirection;
  position: number;
  badgeCount: number;
}

export interface WarBackToTopSectionDetail {
  direction: 'next' | 'previous';
  index: number;
  target: Element;
}

export interface Metrics {
  top: number;
  scrollHeight: number;
  client: number;
  viewportTop: number;
  viewportBottom: number;
}
