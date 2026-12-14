import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteRenderHtml } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A24-F04',
  'Explicit trusted-HTML opt-in with mandatory sanitizer',
  'Html mode without a sanitizer renders text and reports HTML_WITHOUT_SANITIZER.',
  [],
  {
    actions: [
      [
        'No sanitizer',
        () => autoCompleteRenderHtml('<b>Bold</b>', { renderMode: 'html' }),
      ],
      [
        'Allow-list sanitizer',
        () =>
          autoCompleteRenderHtml('<b>Bold</b><script></script>', {
            renderMode: 'html',
            htmlSanitizer: (h) => h.replace(/<script[^>]*>.*?<\/script>/g, ''),
          }),
      ],
      [
        'Bad sanitizer output',
        () =>
          autoCompleteRenderHtml('<b>x</b>', {
            renderMode: 'html',
            htmlSanitizer: () => 42,
          }),
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
