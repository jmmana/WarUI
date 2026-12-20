import type { WarCopyReferenceState, WarCopyStateSnapshot, WarCopyEventLogEntry } from './copy-event-log.js';
import type { WarCopyPerfMetrics } from './copy-perf-tracker.js';
import type { WarCopyObserverStats } from './copy-resource-registry.js';

/**
 * Curated gallery of reference states for visual regression, theme checks and
 * automated accessibility audits.
 */
export const COPY_BUTTON_REFERENCE_STATES: readonly WarCopyReferenceState[] =
  Object.freeze<readonly WarCopyReferenceState[]>([
    {
      id: 'default',
      label: 'Default',
      description: 'Idle copy button with default label and icon.',
      attributes: { value: 'hello-warui' },
      seed: 101,
    },
    {
      id: 'icon-only',
      label: 'Icon only',
      description: 'Compact icon-only trigger with accessible label.',
      attributes: {
        value: 'hello-warui',
        'icon-only': true,
        label: 'Copy token',
      },
      seed: 102,
    },
    {
      id: 'loading',
      label: 'Loading',
      description: 'Pending async copy with spinner and aria-busy.',
      attributes: { value: 'hello-warui', loading: true },
      seed: 103,
    },
    {
      id: 'disabled',
      label: 'Disabled',
      description: 'Disabled button removed from tab order.',
      attributes: { value: 'hello-warui', disabled: true },
      seed: 104,
    },
    {
      id: 'soft-disabled',
      label: 'Soft disabled',
      description: 'Focusable button that explains why copying is blocked.',
      attributes: {
        value: 'hello-warui',
        'soft-disabled': true,
        'disabled-reason': 'Read-only mode',
        'show-reason': true,
      },
      seed: 105,
    },
    {
      id: 'empty',
      label: 'Empty data',
      description: 'Empty state with guidance on what to do next.',
      attributes: {
        value: '',
        'disable-when-empty': true,
        'empty-content': 'Add text to enable copying',
        'show-reason': true,
      },
      seed: 106,
    },
    {
      id: 'invalid',
      label: 'Invalid data',
      description: 'Invalid value state with recovery guidance.',
      attributes: {
        value: 'bad-input',
        invalid: true,
        'invalid-content': 'Fix the invalid value before copying',
      },
      seed: 107,
    },
    {
      id: 'partial',
      label: 'Partial data',
      description: 'Partial dataset ready with summary notice.',
      attributes: {
        value: 'partial-chunk',
        partial: true,
      },
      seed: 108,
    },
    {
      id: 'compact',
      label: 'Compact container',
      description: 'Narrow container mode hiding secondary detail.',
      attributes: {
        value: 'hello-warui',
        hint: 'Cmd+C',
        'resize-mode': 'compact',
      },
      seed: 109,
    },
    {
      id: 'with-hint-count',
      label: 'Hint and count',
      description: 'Button displaying keyboard hint and copy count.',
      attributes: {
        value: 'hello-warui',
        hint: 'Ctrl+C',
        'show-count': true,
      },
      seed: 110,
    },
    {
      id: 'outlined-pill',
      label: 'Outlined pill',
      description: 'Outlined variant with pill shape.',
      attributes: {
        value: 'hello-warui',
        variant: 'outlined',
        shape: 'pill',
      },
      seed: 111,
    },
    {
      id: 'rtl',
      label: 'Right-to-left',
      description: 'RTL layout direction check.',
      attributes: {
        value: 'hello-warui',
        dir: 'rtl',
        hint: 'Ctrl+C',
      },
      seed: 112,
    },
  ]);


export interface WarCopyDiagnosticsReport {
  readonly localOnly: true;
  readonly generatedAt: number;
  readonly seed: number;
  readonly state: WarCopyStateSnapshot;
  readonly perf: WarCopyPerfMetrics;
  readonly observers: WarCopyObserverStats;
  readonly warnings: readonly string[];
  readonly recentEvents: readonly WarCopyEventLogEntry[];
  readonly referenceStateCount: number;
}


/** Deterministic PRNG (mulberry32) so failing diagnostic seeds can be replayed. */
export function createCopySeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
