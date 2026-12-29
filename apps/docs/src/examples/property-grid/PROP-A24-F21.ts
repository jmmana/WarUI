import { choice } from '../../lib/element-example.js';
import { createLanguageExample } from '../../lib/property-grid-language-example.js';

export default createLanguageExample({
  id: 'PROP-A24-F21',
  title: 'Direction of one property',
  expected: 'The URL stays left-to-right inside a right-to-left grid.',
  code: "descriptors.url = { textDirection: 'ltr', inputMode: 'url' };",
  locales: ['he-IL', 'en-US'],
  controls: [
    choice('url', 'textDirection of the URL', 'ltr', [
      'ltr',
      'rtl',
      'auto',
      'inherit',
    ]),
  ],
  grid: (values) => ({
    value: { url: 'https://example.org', notes: 'שלום', color: '#336699' },
    descriptors: {
      url: { textDirection: values['url'] as 'ltr' | 'rtl', inputMode: 'url' },
      notes: { textDirection: 'auto' },
      color: { textDirection: 'ltr' },
    },
  }),
});
