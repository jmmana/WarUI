import { seededSample } from '../../base/reliability-kit.js';

/** Stable `data-testid` identifiers exposed on `war-chip` parts when test hooks are enabled. */
export const WAR_CHIP_TEST_IDS = {
  base: 'war-chip',
  control: 'war-chip-control',
  label: 'war-chip-label',
  count: 'war-chip-count',
  remove: 'war-chip-remove',
  pin: 'war-chip-pin',
  menuButton: 'war-chip-menu-button',
  menu: 'war-chip-menu',
  tooltip: 'war-chip-tooltip',
  loading: 'war-chip-loading',
  retry: 'war-chip-retry',
  stateMessage: 'war-chip-state-message',
  featurePlaceholder: 'war-chip-feature-placeholder',
} as const;

/**
 * Global switch for `war-chip` test hooks (`data-testid` attributes and
 * `eventLog` recording). Set `warChipTestHooks.enabled = false` in production
 * builds to strip test attributes and stop event buffering.
 */
export const warChipTestHooks = {
  enabled: true,
  testId(part: WarChipTestPart): string | undefined {
    return this.enabled ? WAR_CHIP_TEST_IDS[part] : undefined;
  },
};

/** Documented engine differences relevant to deterministic cross-environment testing. */
export const CHIP_ENGINE_NOTES: readonly string[] = [
  'Intl.NumberFormat grouping separators can differ between ICU versions (for example U+00A0 vs U+202F in French locales); pass fixedLocale to keep tests repeatable.',
  'performance.now() resolution is clamped differently across browsers to mitigate timing side-channels; inject createChipFakeClock() for repeatable timing assertions.',
  'Native setTimeout clamps nested timers to 4 ms in browsers; injected clocks bypass host timer clamping.',
];

/** Reference states covering every visual and semantic state of `war-chip`. */
export const WAR_CHIP_REFERENCE_STATES: readonly WarChipReferenceState[] = [
  {
    id: 'default',
    description: 'Basic label chip',
    props: { label: 'Design' },
  },
  {
    id: 'filter-selected',
    description: 'Selected filter chip',
    props: { label: 'Active', variant: 'filter', selected: true },
  },
  {
    id: 'choice',
    description: 'Choice chip',
    props: { label: 'Daily', variant: 'choice' },
  },
  {
    id: 'input',
    description: 'Removable input chip',
    props: { label: 'tag-alpha', variant: 'input' },
  },
  {
    id: 'suggestion',
    description: 'Suggestion chip',
    props: { label: 'Try recent', variant: 'suggestion' },
  },
  {
    id: 'count',
    description: 'Chip with count',
    props: { label: 'Inbox', count: 14 },
  },
  {
    id: 'summarised',
    description: 'Large count summarised by maxPoints',
    props: {
      label: 'Events',
      count: 2_500_000,
      countMax: 10_000_000,
      maxPoints: 999,
      sampling: 'compact',
    },
  },
  {
    id: 'status',
    description: 'Status chip with glyph',
    props: { label: 'Deploy', status: 'success' },
  },
  {
    id: 'loading',
    description: 'Loading data state',
    props: { label: 'Syncing', loading: true },
  },
  {
    id: 'empty',
    description: 'Empty state with custom content',
    props: { label: '', emptyContent: 'No tags' },
  },
  {
    id: 'partial',
    description: 'Partial data state',
    props: { label: 'Metrics', partial: true },
  },
  {
    id: 'invalid',
    description: 'Invalid value with guidance',
    props: { label: '', invalid: true, invalidContent: 'Check value' },
  },
  {
    id: 'disabled',
    description: 'Disabled chip',
    props: { label: 'Archived', clickable: true, disabled: true },
  },
  {
    id: 'readonly',
    description: 'Read-only chip',
    props: { label: 'Locked', clickable: true, readonly: true },
  },
];

/** A deterministic permutation of the reference states for a seed. */
export function createChipReferenceStates(
  seed: number,
  size = WAR_CHIP_REFERENCE_STATES.length,
): WarChipReferenceState[] {
  return seededSample(WAR_CHIP_REFERENCE_STATES, seed, size);
}

export type WarChipTestPart = keyof typeof WAR_CHIP_TEST_IDS;

/** A reference state entry rendered by visual regression and accessibility suites. */
export interface WarChipReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, unknown>>;
}
export { createChipReferenceStates as seededChipReferenceStates };
