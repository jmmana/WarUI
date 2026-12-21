import { seededSample } from '../../base/reliability-kit.js';
import './back-to-top-reliability.js';

/** Stable `data-testid` identifiers exposed on `war-back-to-top` parts when test hooks are enabled. */
export const WAR_BACK_TO_TOP_TEST_IDS = {
  base: 'war-back-to-top-base',
  content: 'war-back-to-top-content',
  icon: 'war-back-to-top-icon',
  label: 'war-back-to-top-label',
  percent: 'war-back-to-top-percent',
  ring: 'war-back-to-top-ring',
  badge: 'war-back-to-top-badge',
  spinner: 'war-back-to-top-spinner',
  tooltip: 'war-back-to-top-tooltip',
  sectionControls: 'war-back-to-top-section-controls',
  previousSection: 'war-back-to-top-previous-section',
  nextSection: 'war-back-to-top-next-section',
  confirmation: 'war-back-to-top-confirmation',
  confirm: 'war-back-to-top-confirm',
  cancel: 'war-back-to-top-cancel',
  empty: 'war-back-to-top-empty',
  status: 'war-back-to-top-status',
  retry: 'war-back-to-top-retry',
  stateMessage: 'war-back-to-top-state-message',
  featurePlaceholder: 'war-back-to-top-feature-placeholder',
} as const;

export type WarBackToTopTestPart = keyof typeof WAR_BACK_TO_TOP_TEST_IDS;

/**
 * Global switch for `war-back-to-top` test hooks (`data-testid` attributes and
 * `eventLog` recording). Set `warBackToTopTestHooks.enabled = false` in
 * production builds to strip test attributes and stop event buffering.
 */
export const warBackToTopTestHooks = {
  enabled: true,
  testId(part: WarBackToTopTestPart): string | undefined {
    return this.enabled ? WAR_BACK_TO_TOP_TEST_IDS[part] : undefined;
  },
};

/** Documented engine differences relevant to deterministic cross-environment testing. */
export const BACK_TO_TOP_ENGINE_NOTES: readonly string[] = [
  'Intl.NumberFormat grouping separators can differ between ICU versions (for example U+00A0 vs U+202F in French locales); pass fixedLocale to keep tests repeatable.',
  'performance.now() resolution is clamped differently across browsers to mitigate timing side-channels; inject createBackToTopFakeClock() for repeatable timing assertions.',
  'Native setTimeout clamps nested timers to 4 ms in browsers and smooth scroll interpolation varies by engine; injected clocks and reduced-motion mode keep timings repeatable.',
];

/** A reference state entry rendered by visual regression and accessibility suites. */
export interface WarBackToTopReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, unknown>>;
}

/** Reference states covering every visual and semantic state of `war-back-to-top`. */
export const WAR_BACK_TO_TOP_REFERENCE_STATES: readonly WarBackToTopReferenceState[] = [
  { id: 'default', description: 'Default floating button', props: { visible: true, mode: 'inline' } },
  {
    id: 'with-label',
    description: 'Button with visible label',
    props: { visible: true, mode: 'inline', showLabel: true, label: 'Back to top' },
  },
  {
    id: 'with-progress',
    description: 'Button with scroll progress ring',
    props: { visible: true, mode: 'inline', progress: true },
  },
  {
    id: 'with-percent',
    description: 'Button showing scroll percentage',
    props: { visible: true, mode: 'inline', showPercent: true },
  },
  {
    id: 'with-badge',
    description: 'Button with new-item badge',
    props: { visible: true, mode: 'inline', badge: 12 },
  },
  {
    id: 'summarised-badge',
    description: 'Large badge count summarised by maxPoints',
    props: {
      visible: true,
      mode: 'inline',
      badge: 1_500_000,
      maxPoints: 999,
      sampling: 'compact',
    },
  },
  {
    id: 'scroll-down',
    description: 'Mirrored scroll-to-bottom direction',
    props: { visible: true, mode: 'inline', scrollDirection: 'down' },
  },
  {
    id: 'loading',
    description: 'Loading data state',
    props: { visible: true, mode: 'inline', loading: true },
  },
  {
    id: 'empty',
    description: 'Empty state with custom message',
    props: { visible: true, mode: 'inline', emptyMessage: 'Nothing to scroll' },
  },
  {
    id: 'partial',
    description: 'Partial data state',
    props: { visible: true, mode: 'inline', partial: true },
  },
  {
    id: 'invalid',
    description: 'Invalid value state with guidance',
    props: { visible: true, mode: 'inline', invalid: true, invalidMessage: 'Check scroll target' },
  },
  {
    id: 'disabled',
    description: 'Disabled button',
    props: { visible: true, mode: 'inline', disabled: true },
  },
  {
    id: 'dark-theme',
    description: 'Dark theme appearance',
    props: { visible: true, mode: 'inline', theme: 'dark', showLabel: true },
  },
  {
    id: 'high-contrast',
    description: 'High-contrast theme appearance',
    props: { visible: true, mode: 'inline', theme: 'high-contrast', showLabel: true },
  },
];

/** A deterministic permutation of the reference states for a seed, so failing runs replay identically. */
export function getSeededBackToTopReferenceStates(
  seed: number,
  size = WAR_BACK_TO_TOP_REFERENCE_STATES.length,
): WarBackToTopReferenceState[] {
  return seededSample(WAR_BACK_TO_TOP_REFERENCE_STATES, seed, size);
}
