import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F09',
    title: 'Currency and unit localisation',
    description:
      'Formats currencies and measurement units using locale rules and symbol placement, supports metric/imperial unit conversion hints, and announces units with full names.',
    expectedBehavior:
      'Choose currency or measurement unit and locale, then click Copy to inspect the formatted copied value and status.',
    controls: [
      choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'es-ES']),
      choice('currency', 'Currency', 'EUR', ['EUR', 'USD', 'GBP']),
      choice('unit', 'Unit', 'kilometer', ['kilometer', 'kilogram', 'celsius']),
      choice('unitSystem', 'Unit system', 'metric', ['metric', 'imperial']),
    ],
    render(target, { locale, currency, unit, unitSystem }) {
      const priceBtn = copyButton(target, 'Copy price', [
        ['locale', String(locale)],
        ['value', '149.95'],
        ['currency', String(currency)],
      ]);
      const unitBtn = copyButton(target, 'Copy measurement', [
        ['locale', String(locale)],
        ['value', '10'],
        ['unit', String(unit)],
        ['unit-system', String(unitSystem)],
      ]);
      void priceBtn;
      void unitBtn;
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy price', [
      ['locale', 'de-DE'],
      ['value', '149.95'],
      ['currency', 'EUR'],
    ]),
);
