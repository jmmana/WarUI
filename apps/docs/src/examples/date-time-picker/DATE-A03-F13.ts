import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A03-F13',
  title: 'Locale-aware segment order and separators',
  description:
    'The default pattern, segment order, separators and placeholders follow the locale.',
  expectedBehavior:
    'Switching the locale re-orders the segments and changes the separators while the underlying value stays the same.',
  controls: [
    select('locale', 'locale', 'en-US', [
      'en-US',
      'de-DE',
      'ja-JP',
      'fr-CA',
      'ar-EG',
    ]),
    select('mode', 'mode', 'date', ['date', 'datetime']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'locale',
      type: 'string',
      description: 'Locale for default patterns and names.',
    },
    {
      kind: 'Property',
      name: 'getEffectiveFormat()',
      type: '() => string',
      description: 'Pattern in force.',
    },
  ],
  attributes: [
    ['input-mode', 'segments'],
    ['locale', 'de-DE'],
  ],
  props: (v) => ({
    mode: v.mode,
    valueType: 'date',
    inputMode: 'segments',
    locale: v.locale,
    defaultValue: new Date('2025-03-14T09:30:00Z'),
  }),
  describe: (h) => 'format = ' + h.el.getEffectiveFormat(),
});
