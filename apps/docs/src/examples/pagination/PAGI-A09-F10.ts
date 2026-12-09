import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A09-F10',
  title: 'Direction resolution (inherited, explicit, auto)',
  description: 'Direction is inherited, explicit, or auto from content.',
  expected: 'getDirection reports the result.',
  attributes: [['total-items', '95']],
  setup({ element, log, button }) {
    for (const value of ['ltr', 'rtl', 'auto'])
      button(value || 'default', () => {
        element.dir = value;
      });
    button('Report direction', () => log(element.getDirection()));
  },
});
