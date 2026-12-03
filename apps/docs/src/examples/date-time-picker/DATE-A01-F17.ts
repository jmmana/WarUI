import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F17',
  title: 'Temporal adapter (PlainDateTime / ZonedDateTime / Instant)',
  description:
    'createTemporalAdapter maps the picker to the Temporal classes. It needs a Temporal implementation: the browser global or a polyfill you pass in.',
  expectedBehavior:
    'When Temporal is available, each temporalType emits the matching class (Instant, ZonedDateTime or PlainDateTime). When it is not available and no polyfill is passed, creating the adapter raises a clear error that is shown here.',
  controls: [
    select('temporalType', 'temporalType', 'Instant', [
      'Instant',
      'ZonedDateTime',
      'PlainDateTime',
    ]),
  ],
  api: [
    {
      kind: 'Function',
      name: 'createTemporalAdapter(options)',
      type: '({ temporalType, timeZone?, Temporal? }) => WarDateAdapter',
      description:
        'Builds a Temporal adapter; throws when no Temporal is available.',
    },
  ],
  attributes: [['value-type', 'adapter']],
  script:
    "import { createTemporalAdapter } from '@warlockcode/warui-core';\npicker.adapter = createTemporalAdapter({ temporalType: 'Instant' });",
  setup(h, v) {
    void import('@warlockcode/warui-core').then((core) => {
      try {
        const adapter = core.createTemporalAdapter({
          temporalType: v.temporalType as
            'Instant' | 'ZonedDateTime' | 'PlainDateTime',
          timeZone: 'UTC',
        });
        h.el.valueType = 'adapter';
        h.el.adapter = adapter;
        h.button('Set 2024-03-15T10:30Z', () => {
          h.el.setValue(adapter.fromInstant(Date.UTC(2024, 2, 15, 10, 30)));
          h.log(
            `emitted class: ${(h.el.getValue() as object).constructor.name}`,
          );
        });
      } catch (error) {
        h.log((error as Error).message);
      }
    });
  },
});
