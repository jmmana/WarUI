import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F08',
  title: 'Weekday header formats',
  description:
    'Header labels use narrow, short or long names; the full name stays available to assistive technology.',
  expectedBehavior:
    'The labels change format immediately. Hiding the header keeps it for screen readers and does not shift the columns.',
  controls: [
    select('weekdayFormat', 'weekdayFormat', 'short', [
      'narrow',
      'short',
      'long',
    ]),
    check('showWeekdayHeader', 'showWeekdayHeader', true),
    select('locale', 'locale', 'en-US', ['en-US', 'de-DE', 'ja-JP']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'weekdayFormat',
      type: "'narrow' | 'short' | 'long'",
      description: 'Header label width.',
    },
    {
      kind: 'Property',
      name: 'weekdayFormatter',
      type: '(weekday, locale) => string',
      description: 'Custom label for a weekday (0 = Sunday).',
    },
    {
      kind: 'Property',
      name: 'showWeekdayHeader',
      type: 'boolean',
      description: 'Shows the header visually.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    ...{
      weekdayFormat: v.weekdayFormat,
      showWeekdayHeader: v.showWeekdayHeader,
      locale: v.locale,
    },
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
