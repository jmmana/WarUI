import type { WarElement } from '../../base/war-element.js';
import type { WarSkeleton } from './war-skeleton.js';

/** Every private member the chain classes of the skeleton share. */
export interface SkeletonHostInternals {
  localeStamp: number;
  syncVisuals: () => void;
  shown: boolean;
  prefersReducedMotion: () => boolean;
  ready: boolean;
  densityWritten: boolean;
  tintApplied: string[];
  schemeQuery: MediaQueryList | undefined;
  readonly onSchemeChange: () => void;
  themeObserver: MutationObserver | undefined;
  announcement: string;
  announceTimer: number | undefined;
  shownAt: number;
  delayTimer: number | undefined;
  holdTimer: number | undefined;
  revealing: boolean;
  fadeTimer: number | undefined;
  joinedGroup: string | undefined;
  fromGroup: boolean;
  syncHooks: () => void;
  unwatchLocale: (() => void) | undefined;
  readonly handleLocaleChange: () => void;
  unwatchConfig: (() => void) | undefined;
  unwatchRegistry: (() => void) | undefined;
  watchTheme: () => void;
  reconcile: () => void;
  syncGroup: () => void;
  unwatchTheme: () => void;
  clearTimers: () => void;
  propagate: () => void;
  containerWidth: number;
}

/** The element with its private members visible to the base classes. */
export type SkeletonHost = Pick<WarSkeleton, keyof WarSkeleton> & SkeletonHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getSkeletonHost(element: WarElement): SkeletonHost {
  return element as unknown as SkeletonHost;
}
