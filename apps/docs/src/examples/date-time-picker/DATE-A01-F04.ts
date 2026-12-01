import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F04',
  title: 'ISO-8601 string values',
  description:
    'Values are strict ISO-8601 strings. The output format and precision are options.',
  expectedBehavior:
    'Setting a valid ISO string shows it re-serialized with the chosen format and precision. "03/15/2024" is rejected as unparseable and kept as raw text. Offsets such as +02:00 are converted to the right instant.',
  controls: [
    select('isoFormat', 'isoFormat', 'utc', ['utc', 'offset', 'local', 'date']),
    select('isoPrecision', 'isoPrecision', 'second', [
      'minute',
      'second',
      'millisecond',
    ]),
  ],
  api: [
    {
      kind: 'Property',
      name: 'valueType',
      type: "'iso'",
      description: 'Use ISO-8601 strings.',
    },
    {
      kind: 'Property',
      name: 'isoFormat',
      type: "'utc' | 'offset' | 'local' | 'date'",
      description: 'Shape of the emitted string.',
    },
    {
      kind: 'Property',
      name: 'isoPrecision',
      type: "'minute' | 'second' | 'millisecond'",
      description: 'Finest time unit in the emitted string.',
    },
  ],
  attributes: [
    ['value-type', 'iso'],
    ['iso-format', 'utc'],
    ['iso-precision', 'second'],
  ],
  props: (v) => ({
    valueType: 'iso',
    isoFormat: v.isoFormat,
    isoPrecision: v.isoPrecision,
  }),
  setup(h) {
    h.button(
      'Set 2024-03-15T10:30:00+02:00',
      () => void h.el.setValue('2024-03-15T10:30:00+02:00'),
    );
    h.button('Set 2024-03-15', () => void h.el.setValue('2024-03-15'));
    h.button(
      'Set 03/15/2024 (invalid)',
      () => void h.el.setValue('03/15/2024'),
    );
  },
});
