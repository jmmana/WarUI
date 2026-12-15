/**
 * Placement: position, scroll reactions, obstacle avoidance, stacking, route
 * and responsive rules, dragging, safe areas and print rules.
 * Roadmap IDs: none in source (position, mode, snap, hideOnScroll,
 * collapseOnScroll, scrollTarget, avoid, showIn, route, responsive, movable,
 * safeArea, printHidden, group, persistKey, priority, zIndex, offset).
 */
import { FabPlacement } from '../fab-placement-controller.js';
import type { WarFab } from '../war-fab.js';

export const create = (host: WarFab): FabPlacement => new FabPlacement(host);
