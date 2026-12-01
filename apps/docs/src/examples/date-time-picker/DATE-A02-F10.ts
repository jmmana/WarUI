import {
  check,
  pickerExample,
  select,
  text,
  typeInto,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F10',
  title: 'Custom format override with mode compatibility check',
  description:
    'A format string overrides the default. A pattern that is finer or coarser than the mode raises a warning.',
  expectedBehavior:
    'Valid formats apply at once. Entering dd/MM/yyyy in month mode logs a war-format-warning event and a development warning; with strictFormat on, text that does not match the pattern is rejected instead of falling back to ISO input.',
  controls: [
    text('format', 'format', 'MM/yy'),
    select('mode', 'mode', 'month', [
      'date',
      'month',
      'quarter',
      'year',
      'week',
    ]),
    check('strictFormat', 'strictFormat', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'format',
      type: 'string',
      description: 'Token pattern for display and parsing.',
    },
    {
      kind: 'Property',
      name: 'strictFormat',
      type: 'boolean',
      description: 'Reject text that does not match the pattern.',
    },
    {
      kind: 'Event',
      name: 'war-format-warning',
      type: '{ format, mode, finer, coarser }',
      description: 'Pattern does not fit the mode.',
    },
  ],
  attributes: [
    ['mode', 'month'],
    ['format', 'MM/yy'],
  ],
  props: (v) => ({
    mode: v.mode,
    valueType: 'date',
    format: String(v.format),
    strictFormat: v.strictFormat,
    defaultValue: new Date('2024-03-01T00:00:00Z'),
  }),
  setup(h, v) {
    h.button('Type 03/25', () => {
      typeInto(h.el, '03/25');
    });
    h.button('Type 2025-03-01 (ISO)', () => {
      typeInto(h.el, '2025-03-01');
    });
  },
});
