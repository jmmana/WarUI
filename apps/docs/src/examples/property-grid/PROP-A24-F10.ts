import { check } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F10',
  title: 'Typed numbers in local digits',
  expected: 'Valid input commits the number; ambiguous input is refused.',
  code: 'descriptors.margin = { numberFormat: {} };',
  locales: ['ar-EG', 'fa-IR', 'hi-IN-u-nu-deva', 'de-DE', 'en-US'],
  controls: [check('latin', 'Also accept Latin digits', true)],
  grid: (values) => ({
    value: { margin: 12.5, padding: 4 },
    descriptors: {
      margin: { numberFormat: {} },
      padding: { numberFormat: {} },
    },
    acceptLatinDigits: values['latin'] === true,
  }),
});
