import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F09',
  title: 'Mode-derived default formats',
  description:
    'Each mode derives its display pattern from the locale (when set) or from an ISO-style default.',
  expectedBehavior:
    'One picker per mode appears with its effective pattern. Setting a locale switches every pattern to the locale ordering, e.g. dates become MM/dd/yyyy in en-US and dd.MM.yyyy in de-DE.',
  controls: [
    select('locale', 'locale', 'none', ['none', 'en-US', 'de-DE', 'ja-JP']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'locale',
      type: 'string',
      description: 'When set, defaults come from Intl.',
    },
    {
      kind: 'Property',
      name: 'getEffectiveFormat()',
      type: '() => string',
      description: 'The pattern in force.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['locale', 'de-DE'],
  ],
  props: () => ({ mode: 'date', valueType: 'date' }),
  setup(h, v) {
    const modes = [
      'date',
      'time',
      'datetime',
      'month',
      'quarter',
      'year',
      'decade',
      'week',
    ] as const;
    for (const mode of modes) {
      const row = h.doc.createElement('div');
      const el = h.doc.createElement('war-date-time-picker') as typeof h.el;
      el.setAttribute('time-zone', 'UTC');
      el.setAttribute('label', mode);
      el.mode = mode;
      el.valueType = 'date';
      el.display = 'inline';
      if (v.locale !== 'none') el.locale = String(v.locale);
      el.defaultValue = new Date('2024-05-17T14:30:00Z');
      const pattern = h.doc.createElement('code');
      row.append(mode + ': ', el, ' ', pattern);
      h.toolbar.append(row);
      void el.updateComplete.then(() => {
        pattern.textContent =
          el.getEffectiveFormat() + ' → ' + el.getInputText();
      });
    }
  },
});
