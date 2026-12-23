import { seededSample } from '../../base/reliability-kit.js';
import { resizeObservers, resizeTargets, visibilityObservers, visibilityTargets } from './button-group-reliability-windowing.js';

/** Statistics for the shared resize and visibility observers. */
export function createButtonGroupObserverStats(): {
  resizeObservers: number;
  resizeTargets: number;
  visibilityObservers: number;
  visibilityTargets: number;
} {
  return {
    resizeObservers,
    resizeTargets,
    visibilityObservers,
    visibilityTargets,
  };
}


/** Stable `data-testid` identifiers exposed on `war-button-group` parts when test hooks are enabled. */
export const WAR_BUTTON_GROUP_TEST_IDS = {
  base: 'war-button-group',
  group: 'war-button-group-group',
  label: 'war-button-group-label',
  caption: 'war-button-group-caption',
  clear: 'war-button-group-clear',
  tooltip: 'war-button-group-tooltip',
  feedback: 'war-button-group-feedback',
  summary: 'war-button-group-summary',
  error: 'war-button-group-error',
  retry: 'war-button-group-retry',
  stateMessage: 'war-button-group-state-message',
  featurePlaceholder: 'war-button-group-feature-placeholder',
} as const;


export type WarButtonGroupTestPart = keyof typeof WAR_BUTTON_GROUP_TEST_IDS;


/**
 * Global switch for `war-button-group` test hooks (`data-testid` attributes and
 * `eventLog` recording). Set `warButtonGroupTestHooks.enabled = false` in
 * production builds to strip test attributes and stop event buffering.
 */
export const warButtonGroupTestHooks = {
  enabled: true,
  testId(part: WarButtonGroupTestPart): string | undefined {
    return this.enabled ? WAR_BUTTON_GROUP_TEST_IDS[part] : undefined;
  },
};


/** Documented engine differences relevant to deterministic cross-environment testing. */
export const BUTTON_GROUP_ENGINE_NOTES: readonly string[] = [
  'Intl.NumberFormat grouping separators can differ between ICU versions (for example U+00A0 vs U+202F in French locales); pass fixedLocale to keep tests repeatable.',
  'performance.now() resolution is clamped differently across browsers to mitigate timing side-channels; inject createButtonGroupFakeClock() for repeatable timing assertions.',
  'Native setTimeout clamps nested timers to 4 ms in browsers; injected clocks bypass host timer clamping.',
];


/** A reference state entry rendered by visual regression and accessibility suites. */
export interface WarButtonGroupReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, unknown>>;
  buttons: readonly string[];
}


/** Reference states covering visual and semantic states of `war-button-group`. */
export const WAR_BUTTON_GROUP_REFERENCE_STATES: readonly WarButtonGroupReferenceState[] =
  [
    {
      id: 'default',
      description: 'Default horizontal attached action group',
      props: { label: 'Actions' },
      buttons: ['Cut', 'Copy', 'Paste'],
    },
    {
      id: 'single-selected',
      description: 'Single-select group with an active option',
      props: { label: 'Alignment', mode: 'single', value: 'Center' },
      buttons: ['Left', 'Center', 'Right'],
    },
    {
      id: 'multiple-selected',
      description: 'Multi-select group with check indicators',
      props: {
        label: 'Formatting',
        mode: 'multiple',
        indicator: 'check',
        values: ['Bold', 'Italic'],
      },
      buttons: ['Bold', 'Italic', 'Underline'],
    },
    {
      id: 'vertical',
      description: 'Vertical attached button group',
      props: { label: 'Layers', orientation: 'vertical' },
      buttons: ['Bring forward', 'Send backward', 'Flatten'],
    },
    {
      id: 'spaced',
      description: 'Detached group with medium gap',
      props: { label: 'Tools', attached: false, gap: 'md' },
      buttons: ['Draw', 'Erase', 'Fill'],
    },
    {
      id: 'block',
      description: 'Full-width block group with equal widths',
      props: { label: 'Range', block: true, equalWidth: true },
      buttons: ['Day', 'Week', 'Month'],
    },
    {
      id: 'summarised',
      description: 'Large button set windowed by maxPoints',
      props: {
        label: 'Pages',
        maxPoints: 3,
        sampling: 'window',
        fixedLocale: 'en-US',
      },
      buttons: ['Page 1', 'Page 2', 'Page 3', 'Page 4', 'Page 5', 'Page 6'],
    },
    {
      id: 'disabled',
      description: 'Disabled group with visible reason',
      props: {
        label: 'Publish',
        disabled: true,
        disabledReason: 'Permissions required',
      },
      buttons: ['Draft', 'Publish'],
    },
    {
      id: 'readonly',
      description: 'Read-only selection group',
      props: {
        label: 'Status',
        mode: 'single',
        value: 'Open',
        readOnly: true,
      },
      buttons: ['Open', 'Closed'],
    },
    {
      id: 'loading',
      description: 'Loading data state',
      props: { label: 'Sync actions', loading: true },
      buttons: ['Sync', 'Verify'],
    },
    {
      id: 'empty',
      description: 'Empty state with custom guidance',
      props: { label: 'Filters', emptyContent: 'No actions available' },
      buttons: [],
    },
    {
      id: 'partial',
      description: 'Partial data state with guidance',
      props: {
        label: 'Regions',
        partial: true,
        partialContent: '2 of 5 regions loaded',
      },
      buttons: ['US', 'EU'],
    },
    {
      id: 'invalid',
      description: 'Invalid state with custom guidance',
      props: {
        label: 'Limits',
        invalid: true,
        invalidContent: 'Selection rules are invalid',
      },
      buttons: ['A', 'B'],
    },
  ];


/** A deterministic permutation of the reference states for a seed. */
export function createButtonGroupReferenceStates(
  seed: number,
  size = WAR_BUTTON_GROUP_REFERENCE_STATES.length,
): WarButtonGroupReferenceState[] {
  return seededSample(WAR_BUTTON_GROUP_REFERENCE_STATES, seed, size);
}
