import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F02',
  title: 'Today indicator',
  description:
    'The current date carries a non-colour indicator, aria-current and a localised label.',
  expectedBehavior:
    'Exactly one cell carries the today state. Overriding today moves it; goToToday() shows its month and focuses it without selecting.',
  controls: [
    check('showTodayIndicator', 'showTodayIndicator', true),
    text('today', 'today (yyyy-mm-dd)', '2024-03-15'),
  ],
  api: [
    {
      kind: 'Property',
      name: 'today',
      type: 'Date | number | null',
      description: 'Overrides the date treated as today.',
    },
    {
      kind: 'Property',
      name: 'showTodayIndicator',
      type: 'boolean',
      description: 'Shows the visual cue; aria-current stays.',
    },
    {
      kind: 'Property',
      name: 'todayLabel',
      type: 'string',
      description: 'Text appended to the accessible name of today.',
    },
    {
      kind: 'Method',
      name: 'goToToday()',
      type: 'void',
      description: "Shows today's month and focuses its cell.",
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    ...{
      showTodayIndicator: v.showTodayIndicator,
      today: new Date(`${String(v.today)}T00:00:00Z`),
    },
  }),
  setup(h, v) {
    void v;
    h.el.show();
    h.button('goToToday()', () => {
      h.el.goToToday();
    });
  },
});
