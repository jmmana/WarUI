import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F13',
  title: 'Internationalisation and RTL',
  description: 'The same state renders in any language and direction.',
  expected: 'Switch to Spanish or right-to-left.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  setup({ element, button }) {
    for (const lang of ['en', 'es'])
      button(lang, () => {
        element.lang = lang;
      });
    for (const dir of ['ltr', 'rtl'])
      button(dir, () => {
        element.dir = dir;
      });
  },
});
