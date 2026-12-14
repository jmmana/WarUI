import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F19',
  title: 'Locale-aware input parsing in facets',
  expected:
    'Typed numbers and dates are parsed with the locale separators, native digits and field order. Invalid input fires war-validation-error with a localized message.',
  controls: [
    choice('locale', 'locale', 'de-DE', [
      'en-US',
      'de-DE',
      'fr-FR',
      'ar-EG',
      'ja-JP',
    ]),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['locale', String(values.locale)],
  ],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.data = [{ id: 1, name: 'One' }];
    element.addEventListener('war-validation-error', (event) =>
      log((event as CustomEvent).detail.message as string),
    );
    for (const [kind, text] of [
      ['number', '1.234,5'],
      ['number', '١٢٣٫٥'],
      ['date', '22.11.2001'],
      ['date', '31.02.2001'],
    ] as const)
      button(`Parse ${text}`, () =>
        log(JSON.stringify(element.parseValue(kind, text))),
      );
  },
});
