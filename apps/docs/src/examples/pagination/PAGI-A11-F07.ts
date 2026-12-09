import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A11-F07',
  title: 'Web Components adapter',
  description:
    'The Web Component works from plain DOM: attributes, properties, methods and events.',
  expected: 'Attributes change it and events report it.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  events: ['war-page-change'],
  setup({ element, button }) {
    button('setAttribute page=4', () => element.setAttribute('page', '4'));
    button('property totalItems=300', () => {
      element.totalItems = 300;
    });
    button('method next()', () => element.next());
  },
});
