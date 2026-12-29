/** The options of conflict detection and of the rules that refuse changes (CALE-A15). */
import type { Check, CheckHelpers } from './extra-options.js';

export interface RuleOptions {
  /** Offers other times in the message of a refused move. */
  suggestions: import('./rule-guard.js').CalendarSuggestions | null;
  /** Shows a free/busy strip for each resource instead of the events. */
  freeBusy: import('./rule-guard.js').CalendarFreeBusy | null;
  /** Precomputed blocks for the strips; they replace what the events would give. */
  freeBusyData: readonly import('./rule-guard.js').CalendarFreeBusyBlock[] | null;
  /** Order between events: a change that breaks a link is refused. */
  dependencies: readonly import('./rule-guard.js').CalendarDependency[] | null;
  /** Draws the links as arrows. */
  showDependencies: boolean;
  /** Says during a drag where the drop would be refused. */
  dragFeedback: import('./rule-guard.js').CalendarDragFeedback | null;
  /** Minutes kept free before and after every event; `0` honours the buffers of events. `null` turns buffers off. */
  bufferBefore: number | null;
  bufferAfter: number | null;
  /** Whether two buffers may share time. */
  bufferOverlap: boolean;
  /** Draws the buffers as faded extensions of the events. */
  showBuffers: boolean;
  /** `shade` accepts a change outside `resources[].availability` and marks the event. */
  availabilityConstraint: 'enforce' | 'shade';
  /** Blocked ranges. */
  blackouts: readonly import('./rule-types.js').CalendarBlackoutRule[] | null;
  /** Honours `extendedProps.locked`: `full` refuses every change, `position-only` moves, resizes and deletes. */
  lockMode: 'full' | 'position-only' | null;
  /** Minutes ahead of now a change must, and may at most, start. */
  minNotice: number | null;
  maxHorizon: number | null;
  /** A resize past a duration limit stops at the limit instead of being refused. */
  clampDuration: boolean;
  /** Finds events that overlap on a resource; the marks and `conflictsdetected` cover the visible range. */
  conflictDetection: import('./conflict-layer.js').CalendarConflictDetection | null;
  /** Marks the events that conflict; on by default while detection is on. */
  conflictIndicator: import('./conflict-layer.js').CalendarConflictMarks | null;
  /** Text of a conflict mark, from the events it clashes with; the default is English, so use this to translate it. */
  conflictTooltip: ((others: import('./events.js').EventApi[]) => string) | null;
  /** Property of `extendedProps` with the capacity an event takes; 1 when missing. */
  loadField: string;
  /** What a refused change shows; the message is announced in every mode. */
  rejectionFeedback: import('./rule-guard.js').CalendarRejectionDisplay | null;
  /** Texts by rule id, with `{name}` placeholders; a missing one stays English. */
  messages: Readonly<Record<string, string>> | null;
  /** Returns the text of one reason; `null` keeps the message. */
  formatRejection: ((reason: import('./rule-guard.js').CalendarRejection) => string | null) | null;
  /** Named rules that can refuse a change. */
  constraints: readonly import('./rule-guard.js').CalendarConstraint[] | null;
  /** `animate` slides a refused event back from where it was dropped. */
  revertOnReject: 'instant' | 'animate' | null;
}

export const RULE_DEFAULTS: RuleOptions = {
  suggestions: null,
  freeBusy: null,
  freeBusyData: null,
  dependencies: null,
  showDependencies: false,
  dragFeedback: null,
  bufferBefore: null,
  bufferAfter: null,
  bufferOverlap: false,
  showBuffers: false,
  availabilityConstraint: 'enforce',
  blackouts: null,
  lockMode: null,
  minNotice: null,
  maxHorizon: null,
  clampDuration: false,
  conflictDetection: null,
  conflictIndicator: null,
  conflictTooltip: null,
  loadField: 'load',
  rejectionFeedback: null,
  messages: null,
  formatRejection: null,
  constraints: null,
  revertOnReject: null,
};

/** The validators of the rule options, made with the helpers of the other options. */
export function getRuleChecks({ ok, fnOrNull, oneOf }: CheckHelpers): Readonly<Record<keyof RuleOptions, Check>> {
  const isObject: Check = (v) => (typeof v === 'object' ? ok(v) : 'must be an object');
  const minutes: Check = (v) => (v === null || (typeof v === 'number' && v >= 0) ? ok(v) : 'must be a number of minutes or null');
  const flag: Check = (v) => ok(Boolean(v));
  return {
    suggestions: isObject,
    freeBusy: isObject,
    freeBusyData: (v) => (v === null || Array.isArray(v) ? ok(v) : 'must be an array'),
    dependencies: (v) => (v === null || Array.isArray(v) ? ok(v) : 'must be an array'),
    showDependencies: flag,
    dragFeedback: isObject,
    bufferBefore: minutes,
    bufferAfter: minutes,
    bufferOverlap: flag,
    showBuffers: flag,
    availabilityConstraint: oneOf('enforce', 'shade'),
    blackouts: (v) => (v === null || Array.isArray(v) ? ok(v) : 'must be an array'),
    lockMode: oneOf(null, 'full', 'position-only'),
    minNotice: minutes,
    maxHorizon: minutes,
    clampDuration: flag,
    conflictDetection: isObject,
    conflictIndicator: isObject,
    conflictTooltip: fnOrNull,
    loadField: (v) => (typeof v === 'string' && v ? ok(v) : 'must be a property name'),
    rejectionFeedback: isObject,
    messages: isObject,
    formatRejection: fnOrNull,
    constraints: (v) => (v === null || Array.isArray(v) ? ok(v) : 'must be an array'),
    revertOnReject: oneOf(null, 'instant', 'animate'),
  };
}
