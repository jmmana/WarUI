/** The options of conflict detection and of the rules that refuse changes (CALE-A15). */
import type { Check, CheckHelpers } from './extra-options.js';

export interface RuleOptions {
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
  return {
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
