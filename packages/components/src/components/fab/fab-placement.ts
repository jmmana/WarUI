export type { WarFabPosition, WarFabMode, WarFabSnap, WarFabResponsiveRule, FabEffective } from './fab-placement-rules.js';
export { FAB_POSITIONS, FAB_MODES, FAB_SNAPS, FAB_RESPONSIVE_SIZES, DEFAULT_OFFSET, MAX_OFFSET, DEFAULT_SCROLL_THRESHOLD, MAX_SCROLL_THRESHOLD, DEFAULT_COLLAPSE_DELAY_MS, MAX_COLLAPSE_DELAY_MS, DEFAULT_GROUP_GAP, MAX_GROUP_GAP, MAX_Z_INDEX, KEYBOARD_MIN_INSET, AUTO_AVOID_SELECTOR, parsePosition, parseOffset, parseResponsive, resolveResponsive } from './fab-placement-rules.js';
export type { ScrollTrack, ShowInContext } from './fab-placement-visibility.js';
export { computeScrollStep, parseShowIn, isRouteMatch, isShownIn, parsePrintHidden, isEmbedded } from './fab-placement-visibility.js';
export type { Box, StackMember } from './fab-placement-geometry.js';
export { computeKeyboardInset, computeAvoidInset, computeStackOffsets, computeSnapPoint, parseStoredPoint, parseZIndex } from './fab-placement-geometry.js';

// Names published in 2.0.0.
export { computeScrollStep as scrollStep, isRouteMatch as matchRoute, isShownIn as evaluateShowIn } from './fab-placement-visibility.js';
export { computeKeyboardInset as keyboardInset, computeAvoidInset as avoidInset, computeStackOffsets as stackOffsets, computeSnapPoint as snapPoint } from './fab-placement-geometry.js';
