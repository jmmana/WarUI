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
  reeval: (h) => {
    h.button('reevaluateBounds()', () => h.el.reevaluateBounds());
  },
  span: (h) => {
    h.el.addEventListener('war-range-change', () => {
      h.log(`span ${h.el.getSpanLength()} days`);
    });
  },
  validate: (h) => {
    for (const id of ['last:7:day', 'last:30:day', 'this:month'])
      h.button(`validatePreset ${id}`, () =>
        h.log(`${id}: ${h.el.validatePreset(id) ?? 'ok'}`),
      );
  },
};

export const rangeDemos11: Record<string, Feature> = {
  'DATE-A08-F02': {
    title: 'Relative and dynamic bounds',
    behaviour:
      'minRelative = -10d and maxRelative = +10d are measured from today (15 March); reevaluateBounds() recomputes them.',
    props: range({ minRelative: '-10d', maxRelative: '+10d' }),
    setup: extras.reeval!,
  },
  'DATE-A08-F12': {
    title: 'Span counting that excludes disabled days',
    behaviour:
      'Weekends are disabled and do not count: 5 working days may span 7 calendar days.',
    props: range({
      disabledWeekdays: [0, 6],
      spanExcludesDisabled: true,
      maxRangeLength: 5,
      allowDisabledInRange: true,
    }),
    setup: extras.span!,
  },
  'DATE-A08-F15': {
    title: 'Configurable validation timing',
    behaviour:
      'The error only shows after the field is touched (blur) or submitted.',
    props: range({ validateOn: 'blur', minRangeLength: 3 }),
  },
  'DATE-A08-F17': {
    title: 'Error messages, localisation and rendering',
    behaviour:
      'messageResolver supplies the text; errorDisplay = none hides it.',
    props: range({
      minRangeLength: 3,
      messageResolver: (code: string) => `Rule broken: ${code}`,
    }),
  },
  'DATE-A08-F22': {
    title: 'Constraint-aware keyboard navigation',
    behaviour: 'Arrow keys skip disabled days (weekends here).',
    props: range({ disabledWeekdays: [0, 6], skipDisabledOnArrow: true }),
  },
  'DATE-A08-F23': {
    title: 'Constraint-aware preset ranges',
    behaviour:
      'A preset that leaves the allowed window is disabled, or clamped with presetInvalidBehavior = clamp.',
    props: range({
      presets: ['last:7:day', 'last:30:day', 'this:month'],
      min: '2024-03-01',
      presetInvalidBehavior: 'clamp',
    }),
    setup: extras.validate!,
  },
  'DATE-A08-F24': {
    title: 'Start-dependent span rules',
    behaviour: 'Ranges starting on a Friday may span at most 3 days, others 7.',
    props: range({
      maxSpanFor: (s: string) =>
        new Date(s + 'T00:00:00Z').getUTCDay() === 5 ? 3 : 7,
    }),
  },
  'DATE-A08-F26': {
    title: 'Asynchronous validation and availability',
    behaviour: 'Unavailable days are fetched per month with a loading state.',
    props: range({ loadUnavailable: async () => ['2024-03-20', '2024-03-21'] }),
  },
  'DATE-A08-F28': {
    title: 'Time-zone and DST-safe constraint evaluation',
    behaviour:
      'Bounds and spans are calendar days: the DST change on 10 March never alters getSpanLength().',
    props: range({
      timeZone: 'America/New_York',
      minRelative: 'today',
      defaultRangeValue: { start: '2024-03-09', end: '2024-03-11' },
    }),
    setup: extras.span!,
  },
  'DATE-A09-F13': {
    title: 'Dropdown placement',
    behaviour: 'Presets collapse into a labelled dropdown.',
    props: range({
      presets: ['last:7:day', 'last:30:day', 'this:month'],
      presetPlacement: 'dropdown',
      presetDropdownLabel: 'Quick ranges',
    }),
  },
  'DATE-A09-F14': {
    title: 'Responsive placement switching',
    behaviour:
      'Below 900 px presets switch from the side to a dropdown (resize the window).',
    props: range({
      presets: ['last:7:day', 'last:30:day', 'this:month'],
      presetPlacement: 'side',
      presetBreakpoint: 900,
    }),
  },
  'DATE-A09-F19': {
    title: 'Conditional preset availability',
    behaviour:
      'One preset is disabled, one hidden, one only available on Fridays.',
    props: range({
      presets: [
        { id: 'a', label: 'Always', expression: 'last:7:day' },
        {
          id: 'b',
          label: 'Disabled',
          expression: 'last:14:day',
          disabled: true,
        },
        { id: 'c', label: 'Hidden', expression: 'last:30:day', hidden: true },
        {
          id: 'd',
          label: 'Fridays only',
          expression: 'last:3:day',
          when: (d: string) => new Date(d + 'T00:00:00Z').getUTCDay() === 5,
        },
      ],
    }),
  },
  'DATE-A09-F23': {
    title: 'Hover and focus preview',
    behaviour:
      'Hover or focus a preset: its range is shaded on the calendar without selecting.',
    props: range({
      presets: ['last:7:day', 'last:30:day', 'this:month'],
      presetPreview: true,
    }),
  },
  'DATE-A09-F24': {
    title: 'Custom preset templates',
    behaviour: 'The preset button content is rendered by presetTemplate.',
    props: range({
      presets: ['last:7:day', 'last:30:day', 'this:month'],
      presetTemplate: (p: { id: string }, r: { start: string } | undefined) =>
        `${p.id} from ${r?.start ?? '?'}`,
    }),
  },
  'DATE-A09-F27': {
    title: 'Recent and pinned presets (local only)',
    behaviour:
      'Pin a preset with the star; recent ones float up. Stored under presetStorage in localStorage.',
    props: range({
      presets: ['last:7:day', 'last:30:day', 'this:month'],
      pinnablePresets: true,
      recentPresets: true,
      presetStorage: 'war-range-presets-demo',
    }),
  },
};
