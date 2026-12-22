/** Placeholder shapes the skeleton can draw. */
export const VARIANTS = ['text', 'rect', 'circle', 'card', 'list-item'] as const;
/** Vertical rhythms of the text lines. */
export const DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
/** English default of the loading label. */
export const ENGLISH_LOADING = 'Loading';
/** English default of the completion label. */
export const ENGLISH_COMPLETE = 'Content loaded';
/** Placeholder animations of the skeleton. */
export const ANIMATIONS = ['wave', 'pulse', 'none'] as const;

/** Placeholder shapes accepted by `variant`. */
export type SkeletonVariant = (typeof VARIANTS)[number];
/** Placeholder animations accepted by `animation`. */
export type SkeletonAnimation = (typeof ANIMATIONS)[number];

/** Detail of `war-loading-change`. */
export interface WarLoadingChangeDetail {
  loading: boolean;
  previousLoading: boolean;
}

/** The lazy responsive feature module. */
export type Responsive = typeof import('./features/responsive.js');

/** What the lazily loaded group feature exports. */
export type Group = typeof import('./features/group.js');
