import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['', [['data-amount', '99'], ['value', '99']]],
  ['', [['data-amount', '10'], ['data-unit', 'kilometer'], ['value', '10km']]],
  ['', [['data-percent', '0.25'], ['value', '25pct']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F09',
    title: 'Currency and unit localisation',
    description:
      'Setting currency, unit and unit-system localises monetary amounts, measurement units (with metric/imperial conversion) and percentages for buttons and the selected state.',
    expectedBehavior:
      'Switch currency, unit system and locale to inspect localised symbols, placement and unit conversions.',
    controls: [
      choice('currency', 'Currency', 'EUR', ['USD', 'EUR', 'JPY', 'GBP']),
      choice('unit', 'Unit system', 'metric', ['metric', 'imperial']),
      choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'fr-FR', 'ja-JP']),
    ],
    render(target, { currency, unit, locale }) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Metrics'],
        ['mode', 'single'],
        ['default-value', '99'],
        ['locale', String(locale)],
        ['currency', String(currency)],
        ['unit-system', String(unit)],
      ]) as HTMLElement & { formattedSelected?: string[] };
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      const refresh = () => {
        out.textContent = `Selected formatted: ${JSON.stringify(group.formattedSelected ?? [])}`;
      };
      group.addEventListener('war-change', refresh);
      target.append(group, out);
      void Promise.resolve().then(refresh);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Metrics'],
      ['mode', 'single'],
      ['default-value', '99'],
      ['locale', 'de-DE'],
      ['currency', 'EUR'],
      ['unit-system', 'metric'],
    ]),
);
