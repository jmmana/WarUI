import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A07-F09',
    title: 'Currency and unit localisation',
    description:
      'Setting currency or unit + unit-system formats numeric chip values using Intl.NumberFormat with automatic metric/imperial conversion.',
    expectedBehavior:
      'Switch locale and unit system to see localised currency and metric/imperial unit labels.',
    controls: [
      choice('locale', 'Locale', 'en-US', ['en-US', 'es-ES', 'de-DE']),
      choice('system', 'Unit system', 'metric', ['metric', 'imperial']),
    ],
    render(target, { locale, system }) {
      const doc = target.ownerDocument;
      const price = chip(doc, '', [
        ['label', 'Price'],
        ['locale', String(locale)],
        ['count', '99'],
        ['count-max', '9999'],
        ['currency', locale === 'en-US' ? 'USD' : 'EUR'],
      ]);
      const dist = chip(doc, '', [
        ['label', 'Range'],
        ['locale', String(locale)],
        ['count', '10'],
        ['count-max', '9999'],
        ['unit', 'kilometer'],
        ['unit-system', String(system)],
      ]);
      target.append(row(doc, price, dist));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Price'],
      ['locale', 'es-ES'],
      ['count', '99'],
      ['currency', 'EUR'],
    ]),
);
