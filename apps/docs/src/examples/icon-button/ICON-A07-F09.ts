import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F09',
    title: 'Currency and unit localisation',
    description:
      'badge-format switches the badge to a currency, unit or percent in the locale form, with the symbol placed by locale.',
    expectedBehavior: 'Values show the right symbols and placement.',
    controls: [
      choice('currency', 'Currency', 'EUR', ['USD', 'EUR', 'JPY', 'MXN']),
      choice('unit', 'Unit', 'kilometer', ['kilometer', 'mile', 'celsius']),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const money = iconButton(doc, 'Total', [
        ['icon', 'cart'],
        ['badge', '1234.5'],
        ['locale', 'de-DE'],
        ['badge-format', 'currency'],
        ['currency', String(v.currency)],
      ]);
      const dist = iconButton(doc, 'Distance', [
        ['icon', 'map'],
        ['badge', '42'],
        ['locale', 'en-US'],
        ['badge-format', 'unit'],
        ['unit', String(v.unit)],
      ]);
      target.append(row(doc, money, dist));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Total'],
      ['icon', 'cart'],
      ['badge', '1234.5'],
      ['badge-format', 'currency'],
      ['currency', 'EUR'],
    ]),
);
