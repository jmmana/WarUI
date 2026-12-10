import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const today = 1710460800000; // 2024-03-15, a Friday
const range = (extra: Record<string, unknown> = {}) => ({
  selection: 'range',
  defaultValue: undefined,
  viewDate: today,
  today,
  ...extra,
});

const extras: Record<string, (h: Harness) => void> = {
  log: (h) =>
    h.el.addEventListener('war-combined-change', (e) => {
      const d = (e as CustomEvent<{ reason: string }>).detail;
      h.log(d.reason);
    }),
  summary: (h) => {
    const show = () => h.log(h.el.getComparisonSummary() ?? 'no range');
    h.el.addEventListener('war-range-change', show);
    h.el.addEventListener('war-combined-change', show);
    h.button('Summary', show);
  },
  combined: (h) => {
    h.button('Show value', () =>
      h.log(JSON.stringify(h.el.getCombinedValue())),
    );
  },
  api: (h) => {
    h.button('addRange', () =>
      h.el.addRange({ start: '2024-03-04', end: '2024-03-06' }),
    );
    h.button('updateRange 0', () => h.el.updateRange(0, { label: 'Renamed' }));
    h.button('removeRange 0', () => h.el.removeRange(0));
    h.button('clearRanges', () => h.el.clearRanges());
    h.button('setComparison previous-year', () =>
      h.el.setComparison('previous-year'),
    );
  },
  serialize: (h) => {
    h.button('Serialize', () => h.log(h.el.serializeCombined()));
    h.button('Parse back', () =>
      h.log(String(h.el.parseCombinedValue(h.el.serializeCombined()))),
    );
  },
  pair: (h) => {
    const twin = document.createElement('war-date-time-picker');
    Object.assign(twin, {
      selection: 'range',
      display: 'inline',
      sharedKey: 'dash',
      today,
      viewDate: today,
    });
    h.el.after(twin);
  },
};

export const rangeDemos12: Record<string, Feature> = {
  'DATE-A10-F01': {
    title: 'Enable a comparison range',
    behaviour:
      'The Compare switch adds a second range; off, the picker is a single-range picker.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      showCompareToggle: true,
    }),
    setup: extras.log!,
  },
  'DATE-A10-F02': {
    title: 'Previous period comparison',
    behaviour:
      'The comparison is the period of the same length right before the selection.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      compareMode: 'previous-period',
    }),
    setup: extras.summary!,
  },
  'DATE-A10-F03': {
    title: 'Same period last year comparison',
    behaviour: 'The comparison is the same dates one year earlier.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      compareMode: 'previous-year',
    }),
    setup: extras.summary!,
  },
  'DATE-A10-F04': {
    title: 'Custom comparison range selection',
    behaviour: 'Type any range in the comparison input.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      compareMode: 'custom',
      showInput: true,
    }),
    setup: extras.summary!,
  },
  'DATE-A10-F05': {
    title: 'Distinct colors per range',
    behaviour:
      'Primary and comparison use separate tokens (--war-drp-range-comparison-color).',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
    }),
  },
  'DATE-A10-F06': {
    title: 'Overlap visualization',
    behaviour: 'Days in both ranges get an outline and a stronger fill.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-20' },
      compareEnabled: true,
      compareMode: 'custom',
      compareValue: { start: '2024-03-18', end: '2024-03-25' },
    }),
  },
  'DATE-A10-F07': {
    title: 'Comparison mode selector',
    behaviour: 'Choose the comparison mode from the select.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
    }),
    setup: extras.log!,
  },
  'DATE-A10-F08': {
    title: 'Combined value model',
    behaviour: 'One object holds primary, comparison, mode and extra ranges.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
    }),
    setup: extras.combined!,
  },
  'DATE-A10-F09': {
    title: 'Change events with reason codes',
    behaviour:
      'combined-change reports why: toggle, mode, comparison, range-added and so on.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
    }),
    setup: extras.log!,
  },
  'DATE-A10-F10': {
    title: 'Typed input for the comparison range',
    behaviour: 'Custom mode shows an input that parses typed dates.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      compareMode: 'custom',
    }),
  },
  'DATE-A10-F11': {
    title: 'Weekday-aligned previous period',
    behaviour: 'The comparison moves back whole weeks so weekdays match.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      compareMode: 'weekday-aligned',
    }),
    setup: extras.summary!,
  },
  'DATE-A10-F12': {
    title: 'Week-aligned year-over-year',
    behaviour: 'The comparison is 52 weeks earlier, keeping the weekdays.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      compareMode: 'week-aligned-year',
    }),
    setup: extras.summary!,
  },
  'DATE-A10-F13': {
    title: 'Lock comparison length to primary',
    behaviour:
      'A custom comparison keeps the primary length whatever you type.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      compareMode: 'custom',
      compareValue: { start: '2024-03-01', end: '2024-03-02' },
      compareLockLength: true,
    }),
    setup: extras.summary!,
  },
  'DATE-A10-F14': {
    title: 'Multiple range selection',
    behaviour:
      'Every completed range is added to the list and a new selection starts.',
    props: range({ multipleRanges: true }),
  },
  'DATE-A10-F15': {
    title: 'Range limit and overlap merge policy',
    behaviour:
      'At most 3 ranges; overlapping ranges merge (rangeOverlapPolicy).',
    props: range({
      multipleRanges: true,
      maxRanges: 3,
      rangeOverlapPolicy: 'merge',
    }),
  },
  'DATE-A10-F16': {
    title: 'Range list with labels, removal and reorder',
    behaviour: 'Each range has a label, a remove button and a move-up button.',
    props: range({
      multipleRanges: true,
      ranges: [
        { start: '2024-03-04', end: '2024-03-06', label: 'Launch' },
        { start: '2024-03-11', end: '2024-03-13', label: 'Promo' },
      ],
    }),
  },
  'DATE-A10-F17': {
    title: 'Per-range palette and non-color patterns',
    behaviour:
      'rangePatterns hatches comparison days so they differ without colour.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      rangePatterns: true,
    }),
  },
  'DATE-A10-F18': {
    title: 'Constraints across all ranges',
    behaviour: 'Weekends are disabled: ranges are checked by the same rules.',
    props: range({
      multipleRanges: true,
      disabledWeekdays: [0, 6],
      maxRangeLength: 5,
    }),
  },
  'DATE-A10-F19': {
    title: 'Keyboard authoring and announcements for multiple ranges',
    behaviour:
      'Select with the keyboard (Enter); each added range is announced in the live region.',
    props: range({
      multipleRanges: true,
      rangeAnnouncements: true,
      announce: true,
    }),
  },
  'DATE-A10-F20': {
    title: 'Programmatic range API',
    behaviour:
      'setComparison, addRange, removeRange, updateRange and clearRanges drive the picker.',
    props: range({ multipleRanges: true }),
    setup: extras.api!,
  },
  'DATE-A10-F21': {
    title: 'Serialize and parse the combined value',
    behaviour: 'The combined value round-trips through JSON text.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
    }),
    setup: extras.serialize!,
  },
  'DATE-A10-F22': {
    title: 'Time zone and week start effects on comparisons',
    behaviour:
      'Week start changes weekday alignment only through the week-aligned modes; calendar days ignore the zone.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      compareMode: 'weekday-aligned',
      weekStartsOn: 1,
      timeZone: 'Asia/Tokyo',
    }),
    setup: extras.summary!,
  },
  'DATE-A10-F23': {
    title: 'Comparison summary text',
    behaviour: 'One line describes both ranges and the length.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
    }),
    setup: extras.summary!,
  },
  'DATE-A10-F24': {
    title: 'Apply and cancel for combined edits',
    behaviour: 'Edits wait for Apply; Cancel restores the value from before.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      combinedApply: true,
    }),
    setup: extras.log!,
  },
  'DATE-A10-F25': {
    title: 'Custom comparison resolver (fiscal calendars)',
    behaviour:
      'compareResolver maps the primary range to a fiscal-quarter-shifted range.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      compareResolver: (p: { start: string; end: string }) => ({
        start: p.start.replace('2024', '2023'),
        end: p.end.replace('2024', '2023'),
      }),
    }),
    setup: extras.summary!,
  },
  'DATE-A10-F26': {
    title: 'Shared value across dashboard widgets',
    behaviour: 'Two pickers with the same sharedKey stay in sync.',
    props: range({
      defaultRangeValue: { start: '2024-03-11', end: '2024-03-17' },
      compareEnabled: true,
      showCompareToggle: true,
      sharedKey: 'dash',
    }),
    setup: extras.pair!,
  },
};
