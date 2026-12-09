import {
  check,
  pickerExample,
  select,
  text,
} from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A04-F07',
  title: 'Locale-derived first day of week',
  description:
    'Without an explicit value, the first day comes from the locale.',
  expectedBehavior:
    'Switching the locale changes the first column; the explicit override wins over the locale. Resolution: firstDayOfWeek, weekStartsOn, weekInfoProvider, Intl weekInfo, static table, Monday. Locale derivation applies with weekNumbering custom.',
  controls: [
    select('locale', 'locale', 'en-US', [
      'en-US',
      'en-GB',
      'de-DE',
      'ar-EG',
      'he-IL',
      'pt-BR',
    ]),
    check('override', 'explicit override (Monday)', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'weekInfoProvider',
      type: '(locale) => { firstDay, minimalDays? }',
      description: 'Custom week data source.',
    },
    {
      kind: 'Property',
      name: 'locale',
      type: 'string',
      description: 'Drives the derived first day.',
    },
  ],
  attributes: [['variant', 'inline']],
  props: (v) => ({
    mode: 'date',
    valueType: 'date',
    ...{
      weekNumbering: 'custom',
      locale: v.locale,
      ...(v.override ? { firstDayOfWeek: 1 } : {}),
    },
  }),
  setup(h, v) {
    void v;
    h.el.show();
  },
});
