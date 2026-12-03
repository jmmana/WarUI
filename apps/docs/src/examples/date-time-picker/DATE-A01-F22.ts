import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F22',
  title: 'Equality-based emission suppression',
  description:
    'Values that are equal at the chosen granularity never emit value-change; a custom isEqual can replace the comparison.',
  expectedBehavior:
    'Setting the same instant emits nothing. With minute granularity, a value 30 seconds later is "equal" and emits nothing; with millisecond granularity it emits. Equality is evaluated on the instant, so a Date and an ISO string of the same moment are equal.',
  controls: [
    select('granularity', 'equalityGranularity', 'minute', [
      'millisecond',
      'second',
      'minute',
      'day',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'equalityGranularity',
      type: "'day' | 'minute' | 'second' | 'millisecond'",
      description: 'Granularity of the comparison.',
    },
    {
      kind: 'Property',
      name: 'isEqual',
      type: '(a, b) => boolean',
      description: 'Replaces the built-in comparison.',
    },
  ],
  attributes: [['equality-granularity', 'minute']],
  props: (v) => ({
    equalityGranularity: v.granularity,
    defaultValue: '2024-03-15T10:30:00.000Z',
    valueType: 'iso',
  }),
  setup(h) {
    h.button(
      'Set the same instant',
      () => void h.el.setValue('2024-03-15T10:30:00.000Z'),
    );
    h.button(
      'Set +30 seconds',
      () => void h.el.setValue('2024-03-15T10:30:30.000Z'),
    );
    h.button(
      'Set +1 day',
      () => void h.el.setValue('2024-03-16T10:30:00.000Z'),
    );
  },
});
