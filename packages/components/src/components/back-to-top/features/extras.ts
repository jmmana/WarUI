/** Test and tooling statics: reference states and shared observer counters. */
import {
  WAR_BACK_TO_TOP_REFERENCE_STATES,
  sharedBackToTopObserverStats,
} from '../back-to-top-reliability.js';

export const referenceStates = WAR_BACK_TO_TOP_REFERENCE_STATES;
export const observerStats = sharedBackToTopObserverStats;
