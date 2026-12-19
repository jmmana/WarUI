import type { WarSliderPerfMetrics, WarSliderDataSummary, WarSliderLazyFeature, WarSliderLazyFeatureStatus } from './slider-reliability.js';
import type { WarSliderValueType, WarSliderScale, WarSliderOrientation, WarSliderKeymapEntry, WarSliderAnnouncementEntry } from './slider-option-types.js';
import type { WarSliderStats } from './slider-validation-warn.js';
import { resolveKeyAction } from './slider-input-steps.js';

export interface WarSliderDebugState {
  value: number | string | Date;
  rawValue: number;
  defaultValue: number | string | Date;
  min: number;
  max: number;
  step: number;
  precision: number;
  percent: number;
  type: WarSliderValueType;
  scale: WarSliderScale;
  orientation: WarSliderOrientation;
  direction: 'ltr' | 'rtl';
  disabled: boolean;
  readOnly: boolean;
  controlled: boolean;
  dirty: boolean;
  touched: boolean;
  valid: boolean;
  invalid: boolean;
  busy: boolean;
  pending: boolean;
  dragging: boolean;
  hovering: boolean;
  pressed: boolean;
  focused: boolean;
  muted: boolean;
  scheduleActive: boolean;
  stats: WarSliderStats;
  loading?: boolean;
  errorState?: boolean;
  empty?: boolean;
  paused?: boolean;
  animate?: boolean;
  locale?: string;
  clockTime?: number;
  eventLogCount?: number;
  perf?: WarSliderPerfMetrics;
  dataSummary?: WarSliderDataSummary;
  lazyFeatures?: Readonly<Record<WarSliderLazyFeature, WarSliderLazyFeatureStatus>>;
}


export interface BuildKeymapOptions {
  customKeymap?: Readonly<Record<string, string>> | null;
  vertical: boolean;
  visuallyReversed: boolean;
  holdToFill?: boolean;
  descriptions: {
    increment: string;
    decrement: string;
    pageUp: string;
    pageDown: string;
    min: string;
    max: string;
    fine: string;
    coarse: string;
    hold: string;
    dismiss: string;
    reset: string;
    tooltip: string;
  };
}


/** Maps a keymap action to its localized description. */
function describeKeymapAction(
  descriptions: BuildKeymapOptions['descriptions'],
  action: string,
): string {
  switch (action) {
    case 'increment':
      return descriptions.increment;
    case 'decrement':
      return descriptions.decrement;
    case 'pageUp':
      return descriptions.pageUp;
    case 'pageDown':
      return descriptions.pageDown;
    case 'min':
      return descriptions.min;
    case 'max':
      return descriptions.max;
    case 'reset':
      return descriptions.reset;
    case 'dismiss':
      return descriptions.dismiss;
    case 'tooltip':
      return descriptions.tooltip;
    default:
      return action;
  }
}

/** Builds the documented list of active keyboard bindings for help screens and `aria-keyshortcuts`. */
export function buildSliderKeymapEntries(
  options: BuildKeymapOptions,
): WarSliderKeymapEntry[] {
  const { customKeymap, vertical, visuallyReversed, holdToFill, descriptions } =
    options;
  const baseKeys = [
    'ArrowRight',
    'ArrowLeft',
    'ArrowUp',
    'ArrowDown',
    'PageUp',
    'PageDown',
    'Home',
    'End',
  ];
  const entries: WarSliderKeymapEntry[] = [];
  const seen = new Set<string>();

  collectBaseKeyEntries(baseKeys, customKeymap, vertical, visuallyReversed, seen, entries, descriptions);

  collectCustomKeyEntries(customKeymap, seen, entries, descriptions);

  entries.push({
    key: 'Shift + Arrow',
    action: 'pageUp',
    description: descriptions.coarse,
  });
  entries.push({
    key: 'Alt + Arrow',
    action: 'increment',
    description: descriptions.fine,
  });
  if (holdToFill) {
    entries.push({
      key: 'Space / Enter',
      action: 'hold',
      description: descriptions.hold,
    });
  }
  if (!seen.has('Escape')) {
    entries.push({
      key: 'Escape',
      action: 'dismiss',
      description: descriptions.dismiss,
    });
  }

  return entries;
}


export interface BuildTextAlternativeOptions {
  summary: string;
  marks: readonly { rawValue: number; label: string }[];
  formatMarkValue: (raw: number) => string;
  marksTemplate: (marks: string) => string;
  moreMarksTemplate: (marks: string, count: number) => string;
  noMarksLabel: string;
  tooltipText: string;
  tooltipTemplate: (tooltip: string) => string;
  extraNotes?: readonly string[];
}


/** Collects the entries for the built-in navigation keys. */
function collectBaseKeyEntries(baseKeys: string[], customKeymap: Readonly<Record<string, string>> | null | undefined, vertical: boolean, visuallyReversed: boolean, seen: Set<string>, entries: WarSliderKeymapEntry[], descriptions: { increment: string; decrement: string; pageUp: string; pageDown: string; min: string; max: string; fine: string; coarse: string; hold: string; dismiss: string; reset: string; tooltip: string; }) {
  for (const key of baseKeys) {
    const action = resolveKeyAction(
      key,
      customKeymap,
      vertical,
      visuallyReversed
    );
    if (action) {
      seen.add(key);
      entries.push({ key, action, description: describeKeymapAction(descriptions, action) });
    }
  }
}

/** Collects the entries for the custom keymap keys not already listed. */
function collectCustomKeyEntries(customKeymap: Readonly<Record<string, string>> | null | undefined, seen: Set<string>, entries: WarSliderKeymapEntry[], descriptions: { increment: string; decrement: string; pageUp: string; pageDown: string; min: string; max: string; fine: string; coarse: string; hold: string; dismiss: string; reset: string; tooltip: string; }) {
  if (customKeymap) {
    for (const [key, action] of Object.entries(customKeymap)) {
      if (!key || !action || seen.has(key)) continue;
      seen.add(key);
      entries.push({ key, action, description: describeKeymapAction(descriptions, action) });
    }
  }
}

/** Builds a concise, deterministic text alternative covering value, marks, and tooltip. */
export function buildSliderTextAlternative(
  options: BuildTextAlternativeOptions,
): string {
  const parts: string[] = [options.summary];
  if (options.marks.length > 0) {
    const limit = 8;
    const shown = options.marks
      .slice(0, limit)
      .map((m) => (m.label ? `${m.label} (${options.formatMarkValue(m.rawValue)})` : options.formatMarkValue(m.rawValue)))
      .join(', ');
    const markText =
      options.marks.length > limit
        ? options.moreMarksTemplate(shown, options.marks.length - limit)
        : shown;
    parts.push(options.marksTemplate(markText));
  } else {
    parts.push(options.noMarksLabel);
  }
  if (options.tooltipText) {
    parts.push(options.tooltipTemplate(options.tooltipText));
  }
  if (options.extraNotes) {
    for (const note of options.extraNotes) {
      if (note && !parts.includes(note)) parts.push(note);
    }
  }
  return parts.join('. ');
}


/** Groups a burst of announcements into one concise polite message. */
export function groupAnnouncementMessages(
  entries: readonly WarSliderAnnouncementEntry[],
): string {
  if (entries.length === 0) return '';
  let latestValue: string | null = null;
  const others: string[] = [];
  for (const entry of entries) {
    const clean = entry.text.trim();
    if (!clean) continue;
    if (entry.category === 'value') {
      latestValue = clean;
    } else if (!others.includes(clean)) {
      others.push(clean);
    }
  }
  const combined: string[] = [];
  if (latestValue) combined.push(latestValue);
  for (const msg of others) {
    if (msg !== latestValue) combined.push(msg);
  }
  return combined.join('. ');
}
