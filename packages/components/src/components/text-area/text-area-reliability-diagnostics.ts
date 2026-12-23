import type { WarTextAreaPerfMetrics } from './text-area-reliability-perf.js';
import type { WarTextAreaErrorBoundaryState } from './text-area-reliability-boundary.js';
import type { WarTextAreaLargeDataSummary } from './text-area-reliability-large-data.js';

// ---------------------------------------------------------------------------
// F10 — Test Hooks & Event Log
// ---------------------------------------------------------------------------

export const MAX_EVENT_LOG_ENTRIES = 50;

export interface WarTextAreaEventLogEntry {
  readonly seq: number;
  readonly name: string;
  readonly detail: unknown;
  readonly timestamp: number;
}

// ---------------------------------------------------------------------------
// F11 — Deterministic Output & Engine Differences
// ---------------------------------------------------------------------------

export const WAR_TEXT_AREA_ENGINE_NOTES: readonly string[] =
  /* @__PURE__ */ Object.freeze([
    'Grapheme counting uses Intl.Segmenter when available and falls back to Unicode code-point iteration in older JS engines.',
    'Date and number punctuation can vary slightly across ICU versions unless fixedLocale and explicit timeZone are provided.',
    'Animation and debounce tests should inject clock() or fake timers and set motion="reduce" for deterministic completion.',
  ]);

// ---------------------------------------------------------------------------
// F12 — Reference States & Local Diagnostics
// ---------------------------------------------------------------------------

export interface WarTextAreaReferenceStateSpec {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly attributes: Readonly<Record<string, string | boolean>>;
  readonly value?: string;
}

const REFERENCE_STATE_SPECS: readonly WarTextAreaReferenceStateSpec[] = [
  {
    id: 'default',
    label: 'Default',
    description: 'Resting outlined field with label and placeholder.',
    attributes: {
      label: 'Notes',
      placeholder: 'Enter notes…',
      variant: 'outlined',
    },
    value: '',
  },
  {
    id: 'filled',
    label: 'Filled',
    description: 'Field populated with multi-line text and counter.',
    attributes: {
      label: 'Notes',
      'show-count': true,
    },
    value: 'Line one\nLine two with details.',
  },
  {
    id: 'disabled',
    label: 'Disabled',
    description: 'Non-interactive disabled field with reason.',
    attributes: {
      label: 'Notes',
      disabled: true,
      'disabled-reason': 'Locked for review',
    },
    value: 'Locked content',
  },
  {
    id: 'readonly',
    label: 'Read only',
    description: 'Focusable non-editable field.',
    attributes: {
      label: 'Summary',
      readonly: true,
    },
    value: 'Read-only summary text',
  },
  {
    id: 'error',
    label: 'Validation error',
    description: 'Field displaying an explicit validation error.',
    attributes: {
      label: 'Description',
      error: 'Description is required',
    },
    value: '',
  },
  {
    id: 'warning',
    label: 'Warning',
    description: 'Field with non-blocking warning guidance.',
    attributes: {
      label: 'Description',
      warn: 'Approaching recommended length',
    },
    value: 'Draft text',
  },
  {
    id: 'success',
    label: 'Success',
    description: 'Field showing valid confirmation feedback.',
    attributes: {
      label: 'Description',
      success: 'Looks good',
    },
    value: 'Verified entry',
  },
  {
    id: 'loading',
    label: 'Loading',
    description: 'Async loading state with status announcement.',
    attributes: {
      label: 'Description',
      loading: true,
    },
    value: '',
  },
  {
    id: 'empty',
    label: 'Empty state',
    description: 'Designed empty state with guidance message.',
    attributes: {
      label: 'Description',
      'empty-message': 'No content yet. Start typing below.',
    },
    value: '',
  },
  {
    id: 'partial',
    label: 'Partial data',
    description: 'Partial data notice while remaining chunks load.',
    attributes: {
      label: 'Transcript',
      partial: true,
    },
    value: 'First segment received…',
  },
  {
    id: 'invalid-data',
    label: 'Invalid data',
    description: 'Invalid data state with recovery guidance.',
    attributes: {
      label: 'Payload',
      invalid: true,
      'invalid-message': 'Payload contains invalid values.',
    },
    value: 'NaN',
  },
  {
    id: 'compact',
    label: 'Compact container',
    description: 'Compact responsive tier for narrow containers.',
    attributes: {
      label: 'Compact note',
      'resize-mode': 'compact',
      'show-count': true,
    },
    value: 'Compact text',
  },
  {
    id: 'rtl',
    label: 'RTL layout',
    description: 'Right-to-left directional layout.',
    attributes: {
      label: 'ملاحظات',
      dir: 'rtl',
      lang: 'ar',
    },
    value: 'نص تجريبي',
  },
  {
    id: 'high-contrast',
    label: 'High contrast',
    description: 'High-contrast theme with forced colors preview.',
    attributes: {
      label: 'Accessible note',
      theme: 'high-contrast',
      'forced-colors': true,
    },
    value: 'High contrast content',
  },
];

export const WAR_TEXT_AREA_REFERENCE_STATES: readonly WarTextAreaReferenceStateSpec[] =
  Object.freeze(REFERENCE_STATE_SPECS);

export interface WarTextAreaDiagnosticSeed {
  readonly value: string;
  readonly locale: string;
  readonly fixedLocale: string;
  readonly pattern: string;
  readonly stateId?: string;
  readonly timestamp: number;
}

export interface WarTextAreaDiagnosticsReport {
  readonly perf: WarTextAreaPerfMetrics;
  readonly warnings: readonly string[];
  readonly activeStates: readonly string[];
  readonly referenceStateCount: number;
  readonly resources: {
    readonly listeners: number;
    readonly timers: number;
    readonly observers: number;
    readonly cachedFormatters: number;
    readonly activeInstances: number;
  };
  readonly errorState: WarTextAreaErrorBoundaryState;
  readonly dataSummary: WarTextAreaLargeDataSummary;
  readonly eventLog: readonly WarTextAreaEventLogEntry[];
  readonly seed: WarTextAreaDiagnosticSeed;
}
